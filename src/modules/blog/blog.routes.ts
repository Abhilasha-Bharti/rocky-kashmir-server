import { Router } from 'express';
import * as BlogController from './blog.controller';
import { validate } from '../../middlewares/validation.middleware';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorize } from '../../middlewares/authorization.middleware';
import { APP_CONSTANTS } from '../../shared/constants';
import { 
  CreateBlogSchema, 
  UpdateBlogSchema, 
  BlogIdParamsSchema, 
  BlogSlugParamsSchema, 
  BlogListQuerySchema, 
  FeatureBlogSchema 
} from './blog.validation';

const router = Router();

// ==========================================
// Public Routes
// ==========================================

router.get(
  '/featured',
  BlogController.getFeaturedBlogs
);

router.get(
  '/latest',
  BlogController.getLatestBlogs
);

router.get(
  '/popular',
  BlogController.getPopularBlogs
);

router.get(
  '/search',
  validate({ query: BlogListQuerySchema }),
  BlogController.getAllBlogs
);

router.get(
  '/',
  validate({ query: BlogListQuerySchema }),
  BlogController.getAllBlogs
);

router.get(
  '/slug/:slug',
  validate({ params: BlogSlugParamsSchema }),
  BlogController.getPublicBlogBySlug
);

router.patch(
  '/:id/like',
  validate({ params: BlogIdParamsSchema }),
  BlogController.likeBlog
);

// ==========================================
// Protected Admin/Marketing Routes
// ==========================================

router.use(authenticate);
router.use(authorize([APP_CONSTANTS.ROLES.ADMIN]));

router.get(
  '/admin/list',
  validate({ query: BlogListQuerySchema }),
  BlogController.getAdminBlogs
);

router.get(
  '/admin/statistics',
  BlogController.getStatistics
);

router.post(
  '/',
  validate({ body: CreateBlogSchema }),
  BlogController.createBlog
);

router.get(
  '/:id',
  validate({ params: BlogIdParamsSchema }),
  BlogController.getBlogById
);

router.patch(
  '/:id',
  validate({ params: BlogIdParamsSchema, body: UpdateBlogSchema }),
  BlogController.updateBlog
);

router.delete(
  '/:id',
  validate({ params: BlogIdParamsSchema }),
  BlogController.deleteBlog
);

// State Machine Workflows
router.patch(
  '/:id/publish',
  validate({ params: BlogIdParamsSchema }),
  BlogController.publishBlog
);

router.patch(
  '/:id/archive',
  validate({ params: BlogIdParamsSchema }),
  BlogController.archiveBlog
);

router.patch(
  '/:id/feature',
  validate({ params: BlogIdParamsSchema, body: FeatureBlogSchema }),
  BlogController.featureBlog
);

export const blogRoutes = router;
