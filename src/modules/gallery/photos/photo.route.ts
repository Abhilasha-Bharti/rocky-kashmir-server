import { Router } from 'express';
import { photoController } from './photo.controller';
import { asyncHandler } from '../../../core/handlers/async.handler';
import { authenticate } from '../../../middlewares/auth.middleware';
import { authorize } from '../../../middlewares/authorization.middleware';
import { validate } from '../../../middlewares/validation.middleware';
import { createPhotoSchema, updatePhotoSchema } from './photo.validation';

const router = Router();

// Public Routes
router.get('/', asyncHandler(photoController.listPhotos));
router.get('/:id', asyncHandler(photoController.getPhotoById));

// Protected Routes (ADMIN, PHOTOGRAPHER)
router.use(authenticate, authorize(['ADMIN', 'PHOTOGRAPHER']));

router.post(
  '/',
  validate(createPhotoSchema),
  asyncHandler(photoController.createPhoto)
);

router.patch(
  '/:id',
  validate(updatePhotoSchema),
  asyncHandler(photoController.updatePhoto)
);

router.delete(
  '/:id',
  asyncHandler(photoController.deletePhoto)
);

export default router;
