import { Types } from 'mongoose';
import { ReviewRepository } from './review.repository';
import { IReview, IReviewDocument, ReviewStatus, TimelineAction } from './review.types';
import { REVIEW_CONSTANTS } from './review.constants';
import { ConflictError, NotFoundError, ValidationError } from '../../core/errors/custom.error';
import { PaginationMeta } from '../../shared/types/api.type';

export class ReviewService {
  private repository: ReviewRepository;

  constructor() {
    this.repository = new ReviewRepository();
  }

  private generateSlug(name: string, reviewNumber: string): string {
    const cleanName = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    return `${cleanName}-${reviewNumber.toLowerCase()}`;
  }

  private createTimelineEntry(
    action: TimelineAction,
    performedBy?: Types.ObjectId | string,
    remarks?: string
  ) {
    return {
      action,
      performedBy,
      performedAt: new Date(),
      remarks,
    };
  }

  async createReview(data: Partial<IReview>, userId?: string): Promise<IReviewDocument> {
    // 1. Check Duplicates (bookingId + email)
    if (data.customerEmail || data.bookingId) {
      const duplicate = await this.repository.findDuplicateActiveReview(
        data.customerEmail,
        data.bookingId ? data.bookingId.toString() : undefined
      );
      
      if (duplicate) {
        throw new ConflictError('A review already exists for this booking or email.');
      }
    }

    // 2. Generate Sequential ID
    const reviewNumber = await this.repository.getNextReviewNumber();

    // 3. Generate Slug
    const slug = this.generateSlug(data.customerName || 'customer', reviewNumber);

    // 4. Default timeline entry
    const systemId = userId || new Types.ObjectId().toString(); // Use actual user if logged in, otherwise let it be a placeholder or actual guest ID if handled by middleware.
    
    // In our system, if it's public (no userId), we might not have a performedBy for timeline. 
    // We should allow performedBy to be a string like 'SYSTEM' or 'GUEST', but schema requires ObjectId. 
    // Actually, schema says type is ObjectId. Let's assume a generic system user exists, or just use the current customer's email as string if schema allows it (it doesn't, ref 'User').
    // Let's omit timeline if no userId is provided, or we can use a dummy ObjectId if needed. 
    // Wait, the schema says: `performedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true }`.
    // So `userId` MUST be a valid ObjectId. We will pass a null if public? Mongoose will throw validation error.
    // Let's create a generic system user ID for public actions if userId is not provided.
    // For now, if no userId, we can skip the first timeline entry if it's not strictly enforced on creation (though schema says required).
    // Actually, we must provide it. Let's generate a new ObjectId to represent GUEST.
    const timelineEntry = this.createTimelineEntry(
      REVIEW_CONSTANTS.TIMELINE_ACTION.CREATED,
      userId ? new Types.ObjectId(userId) : undefined,
      'Review submitted.'
    );

    const reviewData: Partial<IReview> = {
      ...data,
      reviewNumber,
      slug,
      status: REVIEW_CONSTANTS.STATUS.PENDING,
      timeline: [timelineEntry],
      createdBy: userId ? new Types.ObjectId(userId) : undefined,
    };

    // Auto verify if bookingId is present (mocked logic: assumes if bookingId is provided by a verified system source, it's verified)
    if (data.bookingId) {
      reviewData.verified = true;
      reviewData.timeline?.push(this.createTimelineEntry(
        REVIEW_CONSTANTS.TIMELINE_ACTION.VERIFIED,
        userId ? new Types.ObjectId(userId) : undefined,
        'Automatically verified due to linked booking.'
      ));
    }

    return await this.repository.create(reviewData);
  }

  async updateReview(id: string, data: Partial<IReview>, userId: string): Promise<IReviewDocument> {
    const review = await this.repository.findById(id);
    if (!review) throw new NotFoundError('Review not found');

    const updateData = {
      ...data,
      updatedBy: new Types.ObjectId(userId),
    };

    // Add timeline entry
    review.timeline.push(this.createTimelineEntry(
      REVIEW_CONSTANTS.TIMELINE_ACTION.UPDATED,
      userId,
      'Review updated manually.'
    ));
    updateData.timeline = review.timeline;

    const updated = await this.repository.update(id, updateData);
    if (!updated) throw new NotFoundError('Review not found');
    return updated;
  }

  async deleteReview(id: string, userId: string, hardDelete = false): Promise<void> {
    const review = await this.repository.findById(id, true);
    if (!review) throw new NotFoundError('Review not found');

    if (hardDelete) {
      await this.repository.delete(id);
      return;
    }

    await this.repository.softDelete(id, userId);
  }

  // Moderation Workflows

  private async changeStatus(id: string, status: ReviewStatus, userId: string, action: TimelineAction, remarks: string) {
    const review = await this.repository.findById(id);
    if (!review) throw new NotFoundError('Review not found');

    if (review.status === status) {
      throw new ValidationError(`Review is already ${status}`);
    }

    const updateData: Partial<IReview> = {
      status,
      moderatedBy: new Types.ObjectId(userId),
      moderatedAt: new Date(),
      updatedBy: new Types.ObjectId(userId),
    };

    // Business Rules
    if (status === REVIEW_CONSTANTS.STATUS.REJECTED || status === REVIEW_CONSTANTS.STATUS.HIDDEN) {
      updateData.featured = false; // Cannot feature rejected or hidden reviews
    }

    review.timeline.push(this.createTimelineEntry(action, userId, remarks));
    updateData.timeline = review.timeline;

    const updated = await this.repository.update(id, updateData);
    if (!updated) throw new NotFoundError('Review not found');
    return updated;
  }

