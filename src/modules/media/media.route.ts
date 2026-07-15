import { Router } from 'express';
import { mediaController } from './media.controller';
import { asyncHandler } from '../../core/handlers/async.handler';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorize } from '../../middlewares/authorization.middleware';
import { uploadMiddleware } from './media.middleware';

const router = Router();

// Base authorization for all media mutations and views (as per directive)
// GET may remain protected for now.
router.use(authenticate, authorize(['ADMIN', 'PHOTOGRAPHER']));

// POST /api/v1/media/upload
router.post(
  '/upload',
  uploadMiddleware.single('file'), // Multer parses multipart/form-data and puts file in req.file, fields in req.body
  asyncHandler(mediaController.uploadMedia)
);

// GET /api/v1/media/:id
router.get(
  '/:id',
  asyncHandler(mediaController.getMediaById)
);

// PATCH /api/v1/media/:id
router.patch(
  '/:id',
  asyncHandler(mediaController.updateMedia)
);

// DELETE /api/v1/media/:id
router.delete(
  '/:id',
  asyncHandler(mediaController.deleteMedia)
);

export default router;
