export const bookingPaths: Record<string, unknown> = {
  '/api/v1/bookings': {
    get: {
      tags: ['Bookings'],
      summary: 'List bookings',
      description: 'Retrieve a paginated list of bookings (ADMIN, CRM, OPERATIONS)',
      security: [{ BearerAuth: [] }],
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 10 } },
        { name: 'status', in: 'query', schema: { type: 'string', enum: ['PENDING', 'CONFIRMED', 'PROCESSING', 'COMPLETED', 'CANCELLED', 'REFUNDED'] } },
        { name: 'paymentStatus', in: 'query', schema: { type: 'string', enum: ['PENDING', 'PAID', 'FAILED', 'REFUNDED', 'PARTIAL'] } },
        { name: 'customerName', in: 'query', schema: { type: 'string' } },
        { name: 'email', in: 'query', schema: { type: 'string' } },
      ],
      responses: {
        '200': {
          description: 'Successful response',
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/BookingListResponse' } },
          },
        },
      },
    },
    post: {
      tags: ['Bookings'],
      summary: 'Create a new booking',
      description: 'Create a new booking (Public)',
      requestBody: {
        required: true,
        content: {
          'application/json': { schema: { $ref: '#/components/schemas/CreateBookingRequest' } },
        },
      },
      responses: {
        '201': {
          description: 'Booking created successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  data: { $ref: '#/components/schemas/Booking' },
                },
              },
            },
          },
        },
        '400': { $ref: '#/components/responses/BadRequest' },
      },
    },
  },
  '/api/v1/bookings/{id}': {
    get: {
      tags: ['Bookings'],
      summary: 'Get a booking by ID',
      description: 'Retrieve a single booking (ADMIN, CRM, OPERATIONS)',
      security: [{ BearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        '200': {
          description: 'Successful response',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  data: { $ref: '#/components/schemas/Booking' },
                },
              },
            },
          },
        },
        '404': { $ref: '#/components/responses/NotFound' },
      },
    },
    patch: {
      tags: ['Bookings'],
      summary: 'Update a booking',
      description: 'Update booking details (ADMIN, CRM, OPERATIONS)',
      security: [{ BearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': { schema: { $ref: '#/components/schemas/UpdateBookingRequest' } },
        },
      },
      responses: {
        '200': {
          description: 'Updated successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  data: { $ref: '#/components/schemas/Booking' },
                },
              },
            },
          },
        },
        '404': { $ref: '#/components/responses/NotFound' },
      },
    },
    delete: {
      tags: ['Bookings'],
      summary: 'Delete a booking',
      description: 'Soft delete a booking (ADMIN, CRM, OPERATIONS)',
      security: [{ BearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        '200': { description: 'Deleted successfully' },
        '404': { $ref: '#/components/responses/NotFound' },
      },
    },
  },
  '/api/v1/bookings/{id}/status': {
    patch: {
      tags: ['Bookings'],
      summary: 'Update booking status',
      description: 'Update booking status (ADMIN, CRM, OPERATIONS)',
      security: [{ BearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': { schema: { $ref: '#/components/schemas/UpdateBookingStatusRequest' } },
        },
      },
      responses: {
        '200': { description: 'Status updated' },
        '404': { $ref: '#/components/responses/NotFound' },
      },
    },
  },
  '/api/v1/bookings/{id}/payment': {
    patch: {
      tags: ['Bookings'],
      summary: 'Update payment status',
      description: 'Update payment status and details (ADMIN, CRM, OPERATIONS)',
      security: [{ BearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': { schema: { $ref: '#/components/schemas/UpdatePaymentStatusRequest' } },
        },
      },
      responses: {
        '200': { description: 'Payment updated' },
        '404': { $ref: '#/components/responses/NotFound' },
      },
    },
  },
};
