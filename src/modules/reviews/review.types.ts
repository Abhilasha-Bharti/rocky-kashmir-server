import { Document, Types } from 'mongoose';
import { REVIEW_CONSTANTS } from './review.constants';

export type ReviewStatus = typeof REVIEW_CONSTANTS.STATUS[keyof typeof REVIEW_CONSTANTS.STATUS];
export type ReviewSource = typeof REVIEW_CONSTANTS.SOURCE[keyof typeof REVIEW_CONSTANTS.SOURCE];
export type ReviewType = typeof REVIEW_CONSTANTS.TYPE[keyof typeof REVIEW_CONSTANTS.TYPE];
export type TimelineAction = typeof REVIEW_CONSTANTS.TIMELINE_ACTION[keyof typeof REVIEW_CONSTANTS.TIMELINE_ACTION];

export interface IReviewTimeline {
  action: TimelineAction;
  performedBy?: Types.ObjectId | string;
  performedAt: Date;
  remarks?: string;
}

export interface IReview {
  reviewNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  customerImage?: string;
  
  rating: number;
  title?: string;
  message: string;
  
  reviewType: ReviewType;
  source: ReviewSource;
  status: ReviewStatus;
  
  bookingId?: Types.ObjectId | string;
  packageId?: Types.ObjectId | string;
  galleryId?: Types.ObjectId | string;
  
  featured: boolean;
  verified: boolean;
  displayOrder: number;
  reviewDate: Date;
  
  adminReply?: string;
  adminReplyDate?: Date;
  
  likes: number;
  tags: string[];
  images: (Types.ObjectId | string)[];
  
  externalPlatform?: string;
  externalReviewId?: string;
  externalReviewUrl?: string;
  
  slug: string;
  metaTitle?: string;
  metaDescription?: string;
  
  isSpam: boolean;
  spamScore: number;
  moderatedBy?: Types.ObjectId | string;
  moderatedAt?: Date;
  
  timeline: IReviewTimeline[];
  
  isDeleted: boolean;
  deletedAt?: Date;
  createdBy?: Types.ObjectId | string;
  updatedBy?: Types.ObjectId | string;
  deletedBy?: Types.ObjectId | string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IReviewDocument extends IReview, Document {}

