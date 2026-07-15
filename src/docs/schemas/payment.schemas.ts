import { OpenAPIV3_1 } from 'openapi-types';
import { PAYMENT_CONSTANTS } from '../../modules/payments/payment.constants';

export const paymentSchemas: Record<string, OpenAPIV3_1.SchemaObject> = {
  Payment: {
    type: 'object',
    properties: {
      id: { type: 'string' },
      booking: { type: 'string' },
      package: { type: 'string' },
      user: { type: 'string' },
      paymentNumber: { type: 'string' },
      razorpayOrderId: { type: 'string' },
      razorpayPaymentId: { type: 'string' },
      amount: { type: 'number' },
      discountAmount: { type: 'number' },
      taxAmount: { type: 'number' },
      finalAmount: { type: 'number' },
      refundAmount: { type: 'number' },
      currency: { type: 'string', enum: Object.values(PAYMENT_CONSTANTS.CURRENCY) },
      description: { type: 'string' },
      receipt: { type: 'string' },
      notes: { type: 'object', additionalProperties: { type: 'string' } },
      paymentMethod: { type: 'string', enum: Object.values(PAYMENT_CONSTANTS.METHOD) },
      paymentProvider: { type: 'string', enum: Object.values(PAYMENT_CONSTANTS.PROVIDER) },
      status: { type: 'string', enum: Object.values(PAYMENT_CONSTANTS.STATUS) },
      paidAt: { type: 'string', format: 'date-time' },
      refundedAt: { type: 'string', format: 'date-time' },
      createdAt: { type: 'string', format: 'date-time' },
      updatedAt: { type: 'string', format: 'date-time' },
    },
  },
  CreateOrderRequest: {
    type: 'object',
    required: ['bookingId'],
    properties: {
      bookingId: { type: 'string' },
      receipt: { type: 'string' },
      notes: { type: 'object', additionalProperties: { type: 'string' } },
    },
  },
  VerifyPaymentRequest: {
    type: 'object',
    required: ['razorpayOrderId', 'razorpayPaymentId', 'razorpaySignature'],
    properties: {
      razorpayOrderId: { type: 'string' },
      razorpayPaymentId: { type: 'string' },
      razorpaySignature: { type: 'string' },
    },
  },
  RefundRequest: {
    type: 'object',
    required: ['paymentId'],
    properties: {
      paymentId: { type: 'string' },
      amount: { type: 'number', description: 'Optional. Leave blank for full refund.' },
      notes: { type: 'object', additionalProperties: { type: 'string' } },
    },
  },
  PaymentResponse: {
    type: 'object',
    properties: {
      status: { type: 'string', example: 'success' },
      message: { type: 'string' },
      data: { $ref: '#/components/schemas/Payment' },
    },
  },
  PaymentListResponse: {
    type: 'object',
    properties: {
      status: { type: 'string', example: 'success' },
      message: { type: 'string' },
      data: {
        type: 'array',
        items: { $ref: '#/components/schemas/Payment' },
      },
      meta: {
        type: 'object',
        properties: {
          total: { type: 'number' },
          page: { type: 'number' },
          limit: { type: 'number' },
        },
      },
    },
  },
};
