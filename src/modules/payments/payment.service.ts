/* eslint-disable @typescript-eslint/no-explicit-any */
import { Types } from 'mongoose';
import { paymentRepository } from './payment.repository';
import { razorpayProvider } from '../../providers/razorpay/razorpay.provider';
import { bookingRepository } from '../bookings/booking.repository';
import { PAYMENT_CONSTANTS } from './payment.constants';
import { IPaymentDocument } from './payment.types';
import { NotFoundError, ValidationError, ConflictError, BadRequestError } from '../../core/errors/custom.error';
import logger from '../../config/logger.config';
import { BOOKING_CONSTANTS } from '../bookings/booking.constants';

export class PaymentService {
  /**
   * Auto-generate a unique Payment Code (e.g. RK-PAY-000001)
   */
  private async generatePaymentNumber(): Promise<string> {
    const count = await paymentRepository.getTotalCount();
    const sequence = (count + 1).toString().padStart(6, '0');
    return `RK-PAY-${sequence}`;
  }

  /**
   * 1. CREATE ORDER
   */
  async createOrder(data: { bookingId: string; receipt?: string; notes?: Record<string, string>; userId: string }): Promise<{ paymentNumber: string; orderId: string; amount: number; currency: string }> {
    // Validate Booking
    const booking = await bookingRepository.findById(data.bookingId);
    if (!booking) {
      throw new NotFoundError('Booking not found');
    }
    if (booking.isDeleted) {
      throw new BadRequestError('Cannot process payment for a deleted booking');
    }
    if (booking.paymentStatus === BOOKING_CONSTANTS.PAYMENT_STATUS.PAID) {
      throw new ConflictError('Booking is already paid');
    }
    
    // Check if an active PENDING payment already exists for this booking
    const existingPayment = await paymentRepository.findByBookingId(booking._id);
    if (existingPayment && existingPayment.status === PAYMENT_CONSTANTS.STATUS.CREATED && existingPayment.razorpayOrderId) {
      // Return existing order to prevent duplicate orders for the exact same amount
      if (existingPayment.finalAmount === booking.totalAmount) {
        return {
          paymentNumber: existingPayment.paymentNumber,
          orderId: existingPayment.razorpayOrderId,
          amount: existingPayment.finalAmount,
          currency: existingPayment.currency,
        };
      }
      // If amount changed (booking was updated), we'll mark old payment CANCELLED and create new
      await paymentRepository.update(existingPayment._id, { status: PAYMENT_CONSTANTS.STATUS.CANCELLED });
    }

    const amount = booking.totalAmount;
    const amountInPaise = Math.round(amount * 100);

    const paymentNumber = await this.generatePaymentNumber();
    const receiptId = data.receipt || paymentNumber;

    // Call Razorpay
    const order = await razorpayProvider.createOrder({
      amount: amountInPaise,
      currency: PAYMENT_CONSTANTS.CURRENCY.INR,
      receipt: receiptId,
      notes: data.notes || { bookingId: booking._id.toString() },
    });

    // Store Payment internally
    await paymentRepository.create({
      booking: booking._id,
      package: booking.packageId as Types.ObjectId,
      user: new Types.ObjectId(data.userId),
      paymentNumber,
      razorpayOrderId: order.id,
      amount: amount,
      discountAmount: 0,
      taxAmount: 0,
      finalAmount: amount,
      currency: PAYMENT_CONSTANTS.CURRENCY.INR,
      receipt: receiptId,
      notes: data.notes,
      status: PAYMENT_CONSTANTS.STATUS.CREATED,
      paymentMethod: ((((((PAYMENT_CONSTANTS.METHOD.UNKNOWN as PaymentMethodType)))) as PaymentMethodType) as PaymentMethodType),
      paymentProvider: PAYMENT_CONSTANTS.PROVIDER.RAZORPAY,
    });

    return {
      paymentNumber,
      orderId: order.id,
      amount: amountInPaise,
      currency: PAYMENT_CONSTANTS.CURRENCY.INR,
    };
  }

