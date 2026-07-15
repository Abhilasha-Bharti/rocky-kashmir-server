export const CLOUDINARY_CONSTANTS = {
  // Common transformation formats
  FORMATS: {
    WEBP: 'webp',
    AVIF: 'avif',
    JPEG: 'jpg',
  },
  // Default quality optimizations
  QUALITY: {
    AUTO: 'auto',
    GOOD: 'auto:good',
    BEST: 'auto:best',
    ECO: 'auto:eco',
  },
  // Common aspect ratios
  ASPECT_RATIOS: {
    SQUARE: '1:1',
    LANDSCAPE: '16:9',
    PORTRAIT: '4:5',
    WIDESCREEN: '21:9',
  },
} as const;
