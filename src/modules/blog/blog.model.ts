import mongoose, { Schema } from 'mongoose';
import { IBlogDocument, IBlogSEO } from './blog.types';
import { BLOG_CONSTANTS } from './blog.constants';

const BlogSEOSchema = new Schema<IBlogSEO>({
  metaTitle: { type: String, trim: true, maxlength: BLOG_CONSTANTS.VALIDATION.SEO.META_TITLE.MAX_LENGTH },
  metaDescription: { type: String, trim: true, maxlength: BLOG_CONSTANTS.VALIDATION.SEO.META_DESCRIPTION.MAX_LENGTH },
  keywords: [{ type: String, trim: true }],
  canonicalUrl: { type: String, trim: true },
  ogTitle: { type: String, trim: true },
  ogDescription: { type: String, trim: true },
  ogImage: { type: String, trim: true },
  robots: { type: String, trim: true, default: 'index, follow' },
}, { _id: false });

const BlogSchema = new Schema<IBlogDocument>({
  // General
  blogNumber: { type: String, required: true, unique: true, index: true },
  title: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, index: true },
  slugHistory: [{ type: String }],
  excerpt: { type: String, trim: true },
  content: { type: String, required: true },
  
  featuredImage: { type: String },
  galleryImages: [{ type: Schema.Types.ObjectId, ref: 'Media' }],
  
  author: { type: Schema.Types.ObjectId, ref: 'User' },
  category: { 
    type: String, 
    enum: Object.values(BLOG_CONSTANTS.CATEGORY), 
    default: BLOG_CONSTANTS.CATEGORY.OTHER 
  },
  tags: [{ type: String, trim: true }],
  
  // State
  status: { 
    type: String, 
    enum: Object.values(BLOG_CONSTANTS.STATUS), 
    default: BLOG_CONSTANTS.STATUS.DRAFT 
  },
  featured: { type: Boolean, default: false },
  
  // Dates
  readingTime: { type: Number, default: 0 },
  publishedAt: { type: Date },
  archivedAt: { type: Date },
  
  seo: { type: BlogSEOSchema, default: () => ({}) },
  
  // Analytics
  views: { type: Number, default: 0 },
  likes: { type: Number, default: 0 },
  
  // Relations & Search
  relatedPosts: [{ type: Schema.Types.ObjectId, ref: 'Blog' }],
  searchKeywords: [{ type: String }],
  
  // Soft Delete
  isDeleted: { type: Boolean, default: false },
  deletedAt: { type: Date },
  
  // Audit Fields
  createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  deletedBy: { type: Schema.Types.ObjectId, ref: 'User' },
}, {
  timestamps: true,
});

// Indexes
BlogSchema.index({ status: 1 });
BlogSchema.index({ featured: 1 });
BlogSchema.index({ category: 1 });
BlogSchema.index({ publishedAt: -1 });
BlogSchema.index({ views: -1 });
BlogSchema.index({ createdAt: -1 });
BlogSchema.index({ tags: 1 });

// Compound indexes
BlogSchema.index({ category: 1, status: 1 });
BlogSchema.index({ status: 1, isDeleted: 1, publishedAt: -1 });

// Text indexes for Search
BlogSchema.index(
  { title: 'text', excerpt: 'text', content: 'text', tags: 'text', searchKeywords: 'text' },
  { weights: { title: 10, searchKeywords: 8, excerpt: 5, tags: 4, content: 1 } }
);

export const BlogModel = mongoose.model<IBlogDocument>('Blog', BlogSchema);