  /**
   * 2. VERIFY PAYMENT
   */
  async verifyPayment(data: { razorpayOrderId: string; razorpayPaymentId: string; razorpaySignature: string }): Promise<IPaymentDocument> {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = data;

    // Verify signature cryptographically
    const isValid = razorpayProvider.verifySignature(razorpayOrderId, razorpayPaymentId, razorpaySignature);
    if (!isValid) {
      throw new BadRequestError('Invalid payment signature');
    }

    const payment = await paymentRepository.findByOrderId(razorpayOrderId);
    if (!payment) {
      throw new NotFoundError('Payment order not found in our records');
    }

    if (payment.status === PAYMENT_CONSTANTS.STATUS.PAID || payment.status === PAYMENT_CONSTANTS.STATUS.CAPTURED) {
      throw new ConflictError('Payment is already verified and processed');
    }

    // Fetch payment from gateway to confirm status
    const gatewayPayment = await razorpayProvider.fetchPayment(razorpayPaymentId);
    
    let mappedMethod: PaymentMethodType = PAYMENT_CONSTANTS.METHOD.UNKNOWN as PaymentMethodType;
    if (gatewayPayment.method) {
      const method = gatewayPayment.method.toUpperCase();
      if (Object.values(PAYMENT_CONSTANTS.METHOD).includes(method as typeof PAYMENT_CONSTANTS.METHOD[keyof typeof PAYMENT_CONSTANTS.METHOD])) {
        mappedMethod = method as PaymentMethodType;
      }
    }

    const updatedPayment = await paymentRepository.update(payment._id, {
      status: PAYMENT_CONSTANTS.STATUS.PAID,
      razorpayPaymentId,
      razorpaySignature,
      gatewayResponse: gatewayPayment,
      paymentMethod: mappedMethod,
      paidAt: new Date(),
    });

    // Synchronize Booking
    await bookingRepository.update(payment.booking, {
      paymentStatus: BOOKING_CONSTANTS.PAYMENT_STATUS.PAID,
      paymentId: razorpayPaymentId,
      paidAt: new Date(),
    });

    return updatedPayment as IPaymentDocument;
  }

  /**
   * 3. REFUND
   */
  async refundPayment(data: { paymentId: string; amount?: number; notes?: Record<string, string>; userId: string }): Promise<IPaymentDocument> {
    const payment = await paymentRepository.findById(data.paymentId);
    if (!payment) {
      throw new NotFoundError('Payment not found');
    }

    if (payment.status !== PAYMENT_CONSTANTS.STATUS.PAID && payment.status !== PAYMENT_CONSTANTS.STATUS.PARTIALLY_REFUNDED) {
      throw new BadRequestError('Payment is not in a refundable state');
    }

    if (!payment.razorpayPaymentId) {
      throw new BadRequestError('No Razorpay payment ID associated with this payment');
    }

    const refundAmount = data.amount || (payment.finalAmount - (payment.refundAmount || 0));
    const refundAmountInPaise = Math.round(refundAmount * 100);
    const maxRefundable = payment.finalAmount - (payment.refundAmount || 0);

    if (refundAmount <= 0) {
      throw new ValidationError('Refund amount must be greater than zero');
    }
    if (refundAmount > maxRefundable) {
      throw new ValidationError(`Refund amount cannot exceed the refundable balance of ${maxRefundable}`);
    }

    const refund = await razorpayProvider.refundPayment(payment.razorpayPaymentId, refundAmountInPaise, data.notes);

    const totalRefunded = (payment.refundAmount || 0) + refundAmount;
    const newStatus = totalRefunded >= payment.finalAmount ? PAYMENT_CONSTANTS.STATUS.REFUNDED : PAYMENT_CONSTANTS.STATUS.PARTIALLY_REFUNDED;

    const updatedPayment = await paymentRepository.update(payment._id, {
      refundAmount: totalRefunded,
      status: newStatus,
      refundedAt: new Date(),
      gatewayResponse: refund, // store latest gateway response
      updatedBy: new Types.ObjectId(data.userId)
    });

    // Sync Booking if fully refunded
    if (newStatus === PAYMENT_CONSTANTS.STATUS.REFUNDED) {
      await bookingRepository.update(payment.booking, {
        paymentStatus: BOOKING_CONSTANTS.PAYMENT_STATUS.REFUNDED,
      });
    }

    return updatedPayment as IPaymentDocument;
  }

