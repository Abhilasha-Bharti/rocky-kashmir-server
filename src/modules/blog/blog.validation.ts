import { z } from 'zod';
import { BLOG_CONSTANTS } from './blog.constants';
import { Types } from 'mongoose';

const objectIdSchema = z.string().refine((val) => Types.ObjectId.isValid(val), {
  message: 'Invalid ObjectId format',
});

const SEOSchema = z.object({
  metaTitle: z.string().max(BLOG_CONSTANTS.VALIDATION.SEO.META_TITLE.MAX_LENGTH).optional(),
  metaDescription: z.string().max(BLOG_CONSTANTS.VALIDATION.SEO.META_DESCRIPTION.MAX_LENGTH).optional(),
  keywords: z.array(z.string()).optional(),
  canonicalUrl: z.string().url('Must be a valid URL').optional(),
  ogTitle: z.string().optional(),
  ogDescription: z.string().optional(),
  ogImage: z.string().url('Must be a valid URL').optional(),
  robots: z.string().optional(),
});

export const CreateBlogSchema = z.object({
  title: z.string().min(BLOG_CONSTANTS.VALIDATION.TITLE.MIN_LENGTH).max(BLOG_CONSTANTS.VALIDATION.TITLE.MAX_LENGTH),
  slug: z.string().optional(), // Can be auto-generated
  excerpt: z.string().max(BLOG_CONSTANTS.VALIDATION.EXCERPT.MAX_LENGTH).optional(),
  content: z.string().min(BLOG_CONSTANTS.VALIDATION.CONTENT.MIN_LENGTH),
  
  featuredImage: z.string().url('Must be a valid URL').optional(),
  galleryImages: z.array(objectIdSchema).optional(),
  
  category: z.nativeEnum(BLOG_CONSTANTS.CATEGORY).optional(),
  tags: z.array(z.string()).max(BLOG_CONSTANTS.VALIDATION.TAGS.MAX_COUNT).optional(),
  
  seo: SEOSchema.optional(),
  
  relatedPosts: z.array(objectIdSchema).optional(),
});

export const UpdateBlogSchema = z.object({
  title: z.string().min(BLOG_CONSTANTS.VALIDATION.TITLE.MIN_LENGTH).max(BLOG_CONSTANTS.VALIDATION.TITLE.MAX_LENGTH).optional(),
  slug: z.string().optional(),
  excerpt: z.string().max(BLOG_CONSTANTS.VALIDATION.EXCERPT.MAX_LENGTH).optional(),
  content: z.string().min(BLOG_CONSTANTS.VALIDATION.CONTENT.MIN_LENGTH).optional(),
  
  featuredImage: z.string().url('Must be a valid URL').optional(),
  galleryImages: z.array(objectIdSchema).optional(),
  
  category: z.nativeEnum(BLOG_CONSTANTS.CATEGORY).optional(),
  tags: z.array(z.string()).max(BLOG_CONSTANTS.VALIDATION.TAGS.MAX_COUNT).optional(),
  
  seo: SEOSchema.optional(),
  
  relatedPosts: z.array(objectIdSchema).optional(),
});

export const BlogIdParamsSchema = z.object({
  id: objectIdSchema,
});

export const BlogSlugParamsSchema = z.object({
  slug: z.string().min(1),
});

export const BlogListQuerySchema = z.object({
  page: z.string().regex(/^\d+$/).transform(Number).optional(),
  limit: z.string().regex(/^\d+$/).transform(Number).optional(),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
  category: z.nativeEnum(BLOG_CONSTANTS.CATEGORY).optional(),
  tag: z.string().optional(),
  q: z.string().optional(), // For search
}).catchall(z.any()); // Allow arbitrary query fields for flexible filtering

export const FeatureBlogSchema = z.object({
  featured: z.boolean(),
});
