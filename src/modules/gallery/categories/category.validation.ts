import { z } from 'zod';
import { CATEGORY_CONSTANTS } from './category.constants';

export const createCategorySchema = z.object({
  name: z.string().min(CATEGORY_CONSTANTS.NAME_MIN_LENGTH).max(CATEGORY_CONSTANTS.NAME_MAX_LENGTH),
  description: z.string().max(CATEGORY_CONSTANTS.DESC_MAX_LENGTH).optional(),
  coverImage: z.string().url().optional().or(z.literal('')),
  icon: z.string().optional(),
  color: z.string().optional(),
  displayOrder: z.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  seoTitle: z.string().max(CATEGORY_CONSTANTS.SEO_TITLE_MAX_LENGTH).optional(),
  seoDescription: z.string().max(CATEGORY_CONSTANTS.SEO_DESC_MAX_LENGTH).optional(),
});

export const updateCategorySchema = createCategorySchema.partial();

export const categoryParamsSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid category ID format'),
});

export const categoryQuerySchema = z.object({
  page: z.string().regex(/^\d+$/).optional(),
  limit: z.string().regex(/^\d+$/).optional(),
  isActive: z.enum(['true', 'false']).optional(),
  isFeatured: z.enum(['true', 'false']).optional(),
  search: z.string().optional(),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
export type CategoryQueryInput = z.infer<typeof categoryQuerySchema>;
export type CategoryParamsInput = z.infer<typeof categoryParamsSchema>;