  /**
   * 4. WEBHOOK PROCESSING
   */
  async processWebhook(payload: Record<string, unknown>, signature: string): Promise<boolean> {
    const isValid = razorpayProvider.verifyWebhookSignature(JSON.stringify(payload), signature);
    if (!isValid) {
      logger.error('Invalid webhook signature');
      throw new BadRequestError('Invalid webhook signature');
    }

    const event = payload.event;
    logger.info(`Processing Razorpay webhook event: ${event}`);

    try {
      if (event === 'payment.captured' || event === 'order.paid') {
        const paymentEntity = (payload as Record<string, any>).payload.payment.entity;
        const orderId = paymentEntity.order_id;
        
        if (!orderId) {
          logger.warn('Webhook payload missing order_id');
          return true;
        }

        const payment = await paymentRepository.findByOrderId(orderId);
        if (!payment) {
          logger.warn(`Payment not found for orderId: ${orderId}`);
          return true;
        }

        // Idempotency check
        if (payment.status === PAYMENT_CONSTANTS.STATUS.PAID || payment.status === PAYMENT_CONSTANTS.STATUS.CAPTURED) {
          return true; // Already processed
        }

        let mappedMethod: PaymentMethodType = (((((PAYMENT_CONSTANTS.METHOD.UNKNOWN as PaymentMethodType)))) as PaymentMethodType) as PaymentMethodType;
        if (paymentEntity.method) {
          const method = paymentEntity.method.toUpperCase();
          if (Object.values(PAYMENT_CONSTANTS.METHOD).includes(method as PaymentMethodType)) {
            mappedMethod = method as PaymentMethodType;
          }
        }

        await paymentRepository.update(payment._id, {
          status: PAYMENT_CONSTANTS.STATUS.PAID,
          razorpayPaymentId: paymentEntity.id,
          gatewayResponse: paymentEntity,
          paymentMethod: mappedMethod,
          paidAt: new Date(),
        });

        await bookingRepository.update(payment.booking, {
          paymentStatus: BOOKING_CONSTANTS.PAYMENT_STATUS.PAID,
          paymentId: paymentEntity.id,
          paidAt: new Date(),
        });
      }
      else if (event === 'payment.failed') {
        const paymentEntity = (payload as Record<string, any>).payload.payment.entity;
        const orderId = paymentEntity.order_id;
        
        if (!orderId) return true;

        const payment = await paymentRepository.findByOrderId(orderId);
        if (payment && payment.status !== PAYMENT_CONSTANTS.STATUS.PAID) {
          await paymentRepository.update(payment._id, {
            status: PAYMENT_CONSTANTS.STATUS.FAILED,
            gatewayResponse: paymentEntity,
          });
          
          await bookingRepository.update(payment.booking, {
            paymentStatus: BOOKING_CONSTANTS.PAYMENT_STATUS.FAILED,
          });
        }
      }
      
      return true;
    } catch (error) {
      logger.error(error, 'Error processing webhook event:');
      return false;
    }
  }

  /**
   * List Payments
   */
  async getPayments(query: Record<string, unknown>): Promise<{ data: IPaymentDocument[]; total: number }> {
    const { page = 1, limit = 10, search, status, sort } = query;
    
    const options = {
      skip: (Number(page) - 1) * Number(limit),
      limit: Number(limit),
      sort: (sort === 'amount_asc' ? { finalAmount: 1 } :
            sort === 'amount_desc' ? { finalAmount: -1 } :
            { createdAt: -1 }) as unknown as Record<string, 1 | -1>,
    };

    if (search) {
      return await paymentRepository.search(search as string, options);
    }

    const filter: Record<string, unknown> = {};
    if (status) filter.status = status;

    return await paymentRepository.findMany(filter, options);
  }

  /**
   * Get by ID
   */
  async getPaymentById(id: string): Promise<IPaymentDocument> {
    const payment = await paymentRepository.findById(id);
    if (!payment) {
      throw new NotFoundError('Payment not found');
    }
    return payment;
  }

  /**
   * Get by Booking
   */
  async getPaymentByBooking(bookingId: string): Promise<IPaymentDocument> {
    const payment = await paymentRepository.findByBookingId(bookingId);
    if (!payment) {
      throw new NotFoundError('Payment not found for this booking');
    }
    return payment;
  }
}

// Needed because I forgot to import PaymentMethodType above
type PaymentMethodType = typeof PAYMENT_CONSTANTS.METHOD[keyof typeof PAYMENT_CONSTANTS.METHOD];

export const paymentService = new PaymentService();
