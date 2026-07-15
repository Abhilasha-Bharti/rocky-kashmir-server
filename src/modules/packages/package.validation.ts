import { z } from 'zod';
import { PACKAGE_CONSTANTS } from './package.constants';
import { Types } from 'mongoose';

const objectIdSchema = z.string().refine((val) => Types.ObjectId.isValid(val), {
  message: 'Invalid ObjectId format',
});

const itineraryDaySchema = z.object({
  day: z.number().int().positive('Day must be a positive integer'),
  title: z.string().min(3).max(100),
  description: z.string().min(10).max(2000),
  meals: z.array(z.string()).optional(),
  accommodation: z.string().optional(),
  activities: z.array(z.string()).optional(),
  transfers: z.array(z.string()).optional(),
});

export const packageValidation = {
  createPackage: {
    body: z.object({
      name: z.string().min(3).max(150),
      shortDescription: z.string().min(10).max(300),
      description: z.string().min(50).max(5000),
      
      basePrice: z.number().nonnegative('Base price must be non-negative'),
      discountPrice: z.number().nonnegative('Discount price must be non-negative').optional(),
      currency: z.string().optional(),
      priceType: z.enum(Object.values(PACKAGE_CONSTANTS.PRICE_TYPE) as [string, ...string[]]).optional(),
      
      duration: z.number().int().positive('Duration must be positive'),
      days: z.number().int().positive('Days must be positive'),
      nights: z.number().int().nonnegative('Nights cannot be negative'),
      
      minGuests: z.number().int().positive('Min guests must be positive'),
      maxGuests: z.number().int().positive('Max guests must be positive'),
      
      coverImage: objectIdSchema.optional(),
      bannerImage: objectIdSchema.optional(),
      gallery: z.array(objectIdSchema).optional(),
      
      location: z.string().min(2).max(100),
      pickupPoint: z.string().min(2).max(200),
      dropPoint: z.string().min(2).max(200),
      
      inclusions: z.array(z.string()).default([]),
      exclusions: z.array(z.string()).default([]),
      highlights: z.array(z.string()).default([]),
      tags: z.array(z.string()).default([]),
      
      itinerary: z.array(itineraryDaySchema).default([]),
      
      seoTitle: z.string().max(70).optional(),
      seoDescription: z.string().max(160).optional(),
      
      status: z.enum(Object.values(PACKAGE_CONSTANTS.STATUS) as [string, ...string[]]).optional(),
      difficulty: z.enum(Object.values(PACKAGE_CONSTANTS.DIFFICULTY) as [string, ...string[]]),
      availability: z.enum(Object.values(PACKAGE_CONSTANTS.AVAILABILITY) as [string, ...string[]]).optional(),
      season: z.enum(Object.values(PACKAGE_CONSTANTS.SEASON) as [string, ...string[]]),
      
      featured: z.boolean().optional(),
      popular: z.boolean().optional(),
      bookingOpen: z.boolean().optional(),
      seatsAvailable: z.number().int().nonnegative().optional(),
    }).refine(data => {
      if (data.discountPrice !== undefined && data.discountPrice > data.basePrice) {
        return false;
      }
      return true;
    }, {
      message: 'Discount price cannot exceed base price',
      path: ['discountPrice']
    }).refine(data => {
      return data.minGuests <= data.maxGuests;
    }, {
      message: 'Minimum guests cannot exceed maximum guests',
      path: ['minGuests']
    })
  },

  updatePackage: {
    params: z.object({
      id: objectIdSchema,
    }),
    body: z.object({
      name: z.string().min(3).max(150).optional(),
      shortDescription: z.string().min(10).max(300).optional(),
      description: z.string().min(50).max(5000).optional(),
      
      basePrice: z.number().nonnegative().optional(),
      discountPrice: z.number().nonnegative().optional(),
      currency: z.string().optional(),
      priceType: z.enum(Object.values(PACKAGE_CONSTANTS.PRICE_TYPE) as [string, ...string[]]).optional(),
      
      duration: z.number().int().positive().optional(),
      days: z.number().int().positive().optional(),
      nights: z.number().int().nonnegative().optional(),
      
      minGuests: z.number().int().positive().optional(),
      maxGuests: z.number().int().positive().optional(),
      
      coverImage: objectIdSchema.optional(),
      bannerImage: objectIdSchema.optional(),
      gallery: z.array(objectIdSchema).optional(),
      
      location: z.string().min(2).max(100).optional(),
      pickupPoint: z.string().min(2).max(200).optional(),
      dropPoint: z.string().min(2).max(200).optional(),
      
      inclusions: z.array(z.string()).optional(),
      exclusions: z.array(z.string()).optional(),
      highlights: z.array(z.string()).optional(),
      tags: z.array(z.string()).optional(),
      
      itinerary: z.array(itineraryDaySchema).optional(),
      
      seoTitle: z.string().max(70).optional(),
      seoDescription: z.string().max(160).optional(),
      
      status: z.enum(Object.values(PACKAGE_CONSTANTS.STATUS) as [string, ...string[]]).optional(),
      difficulty: z.enum(Object.values(PACKAGE_CONSTANTS.DIFFICULTY) as [string, ...string[]]).optional(),
      availability: z.enum(Object.values(PACKAGE_CONSTANTS.AVAILABILITY) as [string, ...string[]]).optional(),
      season: z.enum(Object.values(PACKAGE_CONSTANTS.SEASON) as [string, ...string[]]).optional(),
      
      featured: z.boolean().optional(),
      popular: z.boolean().optional(),
      bookingOpen: z.boolean().optional(),
      seatsAvailable: z.number().int().nonnegative().optional(),
    }).refine(data => {
      if (data.basePrice !== undefined && data.discountPrice !== undefined && data.discountPrice > data.basePrice) {
        return false;
      }
      return true;
    }, {
      message: 'Discount price cannot exceed base price',
      path: ['discountPrice']
    }).refine(data => {
      if (data.minGuests !== undefined && data.maxGuests !== undefined && data.minGuests > data.maxGuests) {
        return false;
      }
      return true;
    }, {
      message: 'Minimum guests cannot exceed maximum guests',
      path: ['minGuests']
    })
  },

  getPackageId: {
    params: z.object({
      id: objectIdSchema,
    }),
  },
};
