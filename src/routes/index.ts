import { Router } from 'express';
import healthRoute from './health.route';

import { authRoutes } from '../modules/auth';
import { userRoutes } from '../modules/users';
import { categoryRoutes } from '../modules/gallery/categories';
import { collectionRoutes } from '../modules/gallery/collections';
import { albumRoutes } from '../modules/gallery/albums';
import { photoRoutes } from '../modules/gallery/photos';
import { bookingRoutes } from '../modules/bookings';
import { packageRoutes } from '../modules/packages';
import { paymentRoutes } from '../modules/payments';
import { mediaRoutes } from '../modules/media';
import { leadRoutes } from '../modules/crm/leads';
import { reviewRoutes } from '../modules/reviews';
import { blogRoutes } from '../modules/blog';

const router = Router();

// Mount all v1 routes
router.use('/health', healthRoute);
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/gallery/categories', categoryRoutes);
router.use('/gallery/collections', collectionRoutes);
router.use('/gallery/albums', albumRoutes);
router.use('/gallery/photos', photoRoutes);
router.use('/bookings', bookingRoutes);
router.use('/packages', packageRoutes);
router.use('/payments', paymentRoutes);
router.use('/media', mediaRoutes);
router.use('/crm/leads', leadRoutes);
router.use('/reviews', reviewRoutes);
router.use('/blogs', blogRoutes);

export default router;
