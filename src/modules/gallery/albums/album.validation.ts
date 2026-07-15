import { z } from 'zod';
import { ALBUM_CONSTANTS } from './album.constants';

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ObjectId');

const visibilitySchema = z.enum([
  ALBUM_CONSTANTS.VISIBILITY.PUBLIC,
  ALBUM_CONSTANTS.VISIBILITY.PRIVATE,
  ALBUM_CONSTANTS.VISIBILITY.PASSWORD_PROTECTED,
  ALBUM_CONSTANTS.VISIBILITY.INVITE_ONLY,
]);

const statusSchema = z.enum([
  ALBUM_CONSTANTS.STATUS.DRAFT,
  ALBUM_CONSTANTS.STATUS.PUBLISHED,
  ALBUM_CONSTANTS.STATUS.ARCHIVED,
]);

export const createAlbumSchema = {
  body: z.object({
    name: z.string().trim().min(1).max(ALBUM_CONSTANTS.LIMITS.NAME_MAX_LENGTH),
    title: z.string().trim().max(ALBUM_CONSTANTS.LIMITS.NAME_MAX_LENGTH).optional(),
    description: z.string().trim().max(ALBUM_CONSTANTS.LIMITS.DESCRIPTION_MAX_LENGTH).optional(),
    
    coverPhoto: objectIdSchema.optional(),
    collections: z.array(objectIdSchema).optional().default([]),
    photos: z.array(objectIdSchema).optional().default([]),
    
    visibility: visibilitySchema.optional().default(ALBUM_CONSTANTS.VISIBILITY.PRIVATE),
    password: z.string().min(6).max(50).optional(),
    
    status: statusSchema.optional().default(ALBUM_CONSTANTS.STATUS.DRAFT),
    
    featured: z.boolean().optional().default(false),
    allowDownload: z.boolean().optional().default(false),
    allowComments: z.boolean().optional().default(false),
    allowShare: z.boolean().optional().default(true),
    allowFavorites: z.boolean().optional().default(false),
    
    sortOrder: z.number().int().optional().default(0),
    
    seoTitle: z.string().trim().max(100).optional(),
    seoDescription: z.string().trim().max(200).optional(),
  }).refine((data) => {
    if (data.visibility === ALBUM_CONSTANTS.VISIBILITY.PASSWORD_PROTECTED && !data.password) {
      return false;
    }
    return true;
  }, {
    message: "Password is required when visibility is PASSWORD_PROTECTED",
    path: ["password"]
  }),
};

export const updateAlbumSchema = {
  params: z.object({
    id: objectIdSchema,
  }),
  body: z.object({
    name: z.string().trim().min(1).max(ALBUM_CONSTANTS.LIMITS.NAME_MAX_LENGTH).optional(),
    title: z.string().trim().max(ALBUM_CONSTANTS.LIMITS.NAME_MAX_LENGTH).optional(),
    description: z.string().trim().max(ALBUM_CONSTANTS.LIMITS.DESCRIPTION_MAX_LENGTH).optional(),
    
    coverPhoto: objectIdSchema.optional(),
    collections: z.array(objectIdSchema).optional(),
    photos: z.array(objectIdSchema).optional(),
    
    visibility: visibilitySchema.optional(),
    password: z.string().min(6).max(50).optional(),
    
    status: statusSchema.optional(),
    
    featured: z.boolean().optional(),
    allowDownload: z.boolean().optional(),
    allowComments: z.boolean().optional(),
    allowShare: z.boolean().optional(),
    allowFavorites: z.boolean().optional(),
    
    sortOrder: z.number().int().optional(),
    
    seoTitle: z.string().trim().max(100).optional(),
    seoDescription: z.string().trim().max(200).optional(),
  }).refine((data) => {
    if (data.visibility === ALBUM_CONSTANTS.VISIBILITY.PASSWORD_PROTECTED && !data.password) {
      // In an update, they might already have a password set, so we can't strictly enforce it here easily without DB context.
      // But we can check if they are changing visibility to password protected but sending empty password.
      // Usually, we let the service handle this complex logic for updates.
      return true;
    }
    return true;
  }),
};

export const verifyPasswordSchema = {
  params: z.object({
    id: objectIdSchema,
  }),
  body: z.object({
    password: z.string().min(1, 'Password is required'),
  }),
};
