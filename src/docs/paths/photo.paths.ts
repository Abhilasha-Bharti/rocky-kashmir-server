export const photoPaths = {
  '/api/v1/gallery/photos': {
    get: {
      tags: ['Gallery Photos'],
      summary: 'List photos',
      description: 'Retrieve a paginated list of photos (Public)',
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 10 } },
        { name: 'collection', in: 'query', schema: { type: 'string' }, description: 'Filter by collection ID' },
        { name: 'status', in: 'query', schema: { type: 'string', enum: ['DRAFT', 'PUBLISHED', 'ARCHIVED'] } },
        { name: 'isFeatured', in: 'query', schema: { type: 'boolean' } },
      ],
      responses: {
        '200': {
          description: 'Successful response',
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/PhotoListResponse' } },
          },
        },
      },
    },
    post: {
      tags: ['Gallery Photos'],
      summary: 'Create a new photo',
      description: 'Create a new photo record linked to a collection and media (ADMIN, PHOTOGRAPHER only)',
      security: [{ BearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': { schema: { $ref: '#/components/schemas/CreatePhotoRequest' } },
        },
      },
      responses: {
        '201': {
          description: 'Photo created successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  data: { $ref: '#/components/schemas/Photo' },
                },
              },
            },
          },
        },
        '400': { $ref: '#/components/responses/BadRequest' },
        '401': { $ref: '#/components/responses/Unauthorized' },
        '403': { $ref: '#/components/responses/Forbidden' },
        '409': { $ref: '#/components/responses/Conflict' },
      },
    },
  },
  '/api/v1/gallery/photos/{id}': {
    get: {
      tags: ['Gallery Photos'],
      summary: 'Get a photo by ID',
      description: 'Retrieve a single photo (Public)',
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
                  data: { $ref: '#/components/schemas/Photo' },
                },
              },
            },
          },
        },
        '404': { $ref: '#/components/responses/NotFound' },
      },
    },
    patch: {
      tags: ['Gallery Photos'],
      summary: 'Update a photo',
      description: 'Update photo details (ADMIN, PHOTOGRAPHER only)',
      security: [{ BearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': { schema: { $ref: '#/components/schemas/UpdatePhotoRequest' } },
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
                  data: { $ref: '#/components/schemas/Photo' },
                },
              },
            },
          },
        },
        '400': { $ref: '#/components/responses/BadRequest' },
        '401': { $ref: '#/components/responses/Unauthorized' },
        '403': { $ref: '#/components/responses/Forbidden' },
        '404': { $ref: '#/components/responses/NotFound' },
        '409': { $ref: '#/components/responses/Conflict' },
      },
    },
    delete: {
      tags: ['Gallery Photos'],
      summary: 'Delete a photo',
      description: 'Soft delete a photo (ADMIN, PHOTOGRAPHER only)',
      security: [{ BearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        '200': { description: 'Deleted successfully' },
        '401': { $ref: '#/components/responses/Unauthorized' },
        '403': { $ref: '#/components/responses/Forbidden' },
        '404': { $ref: '#/components/responses/NotFound' },
      },
    },
  },
};
