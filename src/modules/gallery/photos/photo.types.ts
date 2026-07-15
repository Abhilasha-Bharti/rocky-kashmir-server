import { Document, Types } from 'mongoose';
import { PHOTO_CONSTANTS } from './photo.constants';

export type PhotoStatusType = typeof PHOTO_CONSTANTS.STATUS[keyof typeof PHOTO_CONSTANTS.STATUS];
export type PhotoOrientationType = typeof PHOTO_CONSTANTS.ORIENTATION[keyof typeof PHOTO_CONSTANTS.ORIENTATION];
export type PhotoVisibilityType = typeof PHOTO_CONSTANTS.VISIBILITY[keyof typeof PHOTO_CONSTANTS.VISIBILITY];

export interface IPhoto {
  collectionId: Types.ObjectId;
  media: Types.ObjectId;
  
  name: string;
  slug: string;
  title?: string;
  description?: string;
  alt?: string;
  caption?: string;
  
  displayOrder: number;
  status: PhotoStatusType;
  orientation: PhotoOrientationType;
  tags: string[];
  
  isFeatured: boolean;
  isHero: boolean;
  isPublished: boolean;
  
  // EXIF & Technical (can be populated later or passed in)
  metadata?: Record<string, unknown>;
  camera?: string;
  lens?: string;
  focalLength?: string;
  iso?: string;
  aperture?: string;
  shutterSpeed?: string;
  takenAt?: Date;
  location?: string;
  
  // SEO
  seoTitle?: string;
  seoDescription?: string;
  
  // Audit
  createdBy: Types.ObjectId;
  updatedBy: Types.ObjectId;
  deletedBy?: Types.ObjectId;
  
  // Soft Delete
  isDeleted: boolean;
  deletedAt?: Date;
}

export interface IPhotoDocument extends IPhoto, Document {
  createdAt: Date;
  updatedAt: Date;
}
