export const APP_CONSTANTS = {
  API_VERSION: 'v1',
  PAGINATION: {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 10,
    MAX_LIMIT: 100,
  },
  FILE_UPLOAD: {
    MAX_SIZE_MB: 5,
    ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp'],
    ALLOWED_DOC_TYPES: ['application/pdf'],
  },
  AUTH: {
    TOKEN_COOKIE_NAME: 'access_token',
    REFRESH_COOKIE_NAME: 'refresh_token',
  },
  ROLES: {
    GUEST: 'GUEST',
    CLIENT: 'CLIENT',
    SUPER_ADMIN: 'SUPER_ADMIN',
    ADMIN: 'ADMIN',
    MANAGER: 'MANAGER',
    PHOTOGRAPHER: 'PHOTOGRAPHER',
    EMPLOYEE: 'EMPLOYEE',
  },
} as const;

export type RoleType = (typeof APP_CONSTANTS.ROLES)[keyof typeof APP_CONSTANTS.ROLES];
