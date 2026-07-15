import { Document, Types } from 'mongoose';

export interface ICategory {
  _id: Types.ObjectId;
  name: string;
  slug: string;
  description?: string;
  coverImage?: string;
  icon?: string;
  color?: string;
  displayOrder: number;
  isActive: boolean;
  isFeatured: boolean;
  seoTitle?: string;
  seoDescription?: string;
  
  // Audit Fields
  createdBy: Types.ObjectId;
  updatedBy: Types.ObjectId;
  deletedBy?: Types.ObjectId;
  
  // Timestamps
  createdAt: Date;
  updatedAt: Date;
  
  // Soft Delete
  isDeleted: boolean;
  deletedAt?: Date;
}

export interface ICategoryDocument extends Omit<ICategory, '_id'>, Document {}
