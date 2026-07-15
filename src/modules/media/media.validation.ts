import { z } from 'zod';
import { MEDIA_CONSTANTS } from './media.constants';

/**
 * Validates the metadata for a Media Update operation (PATCH)
 */
export const updateMediaSchema = z.object({
  body: z.object({
    alt: z.string().trim().max(200).optional(),
    caption: z.string().trim().max(500).optional(),
    tags: z.array(z.string().trim().max(50)).max(20).optional(),
  }),
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid Media ID'),
  }),
});

/**
 * Validates the metadata parameters passed alongside the file upload
 */
export const uploadMediaMetadataSchema = z.object({
  body: z.object({
    module: z.enum(['gallery', 'blogs', 'packages', 'users', 'system', 'testimonials'], {
      message: 'Invalid module name provided'
    }),
    alt: z.string().trim().max(200).optional(),
    caption: z.string().trim().max(500).optional(),
    tags: z.string()
      .transform(val => {
        try {
          return JSON.parse(val);
        } catch {
          // If not valid JSON, treat as comma separated or single string
          return val.split(',').map(t => t.trim()).filter(Boolean);
        }
      })
      .pipe(z.array(z.string()).max(20))
      .optional(),
  })
});
