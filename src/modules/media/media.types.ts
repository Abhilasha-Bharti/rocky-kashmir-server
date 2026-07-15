import { Document, Types } from 'mongoose';
import { MEDIA_CONSTANTS } from './media.constants';

export type AllowedMimeType = typeof MEDIA_CONSTANTS.ALLOWED_MIME_TYPES[number];

export interface IMedia {
  // Original file metadata
  originalName: string;
  fileName: string;
  
  // Cloudinary metadata
  publicId: string;
  secureUrl: string;
  url: string;
  folder: string;
  resourceType: string;
  format: string;
  
  // Image metadata
  mimeType: string;
  width: number;
  height: number;
  aspectRatio: number;
  size: string; // readable size like "2.4 MB" (optional, but good for quick display)
  bytes: number;
  dominantColor?: string; // If extracted by Cloudinary
  
  // SEO & Context
  alt?: string;
  caption?: string;
  tags?: string[];
  
  // Audit
  uploadedBy: Types.ObjectId;
  createdBy: Types.ObjectId;
  updatedBy: Types.ObjectId;
  deletedBy?: Types.ObjectId;
  
  // Soft Delete
  isDeleted: boolean;
  deletedAt?: Date;
}

export interface IMediaDocument extends IMedia, Document {
  createdAt: Date;
  updatedAt: Date;
}
