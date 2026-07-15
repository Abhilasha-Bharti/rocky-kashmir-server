import crypto from 'crypto';

export const generateSlug = (text: string): string => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')        // Replace spaces with -
    .replace(/[^\w-]+/g, '')     // Remove all non-word chars
    .replace(/--+/g, '-');       // Replace multiple - with single -
};

export const generateUniqueSlug = (text: string): string => {
  const slug = generateSlug(text);
  const uniqueId = crypto.randomUUID().split('-')[0];
  return `${slug}-${uniqueId}`;
};
