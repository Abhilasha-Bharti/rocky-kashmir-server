export const DashboardPaths = {
  '/api/v1/dashboard/overview': {
    get: {
      tags: ['Dashboard Analytics'],
      summary: 'Get dashboard overview metrics',
      security: [{ bearerAuth: [] }],
      parameters: [
        { $ref: '#/components/parameters/FilterParam' },
        { $ref: '#/components/parameters/StartDateParam' },
        { $ref: '#/components/parameters/EndDateParam' }
      ],
      responses: {
        200: {
          description: 'Overview metrics retrieved successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean' },
                  message: { type: 'string' },
                  data: { $ref: '#/components/schemas/OverviewMetrics' }
                }
              }
            }
          }
        }
      }
    }
  },
  '/api/v1/dashboard/bookings': {
    get: {
      tags: ['Dashboard Analytics'],
      summary: 'Get booking analytics',
      security: [{ bearerAuth: [] }],
      parameters: [
        { $ref: '#/components/parameters/FilterParam' },
        { $ref: '#/components/parameters/StartDateParam' },
        { $ref: '#/components/parameters/EndDateParam' }
      ],
      responses: {
        200: {
          description: 'Booking metrics retrieved successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean' },
                  message: { type: 'string' },
                  data: { $ref: '#/components/schemas/BookingMetrics' }
                }
              }
            }
          }
        }
      }
    }
  },
  '/api/v1/dashboard/payments': {
    get: {
      tags: ['Dashboard Analytics'],
      summary: 'Get payment analytics',
      security: [{ bearerAuth: [] }],
      parameters: [
        { $ref: '#/components/parameters/FilterParam' },
        { $ref: '#/components/parameters/StartDateParam' },
        { $ref: '#/components/parameters/EndDateParam' }
      ],
      responses: {
        200: {
          description: 'Payment metrics retrieved successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean' },
                  message: { type: 'string' },
                  data: { $ref: '#/components/schemas/PaymentMetrics' }
                }
              }
            }
          }
        }
      }
    }
  },
  '/api/v1/dashboard/crm': {
    get: {
      tags: ['Dashboard Analytics'],
      summary: 'Get CRM analytics',
      security: [{ bearerAuth: [] }],
      parameters: [
        { $ref: '#/components/parameters/FilterParam' },
        { $ref: '#/components/parameters/StartDateParam' },
        { $ref: '#/components/parameters/EndDateParam' }
      ],
      responses: {
        200: {
          description: 'CRM metrics retrieved successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean' },
                  message: { type: 'string' },
                  data: { $ref: '#/components/schemas/CrmMetrics' }
                }
              }
            }
          }
        }
      }
    }
  },
  '/api/v1/dashboard/reviews': {
    get: {
      tags: ['Dashboard Analytics'],
      summary: 'Get review analytics',
      security: [{ bearerAuth: [] }],
      parameters: [
        { $ref: '#/components/parameters/FilterParam' },
        { $ref: '#/components/parameters/StartDateParam' },
        { $ref: '#/components/parameters/EndDateParam' }
      ],
      responses: {
        200: {
          description: 'Review metrics retrieved successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean' },
                  message: { type: 'string' },
                  data: { $ref: '#/components/schemas/ReviewMetrics' }
                }
              }
            }
          }
        }
      }
    }
  },
  '/api/v1/dashboard/blogs': {
    get: {
      tags: ['Dashboard Analytics'],
      summary: 'Get blog analytics',
      security: [{ bearerAuth: [] }],
      parameters: [
        { $ref: '#/components/parameters/FilterParam' },
        { $ref: '#/components/parameters/StartDateParam' },
        { $ref: '#/components/parameters/EndDateParam' }
      ],
      responses: {
        200: {
          description: 'Blog metrics retrieved successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean' },
                  message: { type: 'string' },
                  data: { $ref: '#/components/schemas/BlogMetrics' }
                }
              }
            }
          }
        }
      }
    }
  },
  '/api/v1/dashboard/gallery': {
    get: {
      tags: ['Dashboard Analytics'],
      summary: 'Get gallery analytics',
      security: [{ bearerAuth: [] }],
      parameters: [
        { $ref: '#/components/parameters/FilterParam' },
        { $ref: '#/components/parameters/StartDateParam' },
        { $ref: '#/components/parameters/EndDateParam' }
      ],
      responses: {
        200: {
          description: 'Gallery metrics retrieved successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean' },
                  message: { type: 'string' },
                  data: { $ref: '#/components/schemas/GalleryMetrics' }
                }
              }
            }
          }
        }
      }
    }
  },
  '/api/v1/dashboard/notifications': {
    get: {
      tags: ['Dashboard Analytics'],
      summary: 'Get notification analytics',
      security: [{ bearerAuth: [] }],
      parameters: [
        { $ref: '#/components/parameters/FilterParam' },
        { $ref: '#/components/parameters/StartDateParam' },
        { $ref: '#/components/parameters/EndDateParam' }
      ],
      responses: {
        200: {
          description: 'Notification metrics retrieved successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean' },
                  message: { type: 'string' },
                  data: { $ref: '#/components/schemas/NotificationMetrics' }
                }
              }
            }
          }
        }
      }
    }
  }
};
