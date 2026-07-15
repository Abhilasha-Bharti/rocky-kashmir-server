import { Router } from 'express';
import { collectionController } from './collection.controller';
import { asyncHandler } from '../../../core/handlers/async.handler';
import { validate } from '../../../middlewares/validation.middleware';
import { authenticate } from '../../../middlewares/auth.middleware';
import { authorize } from '../../../middlewares/authorization.middleware';
import { createCollectionSchema, updateCollectionSchema, collectionParamsSchema, collectionQuerySchema } from './collection.validation';

const router = Router();

// Public routes
router.get(
  '/',
  validate({ query: collectionQuerySchema }),
  asyncHandler(collectionController.getCollections)
);

router.get(
  '/:id',
  validate({ params: collectionParamsSchema }),
  asyncHandler(collectionController.getCollectionById)
);

// Protected routes (Admin & Photographer)
router.use(authenticate);
router.use(authorize(['ADMIN', 'PHOTOGRAPHER']));

router.post(
  '/',
  validate({ body: createCollectionSchema }),
  asyncHandler(collectionController.createCollection)
);

router.patch(
  '/:id',
  validate({ params: collectionParamsSchema, body: updateCollectionSchema }),
  asyncHandler(collectionController.updateCollection)
);

router.delete(
  '/:id',
  validate({ params: collectionParamsSchema }),
  asyncHandler(collectionController.deleteCollection)
);

export default router;
