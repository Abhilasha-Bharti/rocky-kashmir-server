import { Router } from 'express';
import {
  createReview,
  updateReview,
  deleteReview,
  approveReview,
  rejectReview,
  hideReview,
  featureReview,
  unfeatureReview,
  verifyReviewManual,
  replyReview,
  markSpam,
  getReviewById,
  getReviews,
  getPublicReviews,
  getFeaturedReviews,
  getLatestReviews,
  getTopRatedReviews,
  getVerifiedReviews,
  getStatistics,
} from './review.controller';
import { validate } from '../../middlewares/validation.middleware';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorize } from '../../middlewares/authorization.middleware';
import {
  CreateReviewSchema,
  UpdateReviewSchema,
  AdminReplySchema,
  MarkSpamSchema,
  GetReviewsQuerySchema,
  ReviewIdParamSchema,
} from './review.validation';

const router = Router();

// -----------------------------------------------------------------------------
// PUBLIC ROUTES
// -----------------------------------------------------------------------------

router.post('/', validate({ body: CreateReviewSchema }), createReview);
router.get('/', validate({ query: GetReviewsQuerySchema }), getPublicReviews);
router.get('/featured', getFeaturedReviews);
router.get('/latest', getLatestReviews);
router.get('/top-rated', getTopRatedReviews);
router.get('/verified', getVerifiedReviews);
router.get('/statistics/public', getStatistics); // Same logic for now, could be scoped in future
router.get('/:id', validate({ params: ReviewIdParamSchema }), getReviewById);

// -----------------------------------------------------------------------------
// PROTECTED ROUTES (Require Authentication)
// -----------------------------------------------------------------------------
router.use(authenticate);
router.use(authorize(['ADMIN', 'CRM', 'MARKETING', 'OPERATIONS']));

// Moderation & Workflows
router.get('/admin/all', validate({ query: GetReviewsQuerySchema }), getReviews); // Gets all including pending/hidden for admin
router.get('/admin/statistics', getStatistics);

router.patch('/:id', validate({ params: ReviewIdParamSchema, body: UpdateReviewSchema }), updateReview);
router.delete('/:id', validate({ params: ReviewIdParamSchema }), deleteReview);

router.patch('/:id/approve', validate({ params: ReviewIdParamSchema }), approveReview);
router.patch('/:id/reject', validate({ params: ReviewIdParamSchema }), rejectReview);
router.patch('/:id/hide', validate({ params: ReviewIdParamSchema }), hideReview);

router.patch('/:id/feature', validate({ params: ReviewIdParamSchema }), featureReview);
router.patch('/:id/unfeature', validate({ params: ReviewIdParamSchema }), unfeatureReview);

router.patch('/:id/verify', validate({ params: ReviewIdParamSchema }), verifyReviewManual);

router.patch('/:id/reply', validate({ params: ReviewIdParamSchema, body: AdminReplySchema }), replyReview);
router.patch('/:id/spam', validate({ params: ReviewIdParamSchema, body: MarkSpamSchema }), markSpam);

export default router;
