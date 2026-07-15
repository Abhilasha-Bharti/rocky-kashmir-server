import { z } from 'zod';
import { COLLECTION_CONSTANTS, CollectionVisibility, CollectionStatus } from './collection.constants';

export const createCollectionSchema = z.object({
  category: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid category ID format'),
  name: z.string().min(COLLECTION_CONSTANTS.NAME_MIN_LENGTH).max(COLLECTION_CONSTANTS.NAME_MAX_LENGTH),
  shortDescription: z.string().max(COLLECTION_CONSTANTS.SHORT_DESC_MAX_LENGTH).optional(),
  description: z.string().max(COLLECTION_CONSTANTS.DESC_MAX_LENGTH).optional(),
  coverImage: z.string().url().optional().or(z.literal('')),
  bannerImage: z.string().url().optional().or(z.literal('')),
  location: z.string().optional(),
  shootDate: z.string().datetime().optional(), // Using ISO datetime string
  displayOrder: z.number().int().min(0).optional(),
  tags: z.array(z.string()).optional(),
  visibility: z.nativeEnum(CollectionVisibility).optional(),
  status: z.nativeEnum(CollectionStatus).optional(),
  isFeatured: z.boolean().optional(),
  seoTitle: z.string().max(COLLECTION_CONSTANTS.SEO_TITLE_MAX_LENGTH).optional(),
  seoDescription: z.string().max(COLLECTION_CONSTANTS.SEO_DESC_MAX_LENGTH).optional(),
});

export const updateCollectionSchema = createCollectionSchema.partial();

export const collectionParamsSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid collection ID format'),
});

export const collectionQuerySchema = z.object({
  page: z.string().regex(/^\d+$/).optional(),
  limit: z.string().regex(/^\d+$/).optional(),
  category: z.string().regex(/^[0-9a-fA-F]{24}$/).optional(),
  visibility: z.nativeEnum(CollectionVisibility).optional(),
  status: z.nativeEnum(CollectionStatus).optional(),
  isFeatured: z.enum(['true', 'false']).optional(),
  search: z.string().optional(),
});

export type CreateCollectionInput = z.infer<typeof createCollectionSchema>;
export type UpdateCollectionInput = z.infer<typeof updateCollectionSchema>;
export type CollectionQueryInput = z.infer<typeof collectionQuerySchema>;
export type CollectionParamsInput = z.infer<typeof collectionParamsSchema>;
