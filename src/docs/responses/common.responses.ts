import { OpenAPIV3_1 } from 'openapi-types';

export const commonResponses: Record<string, OpenAPIV3_1.ResponseObject> = {
  Success200: {
    description: 'Success',
    content: {
      'application/json': {
        schema: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            data: { type: 'object' },
          },
        },
      },
    },
  },
  Created201: {
    description: 'Resource Created',
    content: {
      'application/json': {
        schema: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            data: { type: 'object' },
          },
        },
      },
    },
  },
  BadRequest400: {
    description: 'Bad Request',
    content: {
      'application/json': {
        schema: { $ref: '#/components/schemas/ErrorResponse' },
        example: {
          success: false,
          message: 'Invalid request data',
          code: 'BAD_REQUEST',
        },
      },
    },
  },
  Unauthorized401: {
    description: 'Unauthorized - Missing or invalid authentication token',
    content: {
      'application/json': {
        schema: { $ref: '#/components/schemas/ErrorResponse' },
        example: {
          success: false,
          message: 'Invalid or expired authentication token',
          code: 'AUTHENTICATION_ERROR',
        },
      },
    },
  },
  Forbidden403: {
    description: 'Forbidden - Insufficient permissions',
    content: {
      'application/json': {
        schema: { $ref: '#/components/schemas/ErrorResponse' },
        example: {
          success: false,
          message: 'Not authorized to access this resource',
          code: 'AUTHORIZATION_ERROR',
        },
      },
    },
  },
  NotFound404: {
    description: 'Not Found',
    content: {
      'application/json': {
        schema: { $ref: '#/components/schemas/ErrorResponse' },
        example: {
          success: false,
          message: 'Resource not found',
          code: 'NOT_FOUND',
        },
      },
    },
  },
  Conflict409: {
    description: 'Conflict - Resource already exists',
    content: {
      'application/json': {
        schema: { $ref: '#/components/schemas/ErrorResponse' },
        example: {
          success: false,
          message: 'User with this email already exists',
          code: 'CONFLICT',
        },
      },
    },
  },
  ValidationError422: {
    description: 'Validation Error - Invalid input data',
    content: {
      'application/json': {
        schema: { $ref: '#/components/schemas/ValidationError' },
      },
    },
  },
  TooManyRequests429: {
    description: 'Too Many Requests - Rate limit exceeded',
    content: {
      'application/json': {
        schema: { $ref: '#/components/schemas/ErrorResponse' },
        example: {
          success: false,
          message: 'Too many requests from this IP',
          code: 'RATE_LIMIT_EXCEEDED',
        },
      },
    },
  },
  ServerError500: {
    description: 'Internal Server Error',
    content: {
      'application/json': {
        schema: { $ref: '#/components/schemas/ErrorResponse' },
        example: {
          success: false,
          message: 'Internal Server Error',
          code: 'INTERNAL_SERVER_ERROR',
        },
      },
    },
  },
};
