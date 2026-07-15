import mongoose, { Schema } from 'mongoose';
import { IMediaDocument } from './media.types';
import { MEDIA_CONSTANTS } from './media.constants';

const MediaSchema = new Schema<IMediaDocument>(
  {
    originalName: { type: String, required: true, trim: true },
    fileName: { type: String, required: true, trim: true },
    
    // Cloudinary details
    publicId: { type: String, required: true, unique: true, index: true },
    secureUrl: { type: String, required: true },
    url: { type: String, required: true },
    folder: { type: String, required: true, index: true },
    resourceType: { type: String, default: 'image' },
    format: { type: String, required: true },
    
    // Technical metadata
    mimeType: { 
      type: String, 
      required: true,
      enum: Object.values(MEDIA_CONSTANTS.ALLOWED_MIME_TYPES)
    },
    width: { type: Number, required: true },
    height: { type: Number, required: true },
    aspectRatio: { type: Number, required: true },
    size: { type: String }, // e.g. "1.5 MB"
    bytes: { type: Number, required: true },
    dominantColor: { type: String },
    
    // Context
    alt: { type: String, trim: true },
    caption: { type: String, trim: true },
    tags: [{ type: String, trim: true }],
    
    // Audit
    uploadedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    deletedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    
    // Soft Delete
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date },
  },
  {
    timestamps: true,
  }
);

// General query indexes
MediaSchema.index({ createdAt: -1 });

export const MediaModel = mongoose.model<IMediaDocument>('Media', MediaSchema);
