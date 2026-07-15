import { Router } from 'express';
import { bookingController } from './booking.controller';
import { asyncHandler } from '../../core/handlers/async.handler';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorize } from '../../middlewares/authorization.middleware';
import { validate } from '../../middlewares/validation.middleware';
import { 
  createBookingSchema, 
  updateBookingSchema, 
  updateBookingStatusSchema, 
  updatePaymentStatusSchema 
} from './booking.validation';

const router = Router();

// Public Routes (or potentially authenticated via a generic user token if logged in)
// The controller handles if req.user exists
router.post(
  '/',
  validate(createBookingSchema),
  asyncHandler(bookingController.createBooking)
);

// Protected Routes (ADMIN, CRM, OPERATIONS)
router.use(authenticate, authorize(['ADMIN', 'CRM', 'OPERATIONS']));

router.get('/', asyncHandler(bookingController.listBookings));
router.get('/:id', asyncHandler(bookingController.getBookingById));

router.patch(
  '/:id',
  validate(updateBookingSchema),
  asyncHandler(bookingController.updateBooking)
);

router.patch(
  '/:id/status',
  validate(updateBookingStatusSchema),
  asyncHandler(bookingController.updateBookingStatus)
);

router.patch(
  '/:id/payment',
  validate(updatePaymentStatusSchema),
  asyncHandler(bookingController.updatePaymentStatus)
);

router.delete(
  '/:id',
  asyncHandler(bookingController.deleteBooking)
);

export default router;
