import { z } from 'zod';
import { PHOTO_CONSTANTS } from './photo.constants';

// Shared validations
const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ObjectId');
const statusSchema = z.enum([
  PHOTO_CONSTANTS.STATUS.DRAFT,
  PHOTO_CONSTANTS.STATUS.PUBLISHED,
  PHOTO_CONSTANTS.STATUS.ARCHIVED,
]);
const orientationSchema = z.enum([
  PHOTO_CONSTANTS.ORIENTATION.PORTRAIT,
  PHOTO_CONSTANTS.ORIENTATION.LANDSCAPE,
  PHOTO_CONSTANTS.ORIENTATION.SQUARE,
]);

export const createPhotoSchema = {
  body: z.object({
    collectionId: objectIdSchema,
    media: objectIdSchema,
    name: z.string().trim().min(1).max(PHOTO_CONSTANTS.LIMITS.NAME_MAX_LENGTH),
    title: z.string().trim().max(PHOTO_CONSTANTS.LIMITS.NAME_MAX_LENGTH).optional(),
    description: z.string().trim().max(PHOTO_CONSTANTS.LIMITS.DESCRIPTION_MAX_LENGTH).optional(),
    alt: z.string().trim().max(200).optional(),
    caption: z.string().trim().max(PHOTO_CONSTANTS.LIMITS.CAPTION_MAX_LENGTH).optional(),
    
    displayOrder: z.number().int().min(0).optional().default(0),
    status: statusSchema.optional().default(PHOTO_CONSTANTS.STATUS.DRAFT),
    orientation: orientationSchema.optional().default(PHOTO_CONSTANTS.ORIENTATION.LANDSCAPE),
    tags: z.array(z.string().trim().max(PHOTO_CONSTANTS.LIMITS.TAG_MAX_LENGTH))
      .max(PHOTO_CONSTANTS.LIMITS.TAGS_MAX_COUNT)
      .optional()
      .default([]),
      
    isFeatured: z.boolean().optional().default(false),
    isHero: z.boolean().optional().default(false),
    
    // EXIF properties
    camera: z.string().trim().max(100).optional(),
    lens: z.string().trim().max(100).optional(),
    focalLength: z.string().trim().max(50).optional(),
    iso: z.string().trim().max(50).optional(),
    aperture: z.string().trim().max(50).optional(),
    shutterSpeed: z.string().trim().max(50).optional(),
    takenAt: z.string().datetime().optional(), // ISODate string
    location: z.string().trim().max(200).optional(),
    
    seoTitle: z.string().trim().max(100).optional(),
    seoDescription: z.string().trim().max(200).optional(),
  }),
};

export const updatePhotoSchema = {
  params: z.object({
    id: objectIdSchema,
  }),
  body: z.object({
    name: z.string().trim().min(1).max(PHOTO_CONSTANTS.LIMITS.NAME_MAX_LENGTH).optional(),
    title: z.string().trim().max(PHOTO_CONSTANTS.LIMITS.NAME_MAX_LENGTH).optional(),
    description: z.string().trim().max(PHOTO_CONSTANTS.LIMITS.DESCRIPTION_MAX_LENGTH).optional(),
    alt: z.string().trim().max(200).optional(),
    caption: z.string().trim().max(PHOTO_CONSTANTS.LIMITS.CAPTION_MAX_LENGTH).optional(),
    
    displayOrder: z.number().int().min(0).optional(),
    status: statusSchema.optional(),
    orientation: orientationSchema.optional(),
    tags: z.array(z.string().trim().max(PHOTO_CONSTANTS.LIMITS.TAG_MAX_LENGTH))
      .max(PHOTO_CONSTANTS.LIMITS.TAGS_MAX_COUNT)
      .optional(),
      
    isFeatured: z.boolean().optional(),
    isHero: z.boolean().optional(),
    
    camera: z.string().trim().max(100).optional(),
    lens: z.string().trim().max(100).optional(),
    focalLength: z.string().trim().max(50).optional(),
    iso: z.string().trim().max(50).optional(),
    aperture: z.string().trim().max(50).optional(),
    shutterSpeed: z.string().trim().max(50).optional(),
    takenAt: z.string().datetime().optional(),
    location: z.string().trim().max(200).optional(),
    
    seoTitle: z.string().trim().max(100).optional(),
    seoDescription: z.string().trim().max(200).optional(),
  }),
};
