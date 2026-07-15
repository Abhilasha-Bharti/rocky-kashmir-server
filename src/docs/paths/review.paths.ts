export const reviewPaths = {
  '/reviews': {
    get: {
      tags: ['Reviews'],
      summary: 'Get Public Reviews',
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer' } },
        { name: 'limit', in: 'query', schema: { type: 'integer' } },
        { name: 'rating', in: 'query', schema: { type: 'number' } },
        { name: 'reviewType', in: 'query', schema: { type: 'string' } },
      ],
      responses: {
        200: {
          description: 'Successful response',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean' },
                  message: { type: 'string' },
                  data: { type: 'array', items: { $ref: '#/components/schemas/Review' } }
                }
              }
            }
          }
        }
      }
    },
    post: {
      tags: ['Reviews'],
      summary: 'Create Review',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/CreateReviewRequest' }
          }
        }
      },
      responses: {
        201: {
          description: 'Review created',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean' },
                  message: { type: 'string' },
                  data: { $ref: '#/components/schemas/Review' }
                }
              }
            }
          }
        }
      }
    }
  },
  '/reviews/statistics/public': {
    get: {
      tags: ['Reviews'],
      summary: 'Get Public Statistics',
      responses: {
        200: {
          description: 'Successful response',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean' },
                  data: { $ref: '#/components/schemas/ReviewStatisticsResponse' }
                }
              }
            }
          }
        }
      }
    }
  }
};
