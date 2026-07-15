import mongoose, { Schema } from 'mongoose';
import { IPhotoDocument } from './photo.types';
import { PHOTO_CONSTANTS } from './photo.constants';

const PhotoSchema = new Schema<IPhotoDocument>(
  {
    collectionId: { type: Schema.Types.ObjectId, ref: 'Collection', required: true, index: true },
    media: { type: Schema.Types.ObjectId, ref: 'Media', required: true, index: true },
    
    name: { type: String, required: true, trim: true, maxlength: PHOTO_CONSTANTS.LIMITS.NAME_MAX_LENGTH },
    slug: { type: String, required: true, unique: true, index: true },
    title: { type: String, trim: true, maxlength: PHOTO_CONSTANTS.LIMITS.NAME_MAX_LENGTH },
    description: { type: String, trim: true, maxlength: PHOTO_CONSTANTS.LIMITS.DESCRIPTION_MAX_LENGTH },
    alt: { type: String, trim: true },
    caption: { type: String, trim: true, maxlength: PHOTO_CONSTANTS.LIMITS.CAPTION_MAX_LENGTH },
    
    displayOrder: { type: Number, default: 0, index: true },
    status: {
      type: String,
      enum: Object.values(PHOTO_CONSTANTS.STATUS),
      default: PHOTO_CONSTANTS.STATUS.DRAFT,
      index: true,
    },
    orientation: {
      type: String,
      enum: Object.values(PHOTO_CONSTANTS.ORIENTATION),
      default: PHOTO_CONSTANTS.ORIENTATION.LANDSCAPE,
    },
    tags: [{ type: String, trim: true, maxlength: PHOTO_CONSTANTS.LIMITS.TAG_MAX_LENGTH }],
    
    isFeatured: { type: Boolean, default: false },
    isHero: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: false },
    
    metadata: { type: Schema.Types.Mixed },
    camera: { type: String, trim: true },
    lens: { type: String, trim: true },
    focalLength: { type: String, trim: true },
    iso: { type: String, trim: true },
    aperture: { type: String, trim: true },
    shutterSpeed: { type: String, trim: true },
    takenAt: { type: Date },
    location: { type: String, trim: true },
    
    seoTitle: { type: String, trim: true },
    seoDescription: { type: String, trim: true },
    
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    deletedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    
    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: { type: Date },
  },
  {
    timestamps: true,
  }
);

// Indexes
PhotoSchema.index({ createdAt: -1 });

export const PhotoModel = mongoose.model<IPhotoDocument>('Photo', PhotoSchema);
