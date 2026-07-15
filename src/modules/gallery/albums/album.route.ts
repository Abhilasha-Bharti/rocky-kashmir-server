import { Router } from 'express';
import { albumController } from './album.controller';
import { asyncHandler } from '../../../core/handlers/async.handler';
import { authenticate } from '../../../middlewares/auth.middleware';
import { authorize } from '../../../middlewares/authorization.middleware';
import { validate } from '../../../middlewares/validation.middleware';
import { createAlbumSchema, updateAlbumSchema, verifyPasswordSchema } from './album.validation';

const router = Router();

// Public Routes
router.get('/', asyncHandler(albumController.listAlbums));
router.get('/:id', asyncHandler(albumController.getAlbumById));

router.post(
  '/:id/verify-password',
  validate(verifyPasswordSchema),
  asyncHandler(albumController.verifyPassword)
);

// Protected Routes (ADMIN, PHOTOGRAPHER)
router.use(authenticate, authorize(['ADMIN', 'PHOTOGRAPHER']));

router.post(
  '/',
  validate(createAlbumSchema),
  asyncHandler(albumController.createAlbum)
);

router.patch(
  '/:id',
  validate(updateAlbumSchema),
  asyncHandler(albumController.updateAlbum)
);

router.delete(
  '/:id',
  asyncHandler(albumController.deleteAlbum)
);

export default router;
