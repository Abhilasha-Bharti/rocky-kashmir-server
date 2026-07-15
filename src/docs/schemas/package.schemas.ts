import { OpenAPIV3_1 } from 'openapi-types';
import { PACKAGE_CONSTANTS } from '../../modules/packages/package.constants';

export const packageSchemas: Record<string, OpenAPIV3_1.SchemaObject> = {
  Package: {
    type: 'object',
    properties: {
      id: { type: 'string' },
      packageCode: { type: 'string' },
      name: { type: 'string' },
      slug: { type: 'string' },
      shortDescription: { type: 'string' },
      description: { type: 'string' },
      basePrice: { type: 'number' },
      discountPrice: { type: 'number' },
      currency: { type: 'string' },
      priceType: { type: 'string', enum: Object.values(PACKAGE_CONSTANTS.PRICE_TYPE) },
      duration: { type: 'number' },
      days: { type: 'number' },
      nights: { type: 'number' },
      minGuests: { type: 'number' },
      maxGuests: { type: 'number' },
      coverImage: { type: 'string' },
      bannerImage: { type: 'string' },
      gallery: { type: 'array', items: { type: 'string' } },
      location: { type: 'string' },
      pickupPoint: { type: 'string' },
      dropPoint: { type: 'string' },
      inclusions: { type: 'array', items: { type: 'string' } },
      exclusions: { type: 'array', items: { type: 'string' } },
      highlights: { type: 'array', items: { type: 'string' } },
      tags: { type: 'array', items: { type: 'string' } },
      itinerary: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            day: { type: 'number' },
            title: { type: 'string' },
            description: { type: 'string' },
            meals: { type: 'array', items: { type: 'string' } },
            accommodation: { type: 'string' },
            activities: { type: 'array', items: { type: 'string' } },
            transfers: { type: 'array', items: { type: 'string' } },
          }
        }
      },
      seoTitle: { type: 'string' },
      seoDescription: { type: 'string' },
      status: { type: 'string', enum: Object.values(PACKAGE_CONSTANTS.STATUS) },
      difficulty: { type: 'string', enum: Object.values(PACKAGE_CONSTANTS.DIFFICULTY) },
      availability: { type: 'string', enum: Object.values(PACKAGE_CONSTANTS.AVAILABILITY) },
      season: { type: 'string', enum: Object.values(PACKAGE_CONSTANTS.SEASON) },
      featured: { type: 'boolean' },
      popular: { type: 'boolean' },
      bookingOpen: { type: 'boolean' },
      seatsAvailable: { type: 'number' },
      createdAt: { type: 'string', format: 'date-time' },
      updatedAt: { type: 'string', format: 'date-time' },
    },
  },
  CreatePackageRequest: {
    type: 'object',
    required: [
      'name', 'shortDescription', 'description', 'basePrice', 'duration', 'days', 'nights',
      'minGuests', 'maxGuests', 'location', 'pickupPoint', 'dropPoint', 'difficulty', 'season'
    ],
    properties: {
      name: { type: 'string' },
      shortDescription: { type: 'string' },
      description: { type: 'string' },
      basePrice: { type: 'number' },
      discountPrice: { type: 'number' },
      currency: { type: 'string' },
      priceType: { type: 'string', enum: Object.values(PACKAGE_CONSTANTS.PRICE_TYPE) },
      duration: { type: 'number' },
      days: { type: 'number' },
      nights: { type: 'number' },
      minGuests: { type: 'number' },
      maxGuests: { type: 'number' },
      coverImage: { type: 'string' },
      bannerImage: { type: 'string' },
      gallery: { type: 'array', items: { type: 'string' } },
      location: { type: 'string' },
      pickupPoint: { type: 'string' },
      dropPoint: { type: 'string' },
      inclusions: { type: 'array', items: { type: 'string' } },
      exclusions: { type: 'array', items: { type: 'string' } },
      highlights: { type: 'array', items: { type: 'string' } },
      tags: { type: 'array', items: { type: 'string' } },
      itinerary: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            day: { type: 'number' },
            title: { type: 'string' },
            description: { type: 'string' },
            meals: { type: 'array', items: { type: 'string' } },
            accommodation: { type: 'string' },
            activities: { type: 'array', items: { type: 'string' } },
            transfers: { type: 'array', items: { type: 'string' } },
          }
        }
      },
      status: { type: 'string', enum: Object.values(PACKAGE_CONSTANTS.STATUS) },
      difficulty: { type: 'string', enum: Object.values(PACKAGE_CONSTANTS.DIFFICULTY) },
      availability: { type: 'string', enum: Object.values(PACKAGE_CONSTANTS.AVAILABILITY) },
      season: { type: 'string', enum: Object.values(PACKAGE_CONSTANTS.SEASON) },
      featured: { type: 'boolean' },
      popular: { type: 'boolean' },
      bookingOpen: { type: 'boolean' },
      seatsAvailable: { type: 'number' },
    },
  },
  UpdatePackageRequest: {
    type: 'object',
    properties: {
      name: { type: 'string' },
      basePrice: { type: 'number' },
      // Same properties as Create, all optional
      status: { type: 'string' }
    }
  },
  PackageResponse: {
    type: 'object',
    properties: {
      status: { type: 'string', example: 'success' },
      message: { type: 'string' },
      data: { $ref: '#/components/schemas/Package' },
    },
  },
  PackageListResponse: {
    type: 'object',
    properties: {
      status: { type: 'string', example: 'success' },
      message: { type: 'string' },
      data: {
        type: 'array',
        items: { $ref: '#/components/schemas/Package' },
      },
      meta: {
        type: 'object',
        properties: {
          total: { type: 'number' },
          page: { type: 'number' },
          limit: { type: 'number' },
        }
      }
    },
  }
};
