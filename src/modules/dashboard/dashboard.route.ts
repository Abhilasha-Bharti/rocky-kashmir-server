import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorize } from '../../middlewares/authorization.middleware';
import { validate } from '../../middlewares/validation.middleware';
import { APP_CONSTANTS } from '../../shared/constants';
import * as dashboardController from './dashboard.controller';
import { dateRangeSchema } from './dashboard.validation';

const router = Router();

// Protect all dashboard routes
router.use(authenticate);
router.use(authorize([APP_CONSTANTS.ROLES.ADMIN]));
router.use(validate({ query: dateRangeSchema }));

router.get('/overview', dashboardController.getOverview);
router.get('/bookings', dashboardController.getBookings);
router.get('/payments', dashboardController.getPayments);
router.get('/crm', dashboardController.getCrm);
router.get('/reviews', dashboardController.getReviews);
router.get('/blogs', dashboardController.getBlogs);
router.get('/gallery', dashboardController.getGallery);
router.get('/notifications', dashboardController.getNotifications);

export default router;
