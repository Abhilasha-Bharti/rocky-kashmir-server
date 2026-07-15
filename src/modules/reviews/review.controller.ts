import { Request, Response } from 'express';
import { ReviewService } from './review.service';
import { asyncHandler } from '../../core/handlers/async.handler';
import { successResponse } from '../../core/response/response.handler';
import { AuthenticatedUser } from '../../shared/types/api.type';
import { REVIEW_CONSTANTS } from './review.constants';

const reviewService = new ReviewService();

export const createReview = asyncHandler(async (req: Request, res: Response) => {
  console.log('DEBUG: createReview req.body =', req.body);
  const user = req.user as AuthenticatedUser | undefined;
  const review = await reviewService.createReview(req.body, user?.id);
  
  return successResponse({
    res,
    statusCode: 201,
    message: 'Review submitted successfully',
    data: review,
  });
});

export const updateReview = asyncHandler(async (req: Request, res: Response) => {
  const user = req.user as AuthenticatedUser;
  const id = req.params.id as string;
  const review = await reviewService.updateReview(id, req.body, user.id);
  
  return successResponse({
    res,
    message: 'Review updated successfully',
    data: review,
  });
});

export const deleteReview = asyncHandler(async (req: Request, res: Response) => {
  const user = req.user as AuthenticatedUser;
  const id = req.params.id as string;
  
  await reviewService.deleteReview(id, user.id);
  
  return successResponse({
    res,
    message: 'Review deleted successfully',
  });
});

// Moderation Endpoints

export const approveReview = asyncHandler(async (req: Request, res: Response) => {
  const user = req.user as AuthenticatedUser;
  const id = req.params.id as string;
  const review = await reviewService.approveReview(id, user.id);
  
  return successResponse({
    res,
    message: 'Review approved successfully',
    data: review,
  });
});

export const rejectReview = asyncHandler(async (req: Request, res: Response) => {
  const user = req.user as AuthenticatedUser;
  const id = req.params.id as string;
  const review = await reviewService.rejectReview(id, user.id);
  
  return successResponse({
    res,
    message: 'Review rejected successfully',
    data: review,
  });
});

export const hideReview = asyncHandler(async (req: Request, res: Response) => {
  const user = req.user as AuthenticatedUser;
  const id = req.params.id as string;
  const review = await reviewService.hideReview(id, user.id);
  
  return successResponse({
    res,
    message: 'Review hidden successfully',
    data: review,
  });
});

export const featureReview = asyncHandler(async (req: Request, res: Response) => {
  const user = req.user as AuthenticatedUser;
  const id = req.params.id as string;
  const review = await reviewService.featureReview(id, true, user.id);
  
  return successResponse({
    res,
    message: 'Review featured successfully',
    data: review,
  });
});

export const unfeatureReview = asyncHandler(async (req: Request, res: Response) => {
  const user = req.user as AuthenticatedUser;
  const id = req.params.id as string;
  const review = await reviewService.featureReview(id, false, user.id);
  
  return successResponse({
    res,
    message: 'Review unfeatured successfully',
    data: review,
  });
});

export const verifyReviewManual = asyncHandler(async (req: Request, res: Response) => {
  const user = req.user as AuthenticatedUser;
  const id = req.params.id as string;
  const review = await reviewService.verifyReview(id, true, user.id);
  
  return successResponse({
    res,
    message: 'Review verified successfully',
    data: review,
  });
});

export const replyReview = asyncHandler(async (req: Request, res: Response) => {
  const user = req.user as AuthenticatedUser;
  const id = req.params.id as string;
  const { reply } = req.body;
  const review = await reviewService.replyReview(id, reply, user.id);
  
  return successResponse({
    res,
    message: 'Admin reply added successfully',
    data: review,
  });
});

export const markSpam = asyncHandler(async (req: Request, res: Response) => {
  const user = req.user as AuthenticatedUser;
  const id = req.params.id as string;
  const { reason, score } = req.body;
  const review = await reviewService.markSpam(id, true, reason, score, user.id);
  
  return successResponse({
    res,
    message: 'Review marked as spam',
    data: review,
  });
});

// Retrievals

export const getReviewById = asyncHandler(async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const review = await reviewService.getReviewById(id);
  
  return successResponse({
    res,
    message: 'Review fetched successfully',
    data: review,
  });
});

export const getReviews = asyncHandler(async (req: Request, res: Response) => {
  const result = await reviewService.getReviews(req.query);
  
  return successResponse({
    res,
    message: 'Reviews fetched successfully',
    data: result.reviews,
    meta: result.meta,
  });
});

// Public List Endpoints

export const getPublicReviews = asyncHandler(async (req: Request, res: Response) => {
  const query = {
    ...req.query,
    status: REVIEW_CONSTANTS.STATUS.APPROVED,
    isSpam: false,
  };
  
  const result = await reviewService.getReviews(query);
  
  return successResponse({
    res,
    message: 'Public reviews fetched successfully',
    data: result.reviews,
    meta: result.meta,
  });
});

export const getFeaturedReviews = asyncHandler(async (req: Request, res: Response) => {
  const limit = req.query.limit ? Number(req.query.limit) : 10;
  const reviews = await reviewService.getFeaturedReviews(limit);
  
  return successResponse({
    res,
    message: 'Featured reviews fetched successfully',
    data: reviews,
  });
});

export const getLatestReviews = asyncHandler(async (req: Request, res: Response) => {
  const limit = req.query.limit ? Number(req.query.limit) : 10;
  const reviews = await reviewService.getLatestReviews(limit);
  
  return successResponse({
    res,
    message: 'Latest reviews fetched successfully',
    data: reviews,
  });
});

export const getTopRatedReviews = asyncHandler(async (req: Request, res: Response) => {
  const limit = req.query.limit ? Number(req.query.limit) : 10;
  const reviews = await reviewService.getTopRatedReviews(limit);
  
  return successResponse({
    res,
    message: 'Top rated reviews fetched successfully',
    data: reviews,
  });
});

export const getVerifiedReviews = asyncHandler(async (req: Request, res: Response) => {
  const limit = req.query.limit ? Number(req.query.limit) : 10;
  const reviews = await reviewService.getVerifiedReviews(limit);
  
  return successResponse({
    res,
    message: 'Verified reviews fetched successfully',
    data: reviews,
  });
});

export const getStatistics = asyncHandler(async (req: Request, res: Response) => {
  const stats = await reviewService.getDashboardStatistics();
  
  return successResponse({
    res,
    message: 'Review statistics fetched successfully',
    data: stats,
  });
});
