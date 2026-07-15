import Razorpay from 'razorpay';
import crypto from 'crypto';
import { env } from '../../config/env.config';
import { InternalServerError, BadRequestError } from '../../core/errors/custom.error';
import logger from '../../config/logger.config';

class RazorpayProvider {
  private razorpay: Razorpay;

  constructor() {
    this.razorpay = new Razorpay({
      key_id: env.RAZORPAY_KEY_ID,
      key_secret: env.RAZORPAY_KEY_SECRET,
    });
  }

  /**
   * Create a new Razorpay Order
   */
  async createOrder(options: { amount: number; currency: string; receipt: string; notes?: Record<string, string> }) {
    try {
      const order = await this.razorpay.orders.create({
        amount: options.amount,
        currency: options.currency,
        receipt: options.receipt,
        notes: options.notes,
      });
      return order;
    } catch (error: unknown) {
      logger.error(error, 'Razorpay createOrder error:');
      throw new InternalServerError((error as { error?: { description?: string } })?.error?.description || 'Failed to create payment order');
    }
  }

  /**
   * Verify Razorpay Payment Signature
   */
  verifySignature(orderId: string, paymentId: string, signature: string): boolean {
    try {
      const generatedSignature = crypto
        .createHmac('sha256', env.RAZORPAY_KEY_SECRET)
        .update(`${orderId}|${paymentId}`)
        .digest('hex');

      return generatedSignature === signature;
    } catch (error) {
      logger.error(error, 'Razorpay verifySignature error:');
      return false;
    }
  }

  /**
   * Verify Webhook Signature
   */
  verifyWebhookSignature(payload: string, signature: string): boolean {
    try {
      const expectedSignature = crypto
        .createHmac('sha256', env.RAZORPAY_WEBHOOK_SECRET)
        .update(payload)
        .digest('hex');

      return expectedSignature === signature;
    } catch (error) {
      logger.error(error, 'Razorpay verifyWebhookSignature error:');
      return false;
    }
  }

  /**
   * Fetch a payment by ID
   */
  async fetchPayment(paymentId: string) {
    try {
      const payment = await this.razorpay.payments.fetch(paymentId);
      return payment;
    } catch (error: unknown) {
      logger.error(error, 'Razorpay fetchPayment error:');
      throw new BadRequestError((error as { error?: { description?: string } })?.error?.description || 'Failed to fetch payment from Razorpay');
    }
  }

  /**
   * Fetch an order by ID
   */
  async fetchOrder(orderId: string) {
    try {
      const order = await this.razorpay.orders.fetch(orderId);
      return order;
    } catch (error: unknown) {
      logger.error(error, 'Razorpay fetchOrder error:');
      throw new BadRequestError((error as { error?: { description?: string } })?.error?.description || 'Failed to fetch order from Razorpay');
    }
  }

  /**
   * Refund a payment
   */
  async refundPayment(paymentId: string, amount?: number, notes?: Record<string, string>) {
    try {
      const refundOptions: Record<string, unknown> = {};
      if (amount) {
        refundOptions.amount = amount;
      }
      if (notes) {
        refundOptions.notes = notes;
      }
      
      const refund = await this.razorpay.payments.refund(paymentId, refundOptions);
      return refund;
    } catch (error: unknown) {
      logger.error(error, 'Razorpay refundPayment error:');
      throw new BadRequestError((error as { error?: { description?: string } })?.error?.description || 'Failed to process refund through Razorpay');
    }
  }

  /**
   * Fetch a refund by ID
   */
  async fetchRefund(refundId: string) {
    try {
      const refund = await this.razorpay.refunds.fetch(refundId);
      return refund;
    } catch (error: unknown) {
      logger.error(error, 'Razorpay fetchRefund error:');
      throw new BadRequestError((error as { error?: { description?: string } })?.error?.description || 'Failed to fetch refund from Razorpay');
    }
  }
}

export const razorpayProvider = new RazorpayProvider();
