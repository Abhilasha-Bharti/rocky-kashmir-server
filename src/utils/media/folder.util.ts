/**
 * A whitelist of allowed base folders to prevent arbitrary folder creation
 * in the Cloudinary bucket.
 */
export const ALLOWED_MEDIA_MODULES = [
  'gallery',
  'blogs',
  'packages',
  'users',
  'system',
  'testimonials',
] as const;

export type AllowedMediaModule = typeof ALLOWED_MEDIA_MODULES[number];

/**
 * Generates the definitive Cloudinary folder path based on the requested module.
 * 
 * Example: 'rocky-kashmir/gallery/2026/07'
 */
export const generateCloudinaryFolder = (moduleName: string): string => {
  const baseProjectFolder = 'rocky-kashmir';
  
  // Validate against whitelist
  const safeModule = ALLOWED_MEDIA_MODULES.includes(moduleName as AllowedMediaModule) 
    ? moduleName 
    : 'misc'; // fallback if somehow validation missed, though validation layer should catch it

  const now = new Date();
  const year = now.getFullYear();
  // Pad month to always be 2 digits (e.g., '07')
  const month = (now.getMonth() + 1).toString().padStart(2, '0');

  return `${baseProjectFolder}/${safeModule}/${year}/${month}`;
};
