import { Document, Types } from 'mongoose';
import { CollectionVisibility, CollectionStatus } from './collection.constants';

export interface ICollection {
  _id: Types.ObjectId;
  category: Types.ObjectId;
  name: string;
  slug: string;
  shortDescription?: string;
  description?: string;
  coverImage?: string;
  bannerImage?: string;
  location?: string;
  shootDate?: Date;
  displayOrder: number;
  tags: string[];
  visibility: CollectionVisibility;
  status: CollectionStatus;
  isFeatured: boolean;
  isPublished: boolean;
  seoTitle?: string;
  seoDescription?: string;
  photoCount: number;
  viewCount: number;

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

export interface ICollectionDocument extends Omit<ICollection, '_id'>, Document {}
