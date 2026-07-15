import { Router } from 'express';
import { packageController } from './package.controller';
import { packageValidation } from './package.validation';
import { validate } from '../../middlewares/validation.middleware';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorize } from '../../middlewares/authorization.middleware';
import { APP_CONSTANTS } from '../../shared/constants';

const router = Router();

// Public routes
router.get('/', packageController.getPackages);
router.get('/search', packageController.getPackages); // Reusing getPackages which handles ?search=
router.get('/featured', packageController.getFeaturedPackages);
router.get('/popular', packageController.getPopularPackages);
router.get(
  '/:id',
  validate(packageValidation.getPackageId),
  packageController.getPackage
);

// Protected routes
router.use(authenticate);
router.use(authorize([APP_CONSTANTS.ROLES.ADMIN]));

router.post(
  '/',
  validate(packageValidation.createPackage),
  packageController.createPackage
);

router.patch(
  '/:id',
  validate(packageValidation.updatePackage),
  packageController.updatePackage
);

router.delete(
  '/:id',
  validate(packageValidation.getPackageId),
  packageController.deletePackage
);

export const packageRoutes = router;
