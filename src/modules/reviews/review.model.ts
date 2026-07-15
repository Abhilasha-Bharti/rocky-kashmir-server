import mongoose, { Schema } from 'mongoose';
import { IReviewDocument, IReviewTimeline } from './review.types';
import { REVIEW_CONSTANTS } from './review.constants';

const ReviewTimelineSchema = new Schema<IReviewTimeline>({
  action: { type: String, enum: Object.values(REVIEW_CONSTANTS.TIMELINE_ACTION), required: true },
  performedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  performedAt: { type: Date, default: Date.now },
  remarks: { type: String },
}, { _id: false });

const ReviewSchema = new Schema<IReviewDocument>({
  // Customer
  reviewNumber: { type: String, required: true, unique: true },
  customerName: { type: String, required: true, trim: true },
  customerEmail: { type: String, required: true, lowercase: true, trim: true },
  customerPhone: { type: String, trim: true },
  customerImage: { type: String },

  // Review
  rating: { type: Number, required: true, min: 1, max: 5 },
  title: { type: String, trim: true, maxlength: 120 },
  message: { type: String, required: true, maxlength: 3000 },

  // Metadata
  reviewType: { type: String, enum: Object.values(REVIEW_CONSTANTS.TYPE), default: REVIEW_CONSTANTS.TYPE.GENERAL },
  source: { type: String, enum: Object.values(REVIEW_CONSTANTS.SOURCE), default: REVIEW_CONSTANTS.SOURCE.WEBSITE },
  status: { type: String, enum: Object.values(REVIEW_CONSTANTS.STATUS), default: REVIEW_CONSTANTS.STATUS.PENDING },

  // References
  bookingId: { type: Schema.Types.ObjectId, ref: 'Booking' },
  packageId: { type: Schema.Types.ObjectId, ref: 'Package' },
  galleryId: { type: Schema.Types.ObjectId, ref: 'Collection' }, // Gallery is likely Collection

  // Visibility
  featured: { type: Boolean, default: false },
  verified: { type: Boolean, default: false },
  displayOrder: { type: Number, default: 0 },
  reviewDate: { type: Date, default: Date.now },

  // Moderation
  isSpam: { type: Boolean, default: false },
  spamScore: { type: Number, default: 0 },
  moderatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  moderatedAt: { type: Date },

  // Admin Reply
  adminReply: { type: String, maxlength: 2000 },
  adminReplyDate: { type: Date },

  // Media & Social
  images: [{ type: Schema.Types.ObjectId, ref: 'Media' }],
  likes: { type: Number, default: 0 },
  tags: [{ type: String }],

  // SEO
  slug: { type: String, required: true, unique: true },
  metaTitle: { type: String },
  metaDescription: { type: String },

  // External Reviews
  externalPlatform: { type: String },
  externalReviewId: { type: String },
  externalReviewUrl: { type: String },

  // Timeline
  timeline: [ReviewTimelineSchema],

  // Audit Fields
  isDeleted: { type: Boolean, default: false },
  deletedAt: { type: Date },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  deletedBy: { type: Schema.Types.ObjectId, ref: 'User' },
}, {
  timestamps: true,
});

// Indexes
ReviewSchema.index({ rating: 1 });
ReviewSchema.index({ status: 1 });
ReviewSchema.index({ featured: 1 });
ReviewSchema.index({ verified: 1 });
ReviewSchema.index({ reviewDate: -1 });
ReviewSchema.index({ source: 1 });
ReviewSchema.index({ bookingId: 1 });
ReviewSchema.index({ createdAt: -1 });

// Compound Indexes
ReviewSchema.index({ status: 1, featured: 1 });
ReviewSchema.index({ status: 1, rating: -1 });
ReviewSchema.index({ rating: -1, featured: 1 });
ReviewSchema.index({ verified: 1, featured: 1 });
ReviewSchema.index({ status: 1, createdAt: -1 });

export const ReviewModel = mongoose.model<IReviewDocument>('Review', ReviewSchema);
