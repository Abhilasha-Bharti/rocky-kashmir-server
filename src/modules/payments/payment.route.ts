import { Router } from 'express';
import { paymentController } from './payment.controller';
import { paymentValidation } from './payment.validation';
import { validate } from '../../middlewares/validation.middleware';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorize } from '../../middlewares/authorization.middleware';
import { APP_CONSTANTS } from '../../shared/constants';

const router = Router();

// Public Webhook (Authorized by Signature internally)
router.post(
  '/webhook',
  validate(paymentValidation.webhook),
  paymentController.webhook
);

// Protected routes (Customer & Admin)
router.use(authenticate);

router.post(
  '/create-order',
  validate(paymentValidation.createOrder),
  paymentController.createOrder
);

router.post(
  '/verify',
  validate(paymentValidation.verifyPayment),
  paymentController.verifyPayment
);

router.get(
  '/booking/:bookingId',
  validate(paymentValidation.getPaymentByBooking),
  paymentController.getPaymentByBooking
);

// Admin / Operations Routes
router.use(authorize([
  APP_CONSTANTS.ROLES.ADMIN,
  APP_CONSTANTS.ROLES.ADMIN,
  'ACCOUNTANT' // Assuming Accountant role string here
]));

router.get('/', paymentController.getPayments);

router.get(
  '/:id',
  validate(paymentValidation.getPayment),
  paymentController.getPayment
);

router.post(
  '/refund',
  validate(paymentValidation.refundPayment),
  paymentController.refundPayment
);

export const paymentRoutes = router;
