import { OpenAPIV3_1 } from 'openapi-types';

export const authPaths: OpenAPIV3_1.PathsObject = {
  '/api/v1/auth/register': {
    post: {
      tags: ['Authentication'],
      summary: 'Register a new user',
      description: 'Creates a new user account with photographer or standard user role depending on context.',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/RegisterRequest' },
          },
        },
      },
      responses: {
        '201': {
          description: 'User registered successfully',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/AuthenticationResponse' },
            },
          },
        },
        '400': { $ref: '#/components/responses/BadRequest400' },
        '409': { $ref: '#/components/responses/Conflict409' },
        '422': { $ref: '#/components/responses/ValidationError422' },
        '429': { $ref: '#/components/responses/TooManyRequests429' },
      },
    },
  },
  '/api/v1/auth/login': {
    post: {
      tags: ['Authentication'],
      summary: 'Login user',
      description: 'Authenticates a user using email and password, returning a JWT access token and setting HTTP-only cookies.',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/LoginRequest' },
          },
        },
      },
      responses: {
        '200': {
          description: 'Login successful',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/AuthenticationResponse' },
            },
          },
        },
        '400': { $ref: '#/components/responses/BadRequest400' },
        '401': { $ref: '#/components/responses/Unauthorized401' },
        '422': { $ref: '#/components/responses/ValidationError422' },
        '429': { $ref: '#/components/responses/TooManyRequests429' },
      },
    },
  },
  '/api/v1/auth/logout': {
    post: {
      tags: ['Authentication'],
      summary: 'Logout user',
      description: 'Logs out the user by invalidating the current session and clearing HTTP-only authentication cookies.',
      security: [{ BearerAuth: [] }, { CookieAuth: [] }],
      responses: {
        '200': {
          description: 'Logout successful',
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
        '401': { $ref: '#/components/responses/Unauthorized401' },
      },
    },
  },
  '/api/v1/auth/me': {
    get: {
      tags: ['Authentication'],
      summary: 'Get current user',
      description: 'Retrieves the profile of the currently authenticated user based on their active JWT.',
      security: [{ BearerAuth: [] }, { CookieAuth: [] }],
      responses: {
        '200': {
          description: 'Current user retrieved successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  data: {
                    type: 'object',
                    properties: {
                      user: { $ref: '#/components/schemas/User' },
                    },
                  },
                },
              },
            },
          },
        },
        '401': { $ref: '#/components/responses/Unauthorized401' },
      },
    },
  },
  '/api/v1/auth/forgot-password': {
    post: {
      tags: ['Authentication'],
      summary: 'Request password reset',
      description: 'Sends a password reset link to the provided email address if the account exists.',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ForgotPasswordRequest' },
          },
        },
      },
      responses: {
        '200': { $ref: '#/components/responses/Success200' },
        '400': { $ref: '#/components/responses/BadRequest400' },
        '422': { $ref: '#/components/responses/ValidationError422' },
        '429': { $ref: '#/components/responses/TooManyRequests429' },
      },
    },
  },
  '/api/v1/auth/reset-password': {
    post: {
      tags: ['Authentication'],
      summary: 'Reset password',
      description: 'Resets the user password using a valid reset token.',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ResetPasswordRequest' },
          },
        },
      },
      responses: {
        '200': { $ref: '#/components/responses/Success200' },
        '400': { $ref: '#/components/responses/BadRequest400' },
        '422': { $ref: '#/components/responses/ValidationError422' },
        '429': { $ref: '#/components/responses/TooManyRequests429' },
      },
    },
  },
};
