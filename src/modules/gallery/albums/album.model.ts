import mongoose, { Schema } from 'mongoose';
import { IAlbumDocument } from './album.types';
import { ALBUM_CONSTANTS } from './album.constants';

const AlbumSchema = new Schema<IAlbumDocument>(
  {
    name: { type: String, required: true, trim: true, maxlength: ALBUM_CONSTANTS.LIMITS.NAME_MAX_LENGTH },
    slug: { type: String, required: true, unique: true, index: true },
    title: { type: String, trim: true, maxlength: ALBUM_CONSTANTS.LIMITS.NAME_MAX_LENGTH },
    description: { type: String, trim: true, maxlength: ALBUM_CONSTANTS.LIMITS.DESCRIPTION_MAX_LENGTH },
    
    coverPhoto: { type: Schema.Types.ObjectId, ref: 'Photo' },
    collections: [{ type: Schema.Types.ObjectId, ref: 'Collection' }],
    photos: [{ type: Schema.Types.ObjectId, ref: 'Photo' }],
    
    visibility: {
      type: String,
      enum: Object.values(ALBUM_CONSTANTS.VISIBILITY),
      default: ALBUM_CONSTANTS.VISIBILITY.PRIVATE,
      index: true,
    },
    passwordHash: { type: String, select: false },
    accessToken: { type: String, select: false },
    expiresAt: { type: Date },
    
    status: {
      type: String,
      enum: Object.values(ALBUM_CONSTANTS.STATUS),
      default: ALBUM_CONSTANTS.STATUS.DRAFT,
      index: true,
    },
    
    featured: { type: Boolean, default: false, index: true },
    allowDownload: { type: Boolean, default: false },
    allowComments: { type: Boolean, default: false },
    allowShare: { type: Boolean, default: true },
    allowFavorites: { type: Boolean, default: false },
    
    viewCount: { type: Number, default: 0 },
    downloadCount: { type: Number, default: 0 },
    sortOrder: { type: Number, default: 0, index: true },
    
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
AlbumSchema.index({ createdAt: -1 });

export const AlbumModel = mongoose.model<IAlbumDocument>('Album', AlbumSchema);
