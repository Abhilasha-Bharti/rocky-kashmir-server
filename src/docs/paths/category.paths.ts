import { OpenAPIV3_1 } from 'openapi-types';

export const categoryPaths: OpenAPIV3_1.PathsObject = {
  '/api/v1/gallery/categories': {
    get: {
      tags: ['Gallery Categories'],
      summary: 'Get all categories',
      description: 'Retrieve a list of gallery categories with optional filtering and pagination.',
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'string' }, description: 'Page number' },
        { name: 'limit', in: 'query', schema: { type: 'string' }, description: 'Items per page' },
        { name: 'isActive', in: 'query', schema: { type: 'string', enum: ['true', 'false'] } },
        { name: 'isFeatured', in: 'query', schema: { type: 'string', enum: ['true', 'false'] } },
        { name: 'search', in: 'query', schema: { type: 'string' }, description: 'Search by name or description' },
      ],
      responses: {
        '200': {
          description: 'List of categories',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  data: {
                    type: 'array',
                    items: { $ref: '#/components/schemas/Category' },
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
      tags: ['Gallery Categories'],
      summary: 'Create a category',
      description: 'Creates a new gallery category. Generates a unique slug automatically.',
      security: [{ BearerAuth: [] }, { CookieAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/CreateCategoryRequest' },
          },
        },
      },
      responses: {
        '201': {
          description: 'Category created successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  data: { $ref: '#/components/schemas/Category' },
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
  '/api/v1/gallery/categories/{id}': {
    get: {
      tags: ['Gallery Categories'],
      summary: 'Get category by ID',
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'string', pattern: '^[0-9a-fA-F]{24}$' },
          description: 'Category ID',
        },
      ],
      responses: {
        '200': {
          description: 'Category retrieved successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  data: { $ref: '#/components/schemas/Category' },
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
      tags: ['Gallery Categories'],
      summary: 'Update a category',
      security: [{ BearerAuth: [] }, { CookieAuth: [] }],
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'string', pattern: '^[0-9a-fA-F]{24}$' },
          description: 'Category ID',
        },
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/UpdateCategoryRequest' },
          },
        },
      },
      responses: {
        '200': {
          description: 'Category updated successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  data: { $ref: '#/components/schemas/Category' },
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
      tags: ['Gallery Categories'],
      summary: 'Soft delete a category',
      security: [{ BearerAuth: [] }, { CookieAuth: [] }],
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'string', pattern: '^[0-9a-fA-F]{24}$' },
          description: 'Category ID',
        },
      ],
      responses: {
        '200': {
          description: 'Category soft deleted successfully',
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
