import { Router } from 'express';
import * as NotificationController from './notification.controller';
import { validate } from '../../middlewares/validation.middleware';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorize } from '../../middlewares/authorization.middleware';
import { APP_CONSTANTS } from '../../shared/constants';
import { 
  CreateNotificationSchema, 
  NotificationIdParamsSchema, 
  NotificationListQuerySchema 
} from './notification.validation';

const router = Router();

// All notification routes are protected and restricted to ADMIN
router.use(authenticate);
router.use(authorize([APP_CONSTANTS.ROLES.ADMIN]));

router.post(
  '/',
  validate({ body: CreateNotificationSchema }),
  NotificationController.sendNotification
);

router.get(
  '/statistics',
  NotificationController.getStatistics
);

router.get(
  '/',
  validate({ query: NotificationListQuerySchema }),
  NotificationController.getAllNotifications
);

router.get(
  '/:id',
  validate({ params: NotificationIdParamsSchema }),
  NotificationController.getNotificationById
);

router.patch(
  '/:id/retry',
  validate({ params: NotificationIdParamsSchema }),
  NotificationController.retryNotification
);

router.patch(
  '/:id/cancel',
  validate({ params: NotificationIdParamsSchema }),
  NotificationController.cancelNotification
);

export const notificationRoutes = router;
