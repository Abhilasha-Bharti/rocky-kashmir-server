 
export const mediaSchemas: Record<string, unknown> = {
  Media: {
    type: 'object',
    properties: {
      id: { type: 'string', example: '60d0fe4f5311236168a109ca' },
      originalName: { type: 'string', example: 'IMG_1234.jpg' },
      fileName: { type: 'string', example: 'abc123xyz.jpg' },
      publicId: { type: 'string', example: 'rocky-kashmir/gallery/2026/07/abc123xyz' },
      secureUrl: { type: 'string', format: 'uri' },
      url: { type: 'string', format: 'uri' },
      folder: { type: 'string', example: 'rocky-kashmir/gallery/2026/07' },
      resourceType: { type: 'string', example: 'image' },
      format: { type: 'string', example: 'jpg' },
      mimeType: { type: 'string', example: 'image/jpeg' },
      width: { type: 'integer', example: 1920 },
      height: { type: 'integer', example: 1080 },
      aspectRatio: { type: 'number', example: 1.7778 },
      size: { type: 'string', example: '1.20 MB' },
      bytes: { type: 'integer', example: 1258291 },
      dominantColor: { type: 'string', example: '#2b2b2b' },
      alt: { type: 'string', example: 'A beautiful sunset in Kashmir' },
      caption: { type: 'string', example: 'Sunset at Dal Lake' },
      tags: { type: 'array', items: { type: 'string' }, example: ['sunset', 'kashmir', 'lake'] },
      uploadedBy: { type: 'string', example: '60d0fe4f5311236168a109ca' },
      createdAt: { type: 'string', format: 'date-time' },
      updatedAt: { type: 'string', format: 'date-time' },
    },
  },
  UploadMediaRequest: {
    type: 'object',
    required: ['file', 'module'],
    properties: {
      file: {
        type: 'string',
        format: 'binary',
        description: 'Image file (jpeg, png, webp, avif, heic. Max 10MB)',
      },
      module: {
        type: 'string',
        enum: ['gallery', 'blogs', 'packages', 'users', 'system', 'testimonials'],
        description: 'Module context for the folder',
      },
      alt: { type: 'string' },
      caption: { type: 'string' },
      tags: { 
        type: 'string', 
        description: 'Comma separated tags or JSON array string' 
      },
    },
  },
  UpdateMediaRequest: {
    type: 'object',
    properties: {
      alt: { type: 'string' },
      caption: { type: 'string' },
      tags: { type: 'array', items: { type: 'string' } },
    },
  },
};
