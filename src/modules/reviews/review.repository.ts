import { Types } from 'mongoose';
import { IReviewDocument, IReview } from './review.types';
import { ReviewModel } from './review.model';
import { SharedCounterModel } from '../common/counter/counter.model';
import { ConflictError } from '../../core/errors/custom.error';
import { REVIEW_CONSTANTS } from './review.constants';
import { PaginationMeta } from '../../shared/types/api.type';

export class ReviewRepository {
  /**
   * Concurrency-safe Sequence Generator for Review Numbers
   */
  async getNextReviewNumber(): Promise<string> {
    const sequenceDocument = await SharedCounterModel.findByIdAndUpdate(
      'reviewId',
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );
    // RK-REV-000001 format
    const sequenceString = sequenceDocument.seq.toString().padStart(6, '0');
    return `RK-REV-${sequenceString}`;
  }

  async create(reviewData: Partial<IReview>): Promise<IReviewDocument> {
    try {
      const review = new ReviewModel(reviewData);
      return await review.save();
    } catch (error: unknown) {
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictError('A Review with the same unique identifier (Slug or Number) already exists.');
      }
      throw error;
    }
  }

  async findDuplicateActiveReview(email?: string, bookingId?: string): Promise<IReviewDocument | null> {
    const filter: Record<string, unknown> = {
      isDeleted: false,
    };
    
    if (bookingId) filter.bookingId = new Types.ObjectId(bookingId);
    if (email) filter.customerEmail = email.toLowerCase();
    
    if (!bookingId && !email) return null;

    return await ReviewModel.findOne(filter);
  }

  async findById(id: string, includeDeleted = false): Promise<IReviewDocument | null> {
    const filter: Record<string, unknown> = { _id: new Types.ObjectId(id) };
    if (!includeDeleted) {
      filter.isDeleted = false;
    }
    return await ReviewModel.findOne(filter)
      .populate('images')
      .populate('moderatedBy', 'name email')
      .populate('timeline.performedBy', 'name email');
  }

  async findBySlug(slug: string, includeDeleted = false): Promise<IReviewDocument | null> {
    const filter: Record<string, unknown> = { slug };
    if (!includeDeleted) filter.isDeleted = false;
    return await ReviewModel.findOne(filter).populate('images');
  }

  async findByReviewNumber(reviewNumber: string, includeDeleted = false): Promise<IReviewDocument | null> {
    const filter: Record<string, unknown> = { reviewNumber };
    if (!includeDeleted) filter.isDeleted = false;
    return await ReviewModel.findOne(filter).populate('images');
  }

  async update(id: string, updateData: Partial<IReview>): Promise<IReviewDocument | null> {
    try {
      return await ReviewModel.findOneAndUpdate(
        { _id: new Types.ObjectId(id), isDeleted: false },
        { $set: updateData },
        { new: true, runValidators: true }
      ).populate('images');
    } catch (error: unknown) {
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictError('A Review with the same unique identifier already exists.');
      }
      throw error;
    }
  }

  async softDelete(id: string, deletedBy?: string): Promise<IReviewDocument | null> {
    return await ReviewModel.findOneAndUpdate(
      { _id: new Types.ObjectId(id), isDeleted: false },
      { 
        $set: { 
          isDeleted: true, 
          deletedAt: new Date(),
          deletedBy: deletedBy ? new Types.ObjectId(deletedBy) : undefined 
        } 
      },
      { new: true }
    );
  }

  async restore(id: string, updatedBy?: string): Promise<IReviewDocument | null> {
    return await ReviewModel.findOneAndUpdate(
      { _id: new Types.ObjectId(id), isDeleted: true },
      { 
        $set: { 
          isDeleted: false,
          updatedBy: updatedBy ? new Types.ObjectId(updatedBy) : undefined
        },
        $unset: { deletedAt: 1, deletedBy: 1 }
      },
      { new: true }
    );
  }

  async delete(id: string): Promise<boolean> {
    const result = await ReviewModel.deleteOne({ _id: new Types.ObjectId(id) });
    return result.deletedCount > 0;
  }

  async getReviews(
    query: Record<string, unknown>,
    page: number = REVIEW_CONSTANTS.PAGINATION.DEFAULT_PAGE,
    limit: number = REVIEW_CONSTANTS.PAGINATION.DEFAULT_LIMIT,
    sort: Record<string, 1 | -1> = { reviewDate: -1 }
  ): Promise<{ reviews: IReviewDocument[]; meta: PaginationMeta }> {
    const filter: Record<string, unknown> = { isDeleted: false };

    // Apply filters
    if (query.status) filter.status = query.status;
    if (query.source) filter.source = query.source;
    if (query.reviewType) filter.reviewType = query.reviewType;
    if (query.rating) filter.rating = Number(query.rating);
    if (query.featured !== undefined) filter.featured = query.featured === 'true';
    if (query.verified !== undefined) filter.verified = query.verified === 'true';
    if (query.bookingId) filter.bookingId = new Types.ObjectId(query.bookingId as string);

    // Text search
    if (query.search) {
      const searchRegex = new RegExp(query.search as string, 'i');
      filter.$or = [
        { customerName: searchRegex },
        { title: searchRegex },
        { message: searchRegex },
        { reviewNumber: searchRegex }
      ];
    }

    const skip = (page - 1) * limit;

    const [reviews, totalDocs] = await Promise.all([
      ReviewModel.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .populate('images'),
      ReviewModel.countDocuments(filter)
    ]);

    const totalPages = Math.ceil(totalDocs / limit);

    return {
      reviews,
      meta: {
        page,
        limit,
        totalDocs,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }

  async getDashboardStatistics(): Promise<Record<string, unknown>> {
    const [
      overallStats,
      ratingDist,
      sourceDist,
      typeDist
    ] = await Promise.all([
      ReviewModel.aggregate([
        { $match: { isDeleted: false } },
        {
          $group: {
            _id: null,
            totalReviews: { $sum: 1 },
            approved: { $sum: { $cond: [{ $eq: ['$status', REVIEW_CONSTANTS.STATUS.APPROVED] }, 1, 0] } },
            pending: { $sum: { $cond: [{ $eq: ['$status', REVIEW_CONSTANTS.STATUS.PENDING] }, 1, 0] } },
            rejected: { $sum: { $cond: [{ $eq: ['$status', REVIEW_CONSTANTS.STATUS.REJECTED] }, 1, 0] } },
            hidden: { $sum: { $cond: [{ $eq: ['$status', REVIEW_CONSTANTS.STATUS.HIDDEN] }, 1, 0] } },
            spam: { $sum: { $cond: [{ $eq: ['$isSpam', true] }, 1, 0] } },
            verified: { $sum: { $cond: [{ $eq: ['$verified', true] }, 1, 0] } },
            featured: { $sum: { $cond: [{ $eq: ['$featured', true] }, 1, 0] } },
            averageRating: { $avg: '$rating' }
          }
        }
      ]),
      ReviewModel.aggregate([
        { $match: { isDeleted: false, status: REVIEW_CONSTANTS.STATUS.APPROVED } },
        { $group: { _id: '$rating', count: { $sum: 1 } } },
        { $sort: { _id: -1 } }
      ]),
      ReviewModel.aggregate([
        { $match: { isDeleted: false } },
        { $group: { _id: '$source', count: { $sum: 1 } } }
      ]),
      ReviewModel.aggregate([
        { $match: { isDeleted: false } },
        { $group: { _id: '$reviewType', count: { $sum: 1 } } }
      ])
    ]);

    return {
      overview: overallStats[0] || {
        totalReviews: 0,
        approved: 0,
        pending: 0,
        rejected: 0,
        hidden: 0,
        spam: 0,
        verified: 0,
        featured: 0,
        averageRating: 0
      },
      ratingDistribution: ratingDist,
      sourceDistribution: sourceDist,
      typeDistribution: typeDist
    };
  }

  async findFeatured(limit: number = 10): Promise<IReviewDocument[]> {
    return await ReviewModel.find({ 
      isDeleted: false, 
      featured: true, 
      status: REVIEW_CONSTANTS.STATUS.APPROVED 
    })
    .sort({ displayOrder: 1, reviewDate: -1 })
    .limit(limit)
    .populate('images');
  }

  async findTopRated(limit: number = 10): Promise<IReviewDocument[]> {
    return await ReviewModel.find({ 
      isDeleted: false, 
      status: REVIEW_CONSTANTS.STATUS.APPROVED,
      rating: { $gte: 4 }
    })
    .sort({ rating: -1, reviewDate: -1 })
    .limit(limit)
    .populate('images');
  }

  async findLatest(limit: number = 10): Promise<IReviewDocument[]> {
    return await ReviewModel.find({ 
      isDeleted: false, 
      status: REVIEW_CONSTANTS.STATUS.APPROVED 
    })
    .sort({ reviewDate: -1 })
    .limit(limit)
    .populate('images');
  }

  async findVerified(limit: number = 10): Promise<IReviewDocument[]> {
    return await ReviewModel.find({ 
      isDeleted: false, 
      status: REVIEW_CONSTANTS.STATUS.APPROVED,
      verified: true
    })
    .sort({ reviewDate: -1 })
    .limit(limit)
    .populate('images');
  }
}
