export const leadPaths = {
  '/leads': {
    post: {
      tags: ['CRM'],
      summary: 'Create a new lead (Public)',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/CreateLeadRequest' }
          }
        }
      },
      responses: {
        201: { description: 'Lead created successfully' },
        400: { description: 'Validation Error' },
        409: { description: 'Duplicate Lead Error' }
      }
    },
    get: {
      tags: ['CRM'],
      summary: 'Get all leads with filtering and pagination (Protected)',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'number' } },
        { name: 'limit', in: 'query', schema: { type: 'number' } },
        { name: 'keyword', in: 'query', schema: { type: 'string' } },
        { name: 'status', in: 'query', schema: { type: 'string' } },
        { name: 'priority', in: 'query', schema: { type: 'string' } },
      ],
      responses: {
        200: {
          description: 'Success',
          content: { 'application/json': { schema: { $ref: '#/components/schemas/LeadListResponse' } } }
        }
      }
    }
  },
  '/leads/statistics': {
    get: {
      tags: ['CRM'],
      summary: 'Get dashboard statistics for leads (Protected)',
      security: [{ bearerAuth: [] }],
      responses: {
        200: {
          description: 'Success',
          content: { 'application/json': { schema: { $ref: '#/components/schemas/LeadStatisticsResponse' } } }
        }
      }
    }
  },
  '/leads/{id}': {
    get: {
      tags: ['CRM'],
      summary: 'Get a lead by ID (Protected)',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string' } }
      ],
      responses: {
        200: { description: 'Success' },
        404: { description: 'Lead not found' }
      }
    },
    patch: {
      tags: ['CRM'],
      summary: 'Update lead details (Protected)',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string' } }
      ],
      requestBody: {
        content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateLeadRequest' } } }
      },
      responses: {
        200: { description: 'Success' }
      }
    },
    delete: {
      tags: ['CRM'],
      summary: 'Soft delete a lead (Protected)',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string' } }
      ],
      responses: {
        200: { description: 'Success' }
      }
    }
  },
  '/leads/{id}/status': {
    patch: {
      tags: ['CRM'],
      summary: 'Update lead status with state machine constraints (Protected)',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string' } }
      ],
      requestBody: {
        required: true,
        content: { 'application/json': { schema: { type: 'object', properties: { status: { type: 'string' } } } } }
      },
      responses: {
        200: { description: 'Success' },
        400: { description: 'Invalid status transition' }
      }
    }
  },
  '/leads/{id}/assign': {
    patch: {
      tags: ['CRM'],
      summary: 'Assign a lead to a user (Protected)',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string' } }
      ],
      requestBody: {
        content: { 'application/json': { schema: { type: 'object', properties: { assignedTo: { type: 'string' } } } } }
      },
      responses: {
        200: { description: 'Success' }
      }
    }
  },
  '/leads/{id}/notes': {
    post: {
      tags: ['CRM'],
      summary: 'Add a note to a lead (Protected)',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string' } }
      ],
      requestBody: {
        required: true,
        content: { 'application/json': { schema: { type: 'object', properties: { note: { type: 'string' }, private: { type: 'boolean' } } } } }
      },
      responses: {
        200: { description: 'Success' }
      }
    }
  },
  '/leads/{id}/convert': {
    post: {
      tags: ['CRM'],
      summary: 'Explicitly convert a lead (Protected)',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string' } }
      ],
      requestBody: {
        content: { 'application/json': { schema: { type: 'object', properties: { bookingId: { type: 'string' }, packageId: { type: 'string' }, paymentId: { type: 'string' } } } } }
      },
      responses: {
        200: { description: 'Success' },
        400: { description: 'Lead is already converted' }
      }
    }
  }
};
