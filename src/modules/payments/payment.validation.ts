import { z } from 'zod';
import { Types } from 'mongoose';

const objectIdSchema = z.string().refine((val) => Types.ObjectId.isValid(val), {
  message: 'Invalid ObjectId format',
});

export const paymentValidation = {
  createOrder: {
    body: z.object({
      bookingId: objectIdSchema,
      receipt: z.string().min(1).max(50).optional(),
      notes: z.record(z.string(), z.string()).optional(),
    }),
  },

  verifyPayment: {
    body: z.object({
      razorpayOrderId: z.string().min(1),
      razorpayPaymentId: z.string().min(1),
      razorpaySignature: z.string().min(1),
    }),
  },

  refundPayment: {
    body: z.object({
      paymentId: objectIdSchema,
      amount: z.number().positive('Refund amount must be positive').optional(), // Optional for full refund
      notes: z.record(z.string(), z.string()).optional(),
    }),
  },

  webhook: {
    headers: z.object({
      'x-razorpay-signature': z.string().min(1),
    }).passthrough(),
    body: z.record(z.string(), z.any()), // Razorpay sends dynamic objects, we'll validate strictly in service
  },

  getPayment: {
    params: z.object({
      id: objectIdSchema,
    }),
  },

  getPaymentByBooking: {
    params: z.object({
      bookingId: objectIdSchema,
    }),
  },

  getPaymentByUser: {
    params: z.object({
      userId: objectIdSchema,
    }),
  },
};
