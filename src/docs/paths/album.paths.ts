export const albumPaths = {
  '/api/v1/gallery/albums': {
    get: {
      tags: ['Gallery Albums'],
      summary: 'List albums',
      description: 'Retrieve a paginated list of albums (Public)',
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 10 } },
        { name: 'visibility', in: 'query', schema: { type: 'string', enum: ['PUBLIC', 'PRIVATE', 'PASSWORD_PROTECTED', 'INVITE_ONLY'] } },
        { name: 'status', in: 'query', schema: { type: 'string', enum: ['DRAFT', 'PUBLISHED', 'ARCHIVED'] } },
      ],
      responses: {
        '200': {
          description: 'Successful response',
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/AlbumListResponse' } },
          },
        },
      },
    },
    post: {
      tags: ['Gallery Albums'],
      summary: 'Create a new album',
      description: 'Create a new album (ADMIN, PHOTOGRAPHER only)',
      security: [{ BearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': { schema: { $ref: '#/components/schemas/CreateAlbumRequest' } },
        },
      },
      responses: {
        '201': {
          description: 'Album created successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  data: { $ref: '#/components/schemas/Album' },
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
  '/api/v1/gallery/albums/{id}': {
    get: {
      tags: ['Gallery Albums'],
      summary: 'Get an album by ID',
      description: 'Retrieve a single album (Public)',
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
                  data: { $ref: '#/components/schemas/Album' },
                },
              },
            },
          },
        },
        '404': { $ref: '#/components/responses/NotFound' },
      },
    },
    patch: {
      tags: ['Gallery Albums'],
      summary: 'Update an album',
      description: 'Update album details (ADMIN, PHOTOGRAPHER only)',
      security: [{ BearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': { schema: { $ref: '#/components/schemas/UpdateAlbumRequest' } },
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
                  data: { $ref: '#/components/schemas/Album' },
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
      tags: ['Gallery Albums'],
      summary: 'Delete an album',
      description: 'Soft delete an album (ADMIN, PHOTOGRAPHER only)',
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
  '/api/v1/gallery/albums/{id}/verify-password': {
    post: {
      tags: ['Gallery Albums'],
      summary: 'Verify album password',
      description: 'Verify password for a PASSWORD_PROTECTED album (Public)',
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': { schema: { $ref: '#/components/schemas/VerifyPasswordRequest' } },
        },
      },
      responses: {
        '200': {
          description: 'Password verified',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  message: { type: 'string', example: 'Password verified successfully' },
                  data: {
                    type: 'object',
                    properties: { token: { type: 'string', example: 'mock_album_access_token' } }
                  },
                },
              },
            },
          },
        },
        '400': { $ref: '#/components/responses/BadRequest' },
        '401': { $ref: '#/components/responses/Unauthorized' },
        '404': { $ref: '#/components/responses/NotFound' },
      },
    },
  },
};
