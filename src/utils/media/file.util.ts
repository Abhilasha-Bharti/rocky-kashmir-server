import path from 'path';

/**
 * Sanitizes a filename to ensure it is safe for URLs and filesystems.
 */
export const sanitizeFileName = (originalName: string): string => {
  const parsed = path.parse(originalName);
  // Replace spaces and invalid characters with hyphens
  const safeName = parsed.name
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '-')
    .replace(/-+/g, '-') // Replace multiple hyphens with single
    .replace(/^-|-$/g, ''); // Trim hyphens

  return safeName || 'unknown-file';
};

/**
 * Extracts extension from filename safely.
 */
export const getFileExtension = (filename: string): string => {
  return path.extname(filename).toLowerCase().replace('.', '');
};
