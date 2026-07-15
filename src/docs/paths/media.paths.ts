export const mediaPaths = {
  '/api/v1/media/upload': {
    post: {
      tags: ['Media Infrastructure'],
      summary: 'Upload a media file',
      description: 'Upload an image file securely (ADMIN, PHOTOGRAPHER only)',
      security: [{ BearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'multipart/form-data': {
            schema: {
              $ref: '#/components/schemas/UploadMediaRequest',
            },
          },
        },
      },
      responses: {
        '201': {
          description: 'Media uploaded successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  message: { type: 'string', example: 'Media uploaded successfully' },
                  data: { $ref: '#/components/schemas/Media' },
                },
              },
            },
          },
        },
        '400': { $ref: '#/components/responses/BadRequest' },
        '401': { $ref: '#/components/responses/Unauthorized' },
        '403': { $ref: '#/components/responses/Forbidden' },
      },
    },
  },
  '/api/v1/media/{id}': {
    get: {
      tags: ['Media Infrastructure'],
      summary: 'Get media metadata by ID',
      description: 'Retrieve media details (ADMIN, PHOTOGRAPHER only)',
      security: [{ BearerAuth: [] }],
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'string' },
          description: 'Media ID',
        },
      ],
      responses: {
        '200': {
          description: 'Media details',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  message: { type: 'string', example: 'Media retrieved successfully' },
                  data: { $ref: '#/components/schemas/Media' },
                },
              },
            },
          },
        },
        '401': { $ref: '#/components/responses/Unauthorized' },
        '404': { $ref: '#/components/responses/NotFound' },
      },
    },
    patch: {
      tags: ['Media Infrastructure'],
      summary: 'Update media metadata',
      description: 'Update alt, caption, tags (ADMIN, PHOTOGRAPHER only)',
      security: [{ BearerAuth: [] }],
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'string' },
        },
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/UpdateMediaRequest',
            },
          },
        },
      },
      responses: {
        '200': {
          description: 'Metadata updated',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  data: { $ref: '#/components/schemas/Media' },
                },
              },
            },
          },
        },
        '401': { $ref: '#/components/responses/Unauthorized' },
        '404': { $ref: '#/components/responses/NotFound' },
      },
    },
    delete: {
      tags: ['Media Infrastructure'],
      summary: 'Soft delete media',
      description: 'Soft delete from DB and permanently delete from Cloudinary',
      security: [{ BearerAuth: [] }],
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'string' },
        },
      ],
      responses: {
        '200': {
          description: 'Deleted successfully',
        },
        '401': { $ref: '#/components/responses/Unauthorized' },
        '404': { $ref: '#/components/responses/NotFound' },
      },
    },
  },
};
