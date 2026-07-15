import { Schema, model } from 'mongoose';
import { ICategoryDocument } from './category.types';
import { CATEGORY_CONSTANTS } from './category.constants';

const categorySchema = new Schema<ICategoryDocument>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: CATEGORY_CONSTANTS.NAME_MIN_LENGTH,
      maxlength: CATEGORY_CONSTANTS.NAME_MAX_LENGTH,
      unique: true,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      lowercase: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: CATEGORY_CONSTANTS.DESC_MAX_LENGTH,
    },
    coverImage: {
      type: String,
      trim: true,
    },
    icon: {
      type: String,
      trim: true,
    },
    color: {
      type: String,
      trim: true,
    },
    displayOrder: {
      type: Number,
      default: CATEGORY_CONSTANTS.DEFAULT_DISPLAY_ORDER,
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    seoTitle: {
      type: String,
      trim: true,
      maxlength: CATEGORY_CONSTANTS.SEO_TITLE_MAX_LENGTH,
    },
    seoDescription: {
      type: String,
      trim: true,
      maxlength: CATEGORY_CONSTANTS.SEO_DESC_MAX_LENGTH,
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
categorySchema.index({ displayOrder: 1, createdAt: -1 });

export const CategoryModel = model<ICategoryDocument>('Category', categorySchema);
