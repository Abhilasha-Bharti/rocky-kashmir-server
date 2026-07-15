import { describe, expect, beforeAll, afterAll, it } from '@jest/globals';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../../../app';
import { generateAccessToken } from '../../../utils/token.util';
import { User } from '../../auth/auth.model';
import { BookingModel } from '../../bookings/booking.model';
import { PaymentModel } from '../../payments/payment.model';
import { LeadModel } from '../../crm/leads/lead.model';
import { ReviewModel } from '../../reviews/review.model';
import { BlogModel } from '../../blog/blog.model';
import { NotificationModel } from '../../notifications/notification.model';
import { AlbumModel } from '../../gallery/albums/album.model';
import { PhotoModel } from '../../gallery/photos/photo.model';
import { CategoryModel } from '../../gallery/categories/category.model';

describe('Dashboard Analytics Module E2E', () => {
  let mongoServer: MongoMemoryServer;
  let adminToken: string;
  let adminId: string;

  beforeAll(async () => {
    // Setup MongoDB Memory Server
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());

    // Create Admin User
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@dashboard.test',
      password: 'Password123!',
      role: 'ADMIN',
      isEmailVerified: true
    } as unknown as Record<string, unknown>);
    adminId = admin._id.toString();
    adminToken = generateAccessToken({ id: adminId, email: 'admin@dashboard.test', role: 'ADMIN' });

    // Seed Data
    const now = new Date();

    await BookingModel.collection.insertMany([
      { bookingNumber: 'B001', customerName: 'John', email: 'john@example.com', phone: '123', shootDate: new Date(now.getTime() + 86400000), bookingStatus: 'CONFIRMED', isDeleted: false, createdAt: now, updatedAt: now },
      { bookingNumber: 'B002', customerName: 'Jane', email: 'jane@example.com', phone: '123', shootDate: new Date(now.getTime() - 86400000), bookingStatus: 'COMPLETED', isDeleted: false, createdAt: now, updatedAt: now }
    ] as unknown as Record<string, unknown>[]);

    await PaymentModel.collection.insertMany([
      { paymentNumber: 'P001', paymentId: 'PAY_1', bookingId: new mongoose.Types.ObjectId(), amount: 1000, currency: 'INR', paymentStatus: 'COMPLETED', method: 'UPI', isDeleted: false, createdAt: now, updatedAt: now },
      { paymentNumber: 'P002', paymentId: 'PAY_2', bookingId: new mongoose.Types.ObjectId(), amount: 500, currency: 'INR', paymentStatus: 'PENDING', method: 'CARD', isDeleted: false, createdAt: now, updatedAt: now }
    ] as unknown as Record<string, unknown>[]);

    await LeadModel.collection.insertMany([
      { leadNumber: 'L001', name: 'Lead 1', email: 'lead1@example.com', phone: '123', source: 'WEBSITE', status: 'NEW', priority: 'HIGH', isDeleted: false, createdAt: now, updatedAt: now },
      { leadNumber: 'L002', name: 'Lead 2', email: 'lead2@example.com', phone: '123', source: 'INSTAGRAM', status: 'CONVERTED', priority: 'MEDIUM', isDeleted: false, createdAt: now, updatedAt: now }
    ] as unknown as Record<string, unknown>[]);

    await ReviewModel.collection.insertMany([
      { reviewNumber: 'R001', slug: 'rev-1', authorName: 'Rev 1', rating: 5, content: 'Great', status: 'APPROVED', isDeleted: false, createdAt: now, updatedAt: now },
      { reviewNumber: 'R002', slug: 'rev-2', authorName: 'Rev 2', rating: 4, content: 'Good', status: 'APPROVED', isDeleted: false, createdAt: now, updatedAt: now }
    ] as unknown as Record<string, unknown>[]);

    await BlogModel.collection.insertMany([
      { blogNumber: 'BG001', title: 'Blog 1', slug: 'blog-1', content: 'C', author: new mongoose.Types.ObjectId(adminId), status: 'PUBLISHED', viewCount: 100, likeCount: 10, isDeleted: false, createdAt: now, updatedAt: now },
      { blogNumber: 'BG002', title: 'Blog 2', slug: 'blog-2', content: 'C', author: new mongoose.Types.ObjectId(adminId), status: 'DRAFT', viewCount: 0, likeCount: 0, isDeleted: false, createdAt: now, updatedAt: now }
    ] as unknown as Record<string, unknown>[]);

    await NotificationModel.collection.insertMany([
      { notificationNumber: 'N001', type: 'EMAIL', channel: 'EMAIL', recipient: 'user@example.com', subject: 'Hi', content: 'Hi', status: 'SENT', isDeleted: false, createdAt: now, updatedAt: now }
    ] as unknown as Record<string, unknown>[]);

    const catId = new mongoose.Types.ObjectId();
    const albumId = new mongoose.Types.ObjectId();
    await CategoryModel.collection.insertMany([{ _id: catId, name: 'Cat 1', slug: 'cat-1', description: 'Desc', isDeleted: false, createdAt: now, updatedAt: now }]);
    await AlbumModel.collection.insertMany([{ _id: albumId, title: 'Alb 1', slug: 'alb-1', categoryId: catId, isDeleted: false, createdAt: now, updatedAt: now }]);
    await PhotoModel.collection.insertMany([{ albumId: albumId, url: 'http://img.com', format: 'JPG', sizeBytes: 1000, title: 'Img 1', isDeleted: false, createdAt: now, updatedAt: now }]);
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  it('should fetch overview metrics successfully', async () => {
    const response = await request(app)
      .get('/api/v1/dashboard/overview')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.totalBookings).toBe(2);
    expect(response.body.data.totalRevenue).toBe(1000);
    expect(response.body.data.totalLeads).toBe(2);
    expect(response.body.data.totalReviews).toBe(2);
    expect(response.body.data.totalBlogs).toBe(1); // Only PUBLISHED
  });

  it('should fetch bookings metrics successfully', async () => {
    const response = await request(app)
      .get('/api/v1/dashboard/bookings')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
    expect(response.body.data.statusDistribution.CONFIRMED).toBe(1);
    expect(response.body.data.statusDistribution.COMPLETED).toBe(1);
    expect(response.body.data.upcomingShoots).toBe(1);
    expect(response.body.data.recentBookings.length).toBe(2);
  });

  it('should fetch payment metrics successfully', async () => {
    const response = await request(app)
      .get('/api/v1/dashboard/payments')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
    expect(response.body.data.totalRevenue).toBe(1000);
    expect(response.body.data.pendingRevenue).toBe(500);
  });

  it('should fetch CRM metrics successfully', async () => {
    const response = await request(app)
      .get('/api/v1/dashboard/crm')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
    expect(response.body.data.totalLeads).toBe(2);
    expect(response.body.data.leadConversionRate).toBe(50);
  });

  it('should fetch review metrics successfully', async () => {
    const response = await request(app)
      .get('/api/v1/dashboard/reviews')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
    expect(response.body.data.totalReviews).toBe(2);
    expect(response.body.data.averageRating).toBe(4.5);
  });

  it('should fetch blog metrics successfully', async () => {
    const response = await request(app)
      .get('/api/v1/dashboard/blogs')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
    expect(response.body.data.totalBlogs).toBe(2);
    expect(response.body.data.publishedBlogs).toBe(1);
    expect(response.body.data.totalViews).toBe(100);
  });

  it('should fetch gallery metrics successfully', async () => {
    const response = await request(app)
      .get('/api/v1/dashboard/gallery')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
    expect(response.body.data.totalAlbums).toBe(1);
    expect(response.body.data.totalPhotos).toBe(1);
    expect(response.body.data.totalCategories).toBe(1);
  });

  it('should fetch notification metrics successfully', async () => {
    const response = await request(app)
      .get('/api/v1/dashboard/notifications')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
    expect(response.body.data.totalNotifications).toBe(1);
    expect(response.body.data.successRate).toBe(100);
  });

  it('should apply date filters correctly', async () => {
    const response = await request(app)
      .get('/api/v1/dashboard/overview?filter=today')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
    // Since data was created 'now', it should show up in today's filter
    expect(response.body.data.totalBookings).toBe(2);
  });

  it('should reject invalid date filters', async () => {
    const response = await request(app)
      .get('/api/v1/dashboard/overview?filter=invalid_filter')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.status).toBe(422); // Zod validation failure
  });

  it('should enforce authorization', async () => {
    const response = await request(app)
      .get('/api/v1/dashboard/overview');

    expect(response.status).toBe(401);
  });
});
