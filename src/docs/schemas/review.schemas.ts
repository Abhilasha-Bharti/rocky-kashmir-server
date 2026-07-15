import { OpenAPIV3_1 } from 'openapi-types';

export const reviewSchemas: Record<string, OpenAPIV3_1.SchemaObject> = {
  Review: {
    type: 'object',
    properties: {
      id: { type: 'string', description: 'Review ID (ObjectId)' },
      reviewNumber: { type: 'string', description: 'Unique Review Number (e.g., RK-REV-000001)' },
      slug: { type: 'string', description: 'SEO friendly slug' },
      customerName: { type: 'string' },
      customerEmail: { type: 'string' },
      customerPhone: { type: 'string' },
      customerImage: { type: 'string' },
      rating: { type: 'number', minimum: 1, maximum: 5 },
      title: { type: 'string' },
      message: { type: 'string' },
      reviewType: { type: 'string' },
      source: { type: 'string' },
      status: { type: 'string', enum: ['PENDING', 'APPROVED', 'REJECTED', 'HIDDEN'] },
      bookingId: { type: 'string' },
      packageId: { type: 'string' },
      galleryId: { type: 'string' },
      featured: { type: 'boolean' },
      verified: { type: 'boolean' },
      displayOrder: { type: 'number' },
      reviewDate: { type: 'string', format: 'date-time' },
      adminReply: { type: 'string' },
      adminReplyDate: { type: 'string', format: 'date-time' },
      likes: { type: 'number' },
      tags: { type: 'array', items: { type: 'string' } },
      images: { type: 'array', items: { type: 'string' } },
      isSpam: { type: 'boolean' },
      spamScore: { type: 'number' },
      createdAt: { type: 'string', format: 'date-time' },
      updatedAt: { type: 'string', format: 'date-time' }
    }
  },
  CreateReviewRequest: {
    type: 'object',
    required: ['customerName', 'customerEmail', 'rating', 'message'],
    properties: {
      customerName: { type: 'string' },
      customerEmail: { type: 'string' },
      customerPhone: { type: 'string' },
      customerImage: { type: 'string' },
      rating: { type: 'number', minimum: 1, maximum: 5 },
      title: { type: 'string' },
      message: { type: 'string' },
      reviewType: { type: 'string' },
      source: { type: 'string' },
      bookingId: { type: 'string' },
      packageId: { type: 'string' },
      galleryId: { type: 'string' },
      tags: { type: 'array', items: { type: 'string' } },
      images: { type: 'array', items: { type: 'string' } }
    }
  },
  UpdateReviewRequest: {
    type: 'object',
    properties: {
      customerName: { type: 'string' },
      customerPhone: { type: 'string' },
      customerImage: { type: 'string' },
      rating: { type: 'number', minimum: 1, maximum: 5 },
      title: { type: 'string' },
      message: { type: 'string' },
      reviewType: { type: 'string' },
      source: { type: 'string' },
      tags: { type: 'array', items: { type: 'string' } },
      images: { type: 'array', items: { type: 'string' } }
    }
  },
  AdminReplyRequest: {
    type: 'object',
    required: ['reply'],
    properties: {
      reply: { type: 'string' }
    }
  },
  MarkSpamRequest: {
    type: 'object',
    properties: {
      reason: { type: 'string' },
      score: { type: 'number' }
    }
  },
  ReviewStatisticsResponse: {
    type: 'object',
    properties: {
      overview: {
        type: 'object',
        properties: {
          totalReviews: { type: 'number' },
          approved: { type: 'number' },
          pending: { type: 'number' },
          rejected: { type: 'number' },
          hidden: { type: 'number' },
          spam: { type: 'number' },
          verified: { type: 'number' },
          featured: { type: 'number' },
          averageRating: { type: 'number' }
        }
      },
      ratingDistribution: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            _id: { type: 'number' },
            count: { type: 'number' }
          }
        }
      },
      sourceDistribution: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            count: { type: 'number' }
          }
        }
      },
      typeDistribution: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            count: { type: 'number' }
          }
        }
      }
    }
  }
};
