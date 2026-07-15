import { OpenAPIV3_1 } from 'openapi-types';

export const authSchemas: Record<string, OpenAPIV3_1.SchemaObject> = {
  User: {
    type: 'object',
    properties: {
      id: { type: 'string', example: '60d0fe4f5311236168a109ca' },
      name: { type: 'string', example: 'John Doe' },
      email: { type: 'string', format: 'email', example: 'john.doe@example.com' },
      phone: { type: 'string', example: '+1234567890' },
      role: { type: 'string', enum: ['ADMIN', 'USER', 'PHOTOGRAPHER'], example: 'USER' },
      accountStatus: { type: 'string', enum: ['ACTIVE', 'PENDING_VERIFICATION', 'SUSPENDED', 'BLOCKED'], example: 'ACTIVE' },
      emailVerified: { type: 'boolean', example: true },
      createdAt: { type: 'string', format: 'date-time' },
      updatedAt: { type: 'string', format: 'date-time' },
    },
    required: ['id', 'name', 'email', 'role', 'accountStatus', 'emailVerified'],
  },
  RegisterRequest: {
    type: 'object',
    properties: {
      name: { type: 'string', minLength: 2, maxLength: 50, example: 'John Doe' },
      email: { type: 'string', format: 'email', example: 'john.doe@example.com' },
      password: { type: 'string', minLength: 8, example: 'Password123!' },
      phone: { type: 'string', example: '+1234567890' },
    },
    required: ['name', 'email', 'password'],
  },
  LoginRequest: {
    type: 'object',
    properties: {
      email: { type: 'string', format: 'email', example: 'john.doe@example.com' },
      password: { type: 'string', example: 'Password123!' },
    },
    required: ['email', 'password'],
  },
  ForgotPasswordRequest: {
    type: 'object',
    properties: {
      email: { type: 'string', format: 'email', example: 'john.doe@example.com' },
    },
    required: ['email'],
  },
  ResetPasswordRequest: {
    type: 'object',
    properties: {
      token: { type: 'string', example: 'abc123xyz' },
      newPassword: { type: 'string', minLength: 8, example: 'NewPassword123!' },
    },
    required: ['token', 'newPassword'],
  },
  AuthenticationResponse: {
    type: 'object',
    properties: {
      success: { type: 'boolean', example: true },
      data: {
        type: 'object',
        properties: {
          user: { $ref: '#/components/schemas/User' },
          accessToken: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
        },
      },
    },
    required: ['success', 'data'],
  },
};
