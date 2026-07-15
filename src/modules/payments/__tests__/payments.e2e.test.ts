import request from 'supertest';
import { Types } from 'mongoose';
import { describe, it, expect, beforeAll, afterAll, beforeEach, jest } from '@jest/globals';
import app from '../../../app';
import { PaymentModel } from '../payment.model';
import { PAYMENT_CONSTANTS } from '../payment.constants';
import { BookingModel } from '../../bookings/booking.model';
import { BOOKING_CONSTANTS } from '../../bookings/booking.constants';
import { User } from '../../auth/auth.model';
import { generateAccessToken } from '../../../utils/token.util';

import { razorpayProvider } from '../../../providers/razorpay/razorpay.provider';

describe('Payments API E2E', () => {
  let adminToken: string;
  let adminId: Types.ObjectId;
  let bookingId: Types.ObjectId;
  let paymentId: Types.ObjectId;

  beforeAll(async () => {
    await PaymentModel.deleteMany({});
    await BookingModel.deleteMany({});
    await User.deleteMany({});

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin_payments@rockykashmir.com',
      password: 'Password123!',
      role: 'ADMIN',
      accountStatus: 'ACTIVE',
      emailVerified: true,
    });
    adminId = admin._id as Types.ObjectId;
    adminToken = generateAccessToken({ id: adminId.toString(), role: 'ADMIN', email: 'admin_payments@rockykashmir.com' });
  });

  beforeEach(() => {
    jest.spyOn(razorpayProvider, 'createOrder').mockResolvedValue({ id: 'order_12345', amount: 10000, currency: 'INR' } as never);
    jest.spyOn(razorpayProvider, 'verifySignature').mockImplementation(((orderId: string, paymentId: string, signature: string) => {
      return signature === 'valid_signature';
    }) as never);
    jest.spyOn(razorpayProvider, 'verifyWebhookSignature').mockImplementation(((payload: string, signature: string) => {
      return signature === 'valid_webhook_sig';
    }) as never);
    jest.spyOn(razorpayProvider, 'fetchPayment').mockResolvedValue({ id: 'pay_123', method: 'card', status: 'captured' } as never);
    jest.spyOn(razorpayProvider, 'refundPayment').mockResolvedValue({ id: 'rfnd_123', amount: 5000, status: 'processed' } as never);
  });

  afterAll(async () => {
    await PaymentModel.deleteMany({});
    await BookingModel.deleteMany({});
  });

  beforeEach(async () => {
    await PaymentModel.deleteMany({});
    await BookingModel.deleteMany({});

    // Create a base booking to test against
    const booking = await BookingModel.create({
      bookingNumber: 'RK-B-00001',
      customerName: 'Test Customer',
      email: 'test@customer.com',
      phone: '9876543210',
      country: 'India',
      packageName: 'Test Package',
      travelDate: new Date(),
      returnDate: new Date(Date.now() + 86400000 * 3),
      adults: 2,
      subtotal: 100,
      totalAmount: 100,
      paymentStatus: BOOKING_CONSTANTS.PAYMENT_STATUS.PENDING,
      bookingStatus: BOOKING_CONSTANTS.STATUS.PENDING,
      createdBy: adminId
    });
    bookingId = new Types.ObjectId(booking.id as string);
  });

  describe('POST /api/v1/payments/create-order', () => {
    it('should create an order for a valid booking', async () => {
      const res = await request(app)
        .post('/api/v1/payments/create-order')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ bookingId: bookingId.toString() });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.orderId).toBe('order_12345');
      
      const payment = await PaymentModel.findOne({ booking: bookingId });
      expect(payment).toBeDefined();
      expect(payment?.status).toBe(PAYMENT_CONSTANTS.STATUS.CREATED);
      paymentId = payment!._id as Types.ObjectId;
    });

    it('should reject already paid bookings', async () => {
      await BookingModel.updateOne({ _id: bookingId }, { paymentStatus: BOOKING_CONSTANTS.PAYMENT_STATUS.PAID });

      const res = await request(app)
        .post('/api/v1/payments/create-order')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ bookingId: bookingId.toString() });

      expect(res.status).toBe(409); // Conflict
    });

    it('should reject deleted bookings', async () => {
      await BookingModel.updateOne({ _id: bookingId }, { isDeleted: true });

      const res = await request(app)
        .post('/api/v1/payments/create-order')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ bookingId: bookingId.toString() });

      expect(res.status).toBe(404); // Bad Request or NotFound
    });
  });

  describe('POST /api/v1/payments/verify', () => {
    beforeEach(async () => {
      // Recreate order
      const createRes = await request(app)
        .post('/api/v1/payments/create-order')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ bookingId: bookingId.toString() });
      expect(createRes.status).toBe(201);
      paymentId = (await PaymentModel.findOne({ booking: bookingId }))!._id as Types.ObjectId;
    });

    it('should successfully verify a valid signature and update booking', async () => {
      const res = await request(app)
        .post('/api/v1/payments/verify')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          razorpayOrderId: 'order_12345',
          razorpayPaymentId: 'pay_123',
          razorpaySignature: 'valid_signature'
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const booking = await BookingModel.findById(bookingId);
      expect(booking?.paymentStatus).toBe(BOOKING_CONSTANTS.PAYMENT_STATUS.PAID);
      expect(booking?.paymentId).toBe('pay_123');

      const payment = await PaymentModel.findById(paymentId);
      expect(payment?.status).toBe(PAYMENT_CONSTANTS.STATUS.PAID);
      expect(payment?.razorpayPaymentId).toBe('pay_123');
    });

    it('should reject an invalid signature', async () => {
      const res = await request(app)
        .post('/api/v1/payments/verify')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          razorpayOrderId: 'order_12345',
          razorpayPaymentId: 'pay_123',
          razorpaySignature: 'invalid_signature'
        });

      expect(res.status).toBe(400);
    });

    it('should reject duplicate verification', async () => {
      await request(app)
        .post('/api/v1/payments/verify')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          razorpayOrderId: 'order_12345',
          razorpayPaymentId: 'pay_123',
          razorpaySignature: 'valid_signature'
        });

      const duplicateRes = await request(app)
        .post('/api/v1/payments/verify')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          razorpayOrderId: 'order_12345',
          razorpayPaymentId: 'pay_123',
          razorpaySignature: 'valid_signature'
        });

      expect(duplicateRes.status).toBe(409); // Conflict
    });
  });

  describe('POST /api/v1/payments/refund', () => {
    beforeEach(async () => {
      const createRes = await request(app)
        .post('/api/v1/payments/create-order')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ bookingId: bookingId.toString() });
      expect(createRes.status).toBe(201);

      await request(app)
        .post('/api/v1/payments/verify')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          razorpayOrderId: 'order_12345',
          razorpayPaymentId: 'pay_123',
          razorpaySignature: 'valid_signature'
        });

      paymentId = (await PaymentModel.findOne({ booking: bookingId }))!._id as Types.ObjectId;
    });

    it('should process a partial refund', async () => {
      const res = await request(app)
        .post('/api/v1/payments/refund')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          paymentId: paymentId.toString(),
          amount: 50 // Partial refund of 50
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const payment = await PaymentModel.findById(paymentId);
      expect(payment?.status).toBe(PAYMENT_CONSTANTS.STATUS.PARTIALLY_REFUNDED);
      expect(payment?.refundAmount).toBe(50);
    });

    it('should process a full refund without amount specified', async () => {
      const res = await request(app)
        .post('/api/v1/payments/refund')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          paymentId: paymentId.toString(),
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const payment = await PaymentModel.findById(paymentId);
      expect(payment?.status).toBe(PAYMENT_CONSTANTS.STATUS.REFUNDED);
      expect(payment?.refundAmount).toBe(100);

      const booking = await BookingModel.findById(bookingId);
      expect(booking?.paymentStatus).toBe(BOOKING_CONSTANTS.PAYMENT_STATUS.REFUNDED);
    });

    it('should reject refund exceeding total amount', async () => {
      const res = await request(app)
        .post('/api/v1/payments/refund')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          paymentId: paymentId.toString(),
          amount: 500 // Exceeds 100
        });

      expect(res.status).toBe(422); // Validation error
    });
  });

  describe('POST /api/v1/payments/webhook', () => {
    it('should handle payment.captured webhook and sync', async () => {
      const createRes = await request(app)
        .post('/api/v1/payments/create-order')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ bookingId: bookingId.toString() });
        
      expect(createRes.status).toBe(201);

      const payload = {
        event: 'payment.captured',
        payload: {
          payment: {
            entity: {
              id: 'pay_web123',
              order_id: 'order_12345',
              method: 'upi',
              status: 'captured'
            }
          }
        }
      };

      const res = await request(app)
        .post('/api/v1/payments/webhook')
        .set('x-razorpay-signature', 'valid_webhook_sig')
        .send(payload);

      expect(res.status).toBe(200);

      const payment = await PaymentModel.findOne({ razorpayOrderId: 'order_12345' });
      expect(payment?.status).toBe(PAYMENT_CONSTANTS.STATUS.PAID);

      const booking = await BookingModel.findById(bookingId);
      expect(booking?.paymentStatus).toBe(BOOKING_CONSTANTS.PAYMENT_STATUS.PAID);
    });

    it('should reject invalid webhook signature', async () => {
      const res = await request(app)
        .post('/api/v1/payments/webhook')
        .set('x-razorpay-signature', 'invalid_sig')
        .send({ event: 'payment.captured' });

      expect(res.status).toBe(400);
    });
  });
});
