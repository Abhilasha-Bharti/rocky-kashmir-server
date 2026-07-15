export const NotificationPaths = {
  '/notifications': {
    post: {
      tags: ['Notifications'],
      summary: 'Queue a new notification',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/CreateNotificationRequest' }
          }
        }
      },
      responses: {
        '201': { description: 'Notification queued successfully' },
        '401': { description: 'Unauthorized' },
        '403': { description: 'Forbidden' },
        '422': { description: 'Validation Error' }
      }
    },
    get: {
      tags: ['Notifications'],
      summary: 'Get all notifications',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer' } },
        { name: 'limit', in: 'query', schema: { type: 'integer' } },
        { name: 'type', in: 'query', schema: { type: 'string' } },
        { name: 'status', in: 'query', schema: { type: 'string' } }
      ],
      responses: {
        '200': { description: 'Success' }
      }
    }
  },
  '/notifications/statistics': {
    get: {
      tags: ['Notifications'],
      summary: 'Get notification statistics',
      security: [{ bearerAuth: [] }],
      responses: {
        '200': { description: 'Success' }
      }
    }
  },
  '/notifications/{id}': {
    get: {
      tags: ['Notifications'],
      summary: 'Get notification by ID',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string' } }
      ],
      responses: {
        '200': { description: 'Success' },
        '404': { description: 'Not Found' }
      }
    }
  },
  '/notifications/{id}/retry': {
    patch: {
      tags: ['Notifications'],
      summary: 'Retry a failed notification',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string' } }
      ],
      responses: {
        '200': { description: 'Success' }
      }
    }
  },
  '/notifications/{id}/cancel': {
    patch: {
      tags: ['Notifications'],
      summary: 'Cancel a pending notification',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string' } }
      ],
      responses: {
        '200': { description: 'Success' }
      }
    }
  }
};
