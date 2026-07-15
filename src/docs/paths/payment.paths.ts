import { OpenAPIV3_1 } from 'openapi-types';

export const paymentPaths: Record<string, OpenAPIV3_1.PathItemObject> = {
  '/api/v1/payments/webhook': {
    post: {
      tags: ['Payments'],
      summary: 'Razorpay Webhook handler',
      description: 'Webhook endpoint to handle asynchronous payment success/failure events from Razorpay.',
      parameters: [
        { name: 'x-razorpay-signature', in: 'header', required: true, schema: { type: 'string' } },
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: { type: 'object' },
          },
        },
      },
      responses: {
        '200': {
          description: 'Webhook processed successfully',
        },
      },
    },
  },
  '/api/v1/payments/create-order': {
    post: {
      tags: ['Payments'],
      summary: 'Create Razorpay Order',
      description: 'Generates a payment order for a specific booking.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/CreateOrderRequest' },
          },
        },
      },
      responses: {
        '201': {
          description: 'Order created successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  status: { type: 'string', example: 'success' },
                  message: { type: 'string' },
                  data: {
                    type: 'object',
                    properties: {
                      paymentNumber: { type: 'string' },
                      orderId: { type: 'string' },
                      amount: { type: 'number' },
                      currency: { type: 'string' },
                    }
                  }
                }
              }
            }
          }
        },
        '400': { $ref: '#/components/responses/BadRequest' },
        '401': { $ref: '#/components/responses/Unauthorized' },
        '404': { $ref: '#/components/responses/NotFound' },
        '409': { $ref: '#/components/responses/Conflict' },
      },
    },
  },
  '/api/v1/payments/verify': {
    post: {
      tags: ['Payments'],
      summary: 'Verify Payment Signature',
      description: 'Verifies the signature returned by Razorpay checkout.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/VerifyPaymentRequest' },
          },
        },
      },
      responses: {
        '200': {
          description: 'Payment verified successfully',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/PaymentResponse' },
            },
          },
        },
        '400': { $ref: '#/components/responses/BadRequest' },
        '401': { $ref: '#/components/responses/Unauthorized' },
        '409': { $ref: '#/components/responses/Conflict' },
      },
    },
  },
  '/api/v1/payments/refund': {
    post: {
      tags: ['Payments'],
      summary: 'Process Refund',
      description: 'Process a full or partial refund for a paid payment (Admin/Operations).',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/RefundRequest' },
          },
        },
      },
      responses: {
        '200': {
          description: 'Refund processed successfully',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/PaymentResponse' },
            },
          },
        },
        '400': { $ref: '#/components/responses/BadRequest' },
        '401': { $ref: '#/components/responses/Unauthorized' },
        '403': { $ref: '#/components/responses/Forbidden' },
        '404': { $ref: '#/components/responses/NotFound' },
      },
    },
  },
  '/api/v1/payments': {
    get: {
      tags: ['Payments'],
      summary: 'Get all payments',
      description: 'Retrieve a paginated list of all payments (Admin/Operations).',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'number', default: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'number', default: 10 } },
        { name: 'status', in: 'query', schema: { type: 'string' } },
        { name: 'search', in: 'query', schema: { type: 'string' } },
      ],
      responses: {
        '200': {
          description: 'Successfully retrieved payments',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/PaymentListResponse' },
            },
          },
        },
      },
    },
  },
  '/api/v1/payments/{id}': {
    get: {
      tags: ['Payments'],
      summary: 'Get payment by ID',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
      ],
      responses: {
        '200': {
          description: 'Payment retrieved successfully',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/PaymentResponse' },
            },
          },
        },
        '404': { $ref: '#/components/responses/NotFound' },
      },
    },
  },
  '/api/v1/payments/booking/{bookingId}': {
    get: {
      tags: ['Payments'],
      summary: 'Get payment by Booking ID',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'bookingId', in: 'path', required: true, schema: { type: 'string' } },
      ],
      responses: {
        '200': {
          description: 'Payment retrieved successfully',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/PaymentResponse' },
            },
          },
        },
        '404': { $ref: '#/components/responses/NotFound' },
      },
    },
  },
};
