export const MEDIA_CONSTANTS = {
  // Allowed Module Contexts for folders
  MODULES: ['gallery', 'blogs', 'packages', 'users', 'system', 'testimonials'] as const,
  
  // Validation constraints
  FILE: {
    MAX_SIZE_MB: 10, // 10MB general limit
    MAX_SIZE_BYTES: 10 * 1024 * 1024,
  },
  
  // Allowed Image Mime Types
  ALLOWED_MIME_TYPES: [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/avif',
    'image/heic',
  ] as const,

  // Allowed Formats matching Mime Types conceptually
  ALLOWED_FORMATS: ['jpeg', 'jpg', 'png', 'webp', 'avif', 'heic'] as const,

} as const;
