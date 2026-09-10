import { Router } from 'express';
import { authController } from './auth.controller';
import { asyncHandler } from '../../core/handlers/async.handler';
import { validate } from '../../middlewares/validation.middleware';
import { registerSchema, loginSchema } from './auth.validation';
import { authenticate } from '../../middlewares/auth.middleware';
import { authLimiter } from '../../middlewares/rate-limit.middleware';

const router = Router();

router.post('/register', authLimiter, validate({ body: registerSchema }), asyncHandler(authController.register));
router.post('/login', authLimiter, validate({ body: loginSchema }), asyncHandler(authController.login));
router.post('/logout', authenticate, asyncHandler(authController.logout));
router.post('/refresh', authLimiter, asyncHandler(authController.refreshToken));
router.get('/me', authenticate, asyncHandler(authController.getMe));

// Forgot / Reset password routes would go here in the future
router.post('/forgot-password', authLimiter, (req, res) => res.status(501).json({ message: 'Not Implemented' }));
router.post('/reset-password', authLimiter, (req, res) => res.status(501).json({ message: 'Not Implemented' }));

export default router;
