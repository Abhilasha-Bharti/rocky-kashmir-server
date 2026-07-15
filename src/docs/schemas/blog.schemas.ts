import { BLOG_CONSTANTS } from '../../modules/blog/blog.constants';

export const blogSchemas = {
  BlogSEO: {
    type: 'object',
    properties: {
      metaTitle: { type: 'string' },
      metaDescription: { type: 'string' },
      keywords: { type: 'array', items: { type: 'string' } },
      canonicalUrl: { type: 'string' },
      ogTitle: { type: 'string' },
      ogDescription: { type: 'string' },
      ogImage: { type: 'string' },
      robots: { type: 'string' }
    }
  },
  Blog: {
    type: 'object',
    properties: {
      id: { type: 'string' },
      blogNumber: { type: 'string' },
      title: { type: 'string' },
      slug: { type: 'string' },
      excerpt: { type: 'string' },
      content: { type: 'string' },
      featuredImage: { type: 'string' },
      galleryImages: {
        type: 'array',
        items: { $ref: '#/components/schemas/Media' }
      },
      author: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          firstName: { type: 'string' },
          lastName: { type: 'string' },
          profilePicture: { type: 'string' }
        }
      },
      category: { type: 'string', enum: Object.values(BLOG_CONSTANTS.CATEGORY) },
      tags: { type: 'array', items: { type: 'string' } },
      status: { type: 'string', enum: Object.values(BLOG_CONSTANTS.STATUS) },
      featured: { type: 'boolean' },
      readingTime: { type: 'number' },
      publishedAt: { type: 'string', format: 'date-time' },
      archivedAt: { type: 'string', format: 'date-time' },
      seo: { $ref: '#/components/schemas/BlogSEO' },
      views: { type: 'number' },
      likes: { type: 'number' },
      relatedPosts: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            title: { type: 'string' },
            slug: { type: 'string' },
            featuredImage: { type: 'string' },
            readingTime: { type: 'number' },
            publishedAt: { type: 'string', format: 'date-time' }
          }
        }
      },
      createdAt: { type: 'string', format: 'date-time' },
      updatedAt: { type: 'string', format: 'date-time' }
    }
  },
  BlogListResponse: {
    type: 'object',
    properties: {
      success: { type: 'boolean' },
      data: {
        type: 'array',
        items: { $ref: '#/components/schemas/Blog' }
      },
      message: { type: 'string' },
      meta: { $ref: '#/components/schemas/PaginationMeta' }
    }
  },
  BlogResponse: {
    type: 'object',
    properties: {
      success: { type: 'boolean' },
      data: { $ref: '#/components/schemas/Blog' },
      message: { type: 'string' }
    }
  },
  BlogStatisticsResponse: {
    type: 'object',
    properties: {
      success: { type: 'boolean' },
      data: {
        type: 'object',
        properties: {
          totalBlogs: { type: 'number' },
          statusBreakdown: {
            type: 'object',
            additionalProperties: { type: 'number' }
          },
          categoryBreakdown: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                _id: { type: 'string' },
                count: { type: 'number' }
              }
            }
          },
          totalViews: { type: 'number' },
          totalLikes: { type: 'number' }
        }
      },
      message: { type: 'string' }
    }
  },
  CreateBlogRequest: {
    type: 'object',
    required: ['title', 'content'],
    properties: {
      title: { type: 'string' },
      slug: { type: 'string' },
      excerpt: { type: 'string' },
      content: { type: 'string' },
      featuredImage: { type: 'string' },
      galleryImages: { type: 'array', items: { type: 'string' } },
      category: { type: 'string', enum: Object.values(BLOG_CONSTANTS.CATEGORY) },
      tags: { type: 'array', items: { type: 'string' } },
      seo: { $ref: '#/components/schemas/BlogSEO' },
      relatedPosts: { type: 'array', items: { type: 'string' } }
    }
  },
  UpdateBlogRequest: {
    type: 'object',
    properties: {
      title: { type: 'string' },
      slug: { type: 'string' },
      excerpt: { type: 'string' },
      content: { type: 'string' },
      featuredImage: { type: 'string' },
      galleryImages: { type: 'array', items: { type: 'string' } },
      category: { type: 'string', enum: Object.values(BLOG_CONSTANTS.CATEGORY) },
      tags: { type: 'array', items: { type: 'string' } },
      seo: { $ref: '#/components/schemas/BlogSEO' },
      relatedPosts: { type: 'array', items: { type: 'string' } }
    }
  },
  FeatureBlogRequest: {
    type: 'object',
    required: ['featured'],
    properties: {
      featured: { type: 'boolean' }
    }
  }
};
