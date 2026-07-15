import { OpenAPIV3_1 } from 'openapi-types';

export const packagePaths: Record<string, OpenAPIV3_1.PathItemObject> = {
  '/api/v1/packages': {
    get: {
      tags: ['Packages'],
      summary: 'Get all packages',
      description: 'Retrieve a paginated list of packages.',
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'number', default: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'number', default: 10 } },
        { name: 'status', in: 'query', schema: { type: 'string' } },
      ],
      responses: {
        '200': {
          description: 'Successfully retrieved packages',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/PackageListResponse' },
            },
          },
        },
      },
    },
    post: {
      tags: ['Packages'],
      summary: 'Create a package',
      description: 'Create a new package (Admin/Operations/Marketing only).',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/CreatePackageRequest' },
          },
        },
      },
      responses: {
        '201': {
          description: 'Package created successfully',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/PackageResponse' },
            },
          },
        },
        '400': { $ref: '#/components/responses/BadRequest' },
        '401': { $ref: '#/components/responses/Unauthorized' },
        '403': { $ref: '#/components/responses/Forbidden' },
      },
    },
  },
  '/api/v1/packages/search': {
    get: {
      tags: ['Packages'],
      summary: 'Search packages',
      description: 'Search active packages by keyword (name, location, tags, etc).',
      parameters: [
        { name: 'search', in: 'query', schema: { type: 'string' }, required: true },
        { name: 'page', in: 'query', schema: { type: 'number', default: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'number', default: 10 } },
      ],
      responses: {
        '200': {
          description: 'Successfully searched packages',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/PackageListResponse' },
            },
          },
        },
      },
    }
  },
  '/api/v1/packages/featured': {
    get: {
      tags: ['Packages'],
      summary: 'Get featured packages',
      parameters: [
        { name: 'limit', in: 'query', schema: { type: 'number', default: 6 } },
      ],
      responses: {
        '200': {
          description: 'Successfully retrieved featured packages',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/PackageListResponse' },
            },
          },
        },
      },
    }
  },
  '/api/v1/packages/popular': {
    get: {
      tags: ['Packages'],
      summary: 'Get popular packages',
      parameters: [
        { name: 'limit', in: 'query', schema: { type: 'number', default: 6 } },
      ],
      responses: {
        '200': {
          description: 'Successfully retrieved popular packages',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/PackageListResponse' },
            },
          },
        },
      },
    }
  },
  '/api/v1/packages/{id}': {
    get: {
      tags: ['Packages'],
      summary: 'Get package by ID',
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
      ],
      responses: {
        '200': {
          description: 'Package retrieved successfully',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/PackageResponse' },
            },
          },
        },
        '404': { $ref: '#/components/responses/NotFound' },
      },
    },
    patch: {
      tags: ['Packages'],
      summary: 'Update package',
      description: 'Update a package by ID (Admin/Operations/Marketing only).',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/UpdatePackageRequest' },
          },
        },
      },
      responses: {
        '200': {
          description: 'Package updated successfully',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/PackageResponse' },
            },
          },
        },
        '400': { $ref: '#/components/responses/BadRequest' },
        '401': { $ref: '#/components/responses/Unauthorized' },
        '403': { $ref: '#/components/responses/Forbidden' },
        '404': { $ref: '#/components/responses/NotFound' },
      },
    },
    delete: {
      tags: ['Packages'],
      summary: 'Delete package',
      description: 'Soft delete a package by ID (Admin/Operations/Marketing only).',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
      ],
      responses: {
        '200': {
          description: 'Package deleted successfully',
        },
        '401': { $ref: '#/components/responses/Unauthorized' },
        '403': { $ref: '#/components/responses/Forbidden' },
        '404': { $ref: '#/components/responses/NotFound' },
      },
    },
  },
};
