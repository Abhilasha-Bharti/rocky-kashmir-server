import { Schema, model } from 'mongoose';
import { ICollectionDocument } from './collection.types';
import { COLLECTION_CONSTANTS, CollectionVisibility, CollectionStatus } from './collection.constants';

const collectionSchema = new Schema<ICollectionDocument>(
  {
    category: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: COLLECTION_CONSTANTS.NAME_MIN_LENGTH,
      maxlength: COLLECTION_CONSTANTS.NAME_MAX_LENGTH,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      lowercase: true,
    },
    shortDescription: {
      type: String,
      trim: true,
      maxlength: COLLECTION_CONSTANTS.SHORT_DESC_MAX_LENGTH,
    },
    description: {
      type: String,
      trim: true,
      maxlength: COLLECTION_CONSTANTS.DESC_MAX_LENGTH,
    },
    coverImage: {
      type: String,
      trim: true,
    },
    bannerImage: {
      type: String,
      trim: true,
    },
    location: {
      type: String,
      trim: true,
    },
    shootDate: {
      type: Date,
    },
    displayOrder: {
      type: Number,
      default: COLLECTION_CONSTANTS.DEFAULT_DISPLAY_ORDER,
      index: true,
    },
    tags: {
      type: [String],
      default: [],
    },
    visibility: {
      type: String,
      enum: Object.values(CollectionVisibility),
      default: CollectionVisibility.PUBLIC,
      index: true,
    },
    status: {
      type: String,
      enum: Object.values(CollectionStatus),
      default: CollectionStatus.DRAFT,
      index: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    isPublished: {
      type: Boolean,
      default: false,
      index: true,
    },
    seoTitle: {
      type: String,
      trim: true,
      maxlength: COLLECTION_CONSTANTS.SEO_TITLE_MAX_LENGTH,
    },
    seoDescription: {
      type: String,
      trim: true,
      maxlength: COLLECTION_CONSTANTS.SEO_DESC_MAX_LENGTH,
    },
    photoCount: {
      type: Number,
      default: 0,
    },
    viewCount: {
      type: Number,
      default: 0,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    deletedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
    deletedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
collectionSchema.index({ status: 1, visibility: 1 });
collectionSchema.index({ displayOrder: 1, createdAt: -1 });

export const CollectionModel = model<ICollectionDocument>('Collection', collectionSchema);
