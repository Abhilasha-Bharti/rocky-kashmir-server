import { Router } from 'express';
import { categoryController } from './category.controller';
import { asyncHandler } from '../../../core/handlers/async.handler';
import { validate } from '../../../middlewares/validation.middleware';
import { authenticate } from '../../../middlewares/auth.middleware';
import { authorize } from '../../../middlewares/authorization.middleware';
import { createCategorySchema, updateCategorySchema, categoryParamsSchema, categoryQuerySchema } from './category.validation';

const router = Router();

// Public routes
router.get(
  '/',
  validate({ query: categoryQuerySchema }),
  asyncHandler(categoryController.getCategories)
);

router.get(
  '/:id',
  validate({ params: categoryParamsSchema }),
  asyncHandler(categoryController.getCategoryById)
);

// Protected routes (Admin & Photographer)
router.use(authenticate);
router.use(authorize(['ADMIN', 'PHOTOGRAPHER']));

router.post(
  '/',
  validate({ body: createCategorySchema }),
  asyncHandler(categoryController.createCategory)
);

router.patch(
  '/:id',
  validate({ params: categoryParamsSchema, body: updateCategorySchema }),
  asyncHandler(categoryController.updateCategory)
);

router.delete(
  '/:id',
  validate({ params: categoryParamsSchema }),
  asyncHandler(categoryController.deleteCategory)
);

export default router;
