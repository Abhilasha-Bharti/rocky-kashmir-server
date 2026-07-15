import { OpenAPIV3_1 } from 'openapi-types';

export const collectionPaths: OpenAPIV3_1.PathsObject = {
  '/api/v1/gallery/collections': {
    get: {
      tags: ['Gallery Collections'],
      summary: 'Get all collections',
      description: 'Retrieve a list of gallery collections with optional filtering and pagination.',
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'string' }, description: 'Page number' },
        { name: 'limit', in: 'query', schema: { type: 'string' }, description: 'Items per page' },
        { name: 'category', in: 'query', schema: { type: 'string' }, description: 'Filter by Category ID' },
        { name: 'visibility', in: 'query', schema: { type: 'string', enum: ['PUBLIC', 'PRIVATE', 'PASSWORD_PROTECTED'] } },
        { name: 'status', in: 'query', schema: { type: 'string', enum: ['DRAFT', 'PUBLISHED', 'ARCHIVED'] } },
        { name: 'isFeatured', in: 'query', schema: { type: 'string', enum: ['true', 'false'] } },
        { name: 'search', in: 'query', schema: { type: 'string' }, description: 'Search by name or short description' },
      ],
      responses: {
        '200': {
          description: 'List of collections',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  data: {
                    type: 'array',
                    items: { $ref: '#/components/schemas/Collection' },
                  },
                  meta: {
                    type: 'object',
                    properties: {
                      total: { type: 'number', example: 1 },
                      page: { type: 'number', example: 1 },
                      limit: { type: 'number', example: 10 },
                      totalPages: { type: 'number', example: 1 },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    post: {
      tags: ['Gallery Collections'],
      summary: 'Create a collection',
      description: 'Creates a new gallery collection. Generates a unique slug automatically.',
      security: [{ BearerAuth: [] }, { CookieAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/CreateCollectionRequest' },
          },
        },
      },
      responses: {
        '201': {
          description: 'Collection created successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  data: { $ref: '#/components/schemas/Collection' },
                },
              },
            },
          },
        },
        '400': { $ref: '#/components/responses/BadRequest400' },
        '401': { $ref: '#/components/responses/Unauthorized401' },
        '403': { $ref: '#/components/responses/Forbidden403' },
        '409': { $ref: '#/components/responses/Conflict409' },
        '422': { $ref: '#/components/responses/ValidationError422' },
      },
    },
  },
  '/api/v1/gallery/collections/{id}': {
    get: {
      tags: ['Gallery Collections'],
      summary: 'Get collection by ID',
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'string', pattern: '^[0-9a-fA-F]{24}$' },
          description: 'Collection ID',
        },
      ],
      responses: {
        '200': {
          description: 'Collection retrieved successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  data: { $ref: '#/components/schemas/Collection' },
                },
              },
            },
          },
        },
        '400': { $ref: '#/components/responses/BadRequest400' },
        '404': { $ref: '#/components/responses/NotFound404' },
      },
    },
    patch: {
      tags: ['Gallery Collections'],
      summary: 'Update a collection',
      security: [{ BearerAuth: [] }, { CookieAuth: [] }],
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'string', pattern: '^[0-9a-fA-F]{24}$' },
          description: 'Collection ID',
        },
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/UpdateCollectionRequest' },
          },
        },
      },
      responses: {
        '200': {
          description: 'Collection updated successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  data: { $ref: '#/components/schemas/Collection' },
                },
              },
            },
          },
        },
        '400': { $ref: '#/components/responses/BadRequest400' },
        '401': { $ref: '#/components/responses/Unauthorized401' },
        '403': { $ref: '#/components/responses/Forbidden403' },
        '404': { $ref: '#/components/responses/NotFound404' },
        '409': { $ref: '#/components/responses/Conflict409' },
        '422': { $ref: '#/components/responses/ValidationError422' },
      },
    },
    delete: {
      tags: ['Gallery Collections'],
      summary: 'Soft delete a collection',
      security: [{ BearerAuth: [] }, { CookieAuth: [] }],
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'string', pattern: '^[0-9a-fA-F]{24}$' },
          description: 'Collection ID',
        },
      ],
      responses: {
        '200': {
          description: 'Collection soft deleted successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  data: { nullable: true, example: null },
                },
              },
            },
          },
        },
        '400': { $ref: '#/components/responses/BadRequest400' },
        '401': { $ref: '#/components/responses/Unauthorized401' },
        '403': { $ref: '#/components/responses/Forbidden403' },
        '404': { $ref: '#/components/responses/NotFound404' },
      },
    },
  },
};
