import { OpenAPIV3_1 } from 'openapi-types';

export const securitySchemes: Record<string, OpenAPIV3_1.SecuritySchemeObject> = {
  BearerAuth: {
    type: 'http',
    scheme: 'bearer',
    bearerFormat: 'JWT',
    description: 'Enter your JWT access token as Bearer',
  },
  CookieAuth: {
    type: 'apiKey',
    in: 'cookie',
    name: 'accessToken',
    description: 'HTTP-Only cookie containing the JWT access token',
  },
  RefreshCookieAuth: {
    type: 'apiKey',
    in: 'cookie',
    name: 'refreshToken',
    description: 'HTTP-Only cookie containing the JWT refresh token',
  }
};
