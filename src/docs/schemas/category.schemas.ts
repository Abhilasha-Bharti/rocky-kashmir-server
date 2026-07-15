 
import { OpenAPIV3_1 } from 'openapi-types';

export const categorySchemas: Record<string, unknown> = {
  Category: {
    type: 'object',
    properties: {
      _id: { type: 'string', example: '60d0fe4f5311236168a109cb' },
      name: { type: 'string', example: 'Landscape' },
      slug: { type: 'string', example: 'landscape' },
      description: { type: 'string', example: 'Beautiful landscape photography' },
      coverImage: { type: 'string', format: 'uri', example: 'https://res.cloudinary.com/.../image.jpg' },
      icon: { type: 'string', example: 'mountain-icon' },
      color: { type: 'string', example: '#FF5733' },
      displayOrder: { type: 'number', example: 0 },
      isActive: { type: 'boolean', example: true },
      isFeatured: { type: 'boolean', example: false },
      seoTitle: { type: 'string', example: 'Landscape Photography - Rocky Kashmir' },
      seoDescription: { type: 'string', example: 'Explore our stunning collection of landscape photography.' },
      createdBy: { type: 'string', example: '60d0fe4f5311236168a109ca' },
      updatedBy: { type: 'string', example: '60d0fe4f5311236168a109ca' },
      createdAt: { type: 'string', format: 'date-time' },
      updatedAt: { type: 'string', format: 'date-time' },
    },
  },
  CreateCategoryRequest: {
    type: 'object',
    properties: {
      name: { type: 'string', minLength: 2, maxLength: 100, example: 'Landscape' },
      description: { type: 'string', maxLength: 500, example: 'Beautiful landscape photography' },
      coverImage: { type: 'string', format: 'uri', example: 'https://res.cloudinary.com/.../image.jpg' },
      icon: { type: 'string', example: 'mountain-icon' },
      color: { type: 'string', example: '#FF5733' },
      displayOrder: { type: 'number', example: 0 },
      isActive: { type: 'boolean', example: true },
      isFeatured: { type: 'boolean', example: false },
      seoTitle: { type: 'string', maxLength: 60, example: 'Landscape Photography' },
      seoDescription: { type: 'string', maxLength: 160, example: 'Explore our stunning collection.' },
    },
    required: ['name'],
  },
  UpdateCategoryRequest: {
    type: 'object',
    properties: {
      name: { type: 'string', minLength: 2, maxLength: 100, example: 'Landscape Updated' },
      description: { type: 'string', maxLength: 500 },
      coverImage: { type: 'string', format: 'uri' },
      icon: { type: 'string' },
      color: { type: 'string' },
      displayOrder: { type: 'number' },
      isActive: { type: 'boolean' },
      isFeatured: { type: 'boolean' },
      seoTitle: { type: 'string' },
      seoDescription: { type: 'string' },
    },
  },
};