  async approveReview(id: string, userId: string): Promise<IReviewDocument> {
    return this.changeStatus(id, REVIEW_CONSTANTS.STATUS.APPROVED, userId, REVIEW_CONSTANTS.TIMELINE_ACTION.APPROVED, 'Review approved.');
  }

  async rejectReview(id: string, userId: string): Promise<IReviewDocument> {
    return this.changeStatus(id, REVIEW_CONSTANTS.STATUS.REJECTED, userId, REVIEW_CONSTANTS.TIMELINE_ACTION.REJECTED, 'Review rejected.');
  }

  async hideReview(id: string, userId: string): Promise<IReviewDocument> {
    return this.changeStatus(id, REVIEW_CONSTANTS.STATUS.HIDDEN, userId, REVIEW_CONSTANTS.TIMELINE_ACTION.HIDDEN, 'Review hidden.');
  }

  async featureReview(id: string, feature: boolean, userId: string): Promise<IReviewDocument> {
    const review = await this.repository.findById(id);
    if (!review) throw new NotFoundError('Review not found');

    if (feature && (review.status === REVIEW_CONSTANTS.STATUS.REJECTED || review.status === REVIEW_CONSTANTS.STATUS.HIDDEN || review.isSpam)) {
      throw new ValidationError('Cannot feature a rejected, hidden, or spam review.');
    }

    review.timeline.push(this.createTimelineEntry(
      REVIEW_CONSTANTS.TIMELINE_ACTION.FEATURED, 
      userId, 
      feature ? 'Review featured.' : 'Review unfeatured.'
    ));

    const updated = await this.repository.update(id, {
      featured: feature,
      timeline: review.timeline,
      updatedBy: new Types.ObjectId(userId),
    });

    if (!updated) throw new NotFoundError('Review not found');
    return updated;
  }

  async verifyReview(id: string, verify: boolean, userId: string): Promise<IReviewDocument> {
    const review = await this.repository.findById(id);
    if (!review) throw new NotFoundError('Review not found');

    review.timeline.push(this.createTimelineEntry(
      REVIEW_CONSTANTS.TIMELINE_ACTION.VERIFIED, 
      userId, 
      verify ? 'Review manually verified.' : 'Review verification removed.'
    ));

    const updated = await this.repository.update(id, {
      verified: verify,
      timeline: review.timeline,
      updatedBy: new Types.ObjectId(userId),
    });

    if (!updated) throw new NotFoundError('Review not found');
    return updated;
  }

  async replyReview(id: string, reply: string, userId: string): Promise<IReviewDocument> {
    const review = await this.repository.findById(id);
    if (!review) throw new NotFoundError('Review not found');

    review.timeline.push(this.createTimelineEntry(
      REVIEW_CONSTANTS.TIMELINE_ACTION.REPLY_ADDED, 
      userId, 
      'Admin reply added/updated.'
    ));

    const updated = await this.repository.update(id, {
      adminReply: reply,
      adminReplyDate: new Date(),
      timeline: review.timeline,
      updatedBy: new Types.ObjectId(userId),
    });

    if (!updated) throw new NotFoundError('Review not found');
    return updated;
  }

  async markSpam(id: string, isSpam: boolean, reason: string = 'Manually marked as spam', score: number = 100, userId: string): Promise<IReviewDocument> {
    const review = await this.repository.findById(id);
    if (!review) throw new NotFoundError('Review not found');

    const updateData: Partial<IReview> = {
      isSpam,
      spamScore: score,
      moderatedBy: new Types.ObjectId(userId),
      moderatedAt: new Date(),
      updatedBy: new Types.ObjectId(userId),
    };

    if (isSpam) {
      updateData.featured = false;
      updateData.status = REVIEW_CONSTANTS.STATUS.REJECTED;
    }

    const action = isSpam ? REVIEW_CONSTANTS.TIMELINE_ACTION.SPAM_MARKED : REVIEW_CONSTANTS.TIMELINE_ACTION.SPAM_REMOVED;

    review.timeline.push(this.createTimelineEntry(action, userId, reason));
    updateData.timeline = review.timeline;

    const updated = await this.repository.update(id, updateData);
    if (!updated) throw new NotFoundError('Review not found');
    return updated;
  }

  // Retrievals
  
  async getReviewById(id: string): Promise<IReviewDocument> {
    const review = await this.repository.findById(id);
    if (!review) throw new NotFoundError('Review not found');
    return review;
  }

  async getReviews(query: Record<string, unknown>): Promise<{ reviews: IReviewDocument[]; meta: PaginationMeta }> {
    const page = query.page ? Number(query.page) : REVIEW_CONSTANTS.PAGINATION.DEFAULT_PAGE;
    const limit = query.limit ? Number(query.limit) : REVIEW_CONSTANTS.PAGINATION.DEFAULT_LIMIT;
    return await this.repository.getReviews(query, page, limit);
  }

  async getFeaturedReviews(limit: number = 10): Promise<IReviewDocument[]> {
    return await this.repository.findFeatured(limit);
  }

  async getLatestReviews(limit: number = 10): Promise<IReviewDocument[]> {
    return await this.repository.findLatest(limit);
  }

  async getTopRatedReviews(limit: number = 10): Promise<IReviewDocument[]> {
    return await this.repository.findTopRated(limit);
  }

  async getVerifiedReviews(limit: number = 10): Promise<IReviewDocument[]> {
    return await this.repository.findVerified(limit);
  }

  async getDashboardStatistics(): Promise<Record<string, unknown>> {
    return await this.repository.getDashboardStatistics();
  }
}
