import { z } from 'zod';
import { REVIEW_CONSTANTS } from './review.constants';
import { Types } from 'mongoose';

const objectIdSchema = z.string().refine((val) => Types.ObjectId.isValid(val), {
  message: 'Invalid ObjectId format',
});

const timelineActionEnum = z.enum(Object.values(REVIEW_CONSTANTS.TIMELINE_ACTION) as [string, ...string[]]);
const statusEnum = z.enum(Object.values(REVIEW_CONSTANTS.STATUS) as [string, ...string[]]);
const sourceEnum = z.enum(Object.values(REVIEW_CONSTANTS.SOURCE) as [string, ...string[]]);
const typeEnum = z.enum(Object.values(REVIEW_CONSTANTS.TYPE) as [string, ...string[]]);

export const CreateReviewSchema = z.object({
  customerName: z.string().min(2).max(100),
  customerEmail: z.string().email(),
  customerPhone: z.string().optional(),
  customerImage: z.string().url().optional(),
  
  rating: z.number().min(REVIEW_CONSTANTS.VALIDATION.RATING.MIN).max(REVIEW_CONSTANTS.VALIDATION.RATING.MAX),
  title: z.string().max(REVIEW_CONSTANTS.VALIDATION.TITLE.MAX_LENGTH).optional(),
  message: z.string().max(REVIEW_CONSTANTS.VALIDATION.MESSAGE.MAX_LENGTH).min(5),
  
  reviewType: typeEnum.optional(),
  source: sourceEnum.optional(),
  
  bookingId: objectIdSchema.optional(),
  packageId: objectIdSchema.optional(),
  galleryId: objectIdSchema.optional(),
  
  tags: z.array(z.string()).max(10).optional(),
  images: z.array(z.string().url()).max(5).optional(),
});

export const UpdateReviewSchema = z.object({
  customerName: z.string().min(2).max(100).optional(),
  customerPhone: z.string().optional(),
  customerImage: z.string().url().optional(),
  
  rating: z.number().min(REVIEW_CONSTANTS.VALIDATION.RATING.MIN).max(REVIEW_CONSTANTS.VALIDATION.RATING.MAX).optional(),
  title: z.string().max(REVIEW_CONSTANTS.VALIDATION.TITLE.MAX_LENGTH).optional(),
  message: z.string().max(REVIEW_CONSTANTS.VALIDATION.MESSAGE.MAX_LENGTH).min(5).optional(),
  
  reviewType: typeEnum.optional(),
  source: sourceEnum.optional(),
  
  tags: z.array(z.string()).max(10).optional(),
  images: z.array(z.string().url()).max(5).optional(),
}).refine((data) => Object.keys(data).length > 0, {
  message: 'At least one field must be provided for update',
});

export const AdminReplySchema = z.object({
  reply: z.string().max(REVIEW_CONSTANTS.VALIDATION.ADMIN_REPLY.MAX_LENGTH).min(2),
});

export const MarkSpamSchema = z.object({
  reason: z.string().min(2).max(500),
  score: z.number().min(0).max(100),
});

export const GetReviewsQuerySchema = z.object({
  page: z.string().regex(/^\d+$/).transform(Number).optional(),
  limit: z.string().regex(/^\d+$/).transform(Number).optional(),
  sortBy: z.enum(['createdAt', 'rating', 'reviewDate', 'likes', 'spamScore']).optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
  
  status: statusEnum.optional(),
  source: sourceEnum.optional(),
  reviewType: typeEnum.optional(),
  
  rating: z.string().regex(/^\d+$/).transform(Number).optional(),
  minRating: z.string().regex(/^\d+$/).transform(Number).optional(),
  maxRating: z.string().regex(/^\d+$/).transform(Number).optional(),
  
  featured: z.string().transform((val) => val === 'true').optional(),
  verified: z.string().transform((val) => val === 'true').optional(),
  isSpam: z.string().transform((val) => val === 'true').optional(),
  
  packageId: objectIdSchema.optional(),
  bookingId: objectIdSchema.optional(),
  galleryId: objectIdSchema.optional(),
  
  search: z.string().optional(),
});

export const ReviewIdParamSchema = z.object({
  id: objectIdSchema,
});

export type CreateReviewDTO = z.infer<typeof CreateReviewSchema>;
export type UpdateReviewDTO = z.infer<typeof UpdateReviewSchema>;
export type AdminReplyDTO = z.infer<typeof AdminReplySchema>;
export type MarkSpamDTO = z.infer<typeof MarkSpamSchema>;
