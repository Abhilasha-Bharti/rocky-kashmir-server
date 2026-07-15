import { Document, Types } from 'mongoose';
import { BLOG_CONSTANTS } from './blog.constants';

export type BlogStatus = typeof BLOG_CONSTANTS.STATUS[keyof typeof BLOG_CONSTANTS.STATUS];
export type BlogCategory = typeof BLOG_CONSTANTS.CATEGORY[keyof typeof BLOG_CONSTANTS.CATEGORY];

export interface IBlogSEO {
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string[];
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  robots?: string;
}

export interface IBlog {
  blogNumber: string;
  title: string;
  slug: string;
  slugHistory: string[];
  excerpt?: string;
  content: string;
  
  featuredImage?: string;
  galleryImages: (Types.ObjectId | string)[];
  
  author?: Types.ObjectId | string;
  category: BlogCategory;
  tags: string[];
  
  status: BlogStatus;
  featured: boolean;
  
  readingTime: number; // in minutes
  publishedAt?: Date;
  archivedAt?: Date;
  
  seo: IBlogSEO;
  
  views: number;
  likes: number;
  
  relatedPosts: (Types.ObjectId | string)[];
  searchKeywords?: string[]; // Extracted search keywords for fast indexing
  
  isDeleted: boolean;
  deletedAt?: Date;
  
  createdBy?: Types.ObjectId | string;
  updatedBy?: Types.ObjectId | string;
  deletedBy?: Types.ObjectId | string;
}

export interface IBlogDocument extends IBlog, Document {
  createdAt: Date;
  updatedAt: Date;
}
