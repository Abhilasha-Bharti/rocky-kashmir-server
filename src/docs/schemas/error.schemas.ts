import { OpenAPIV3_1 } from 'openapi-types';

export const errorSchemas: Record<string, OpenAPIV3_1.SchemaObject> = {
  ErrorResponse: {
    type: 'object',
    properties: {
      success: { type: 'boolean', example: false },
      message: { type: 'string', example: 'An error occurred' },
      code: { type: 'string', example: 'INTERNAL_SERVER_ERROR' },
    },
    required: ['success', 'message', 'code'],
  },
  ValidationError: {
    type: 'object',
    properties: {
      success: { type: 'boolean', example: false },
      message: { type: 'string', example: 'Validation failed' },
      code: { type: 'string', example: 'VALIDATION_ERROR' },
      errors: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            field: { type: 'string', example: 'email' },
            message: { type: 'string', example: 'Invalid email address' },
          },
        },
      },
    },
    required: ['success', 'message', 'code', 'errors'],
  },
};
