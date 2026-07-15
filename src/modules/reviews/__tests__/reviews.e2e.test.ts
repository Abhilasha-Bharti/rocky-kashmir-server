import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Application } from 'express';
import { describe, expect, beforeAll, afterAll, it, beforeEach } from '@jest/globals';
import app from '../../../app';
import { User } from '../../auth/auth.model';
import { SharedCounterModel } from '../../common/counter/counter.model';
import { REVIEW_CONSTANTS } from '../review.constants';
import { ReviewModel } from '../review.model';
import { MediaModel } from '../../media/media.model'; // Register Media model for .populate('images')
import { generateAccessToken } from '../../../utils/token.util';

let mongoServer: MongoMemoryServer;
let adminToken: string;
let adminUserId: string;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create({
    instance: {
      dbName: 'rocky-kashmir-test-reviews'
    }
  });
  const mongoUri = mongoServer.getUri();
  
  // Set testing environment variable
  process.env.NODE_ENV = 'test';
  process.env.MONGODB_URI = mongoUri;
  process.env.JWT_SECRET = 'test_secret_key_for_jwt_auth';
  
  await mongoose.connect(mongoUri);
  
  // Create an ADMIN user and generate token
  const adminUser = new User({
    name: 'Admin User',
    email: 'admin@rockykashmir.com',
    password: 'Password123!',
    role: 'ADMIN',
    emailVerified: true,
  });
  await adminUser.save();
  adminUserId = adminUser._id.toString();
  
  adminToken = generateAccessToken({ id: adminUserId, role: 'ADMIN', email: 'admin@rockykashmir.com' });
}, 30000); // 30s timeout for MongoMemoryServer

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  await ReviewModel.deleteMany({});
  await SharedCounterModel.deleteMany({});
});

describe('Reviews E2E', () => {
  
  const getValidReviewPayload = () => ({
    customerName: 'John Doe',
    customerEmail: 'john@example.com',
    customerPhone: '9876543210',
    rating: 5,
    title: 'Amazing Experience',
    message: 'The photoshoot was absolutely wonderful. Highly recommended!',
    reviewType: 'PHOTOSHOOT',
    source: 'WEBSITE'
  });

  describe('Public API', () => {
    it('should create a review successfully', async () => {
      const res = await request(app)
        .post('/api/v1/reviews')
        .send(getValidReviewPayload())
        .expect(201);
        
      expect(res.body.success).toBe(true);
      expect(res.body.data.reviewNumber).toMatch(/^RK-REV-\d{6}$/);
      expect(res.body.data.slug).toBe(`john-doe-${res.body.data.reviewNumber.toLowerCase()}`);
      expect(res.body.data.status).toBe(REVIEW_CONSTANTS.STATUS.PENDING);
      expect(res.body.data.timeline.length).toBe(1);
      expect(res.body.data.timeline[0].action).toBe(REVIEW_CONSTANTS.TIMELINE_ACTION.CREATED);
    });

    it('should prevent duplicate active reviews for the same email', async () => {
      await request(app).post('/api/v1/reviews').send(getValidReviewPayload()).expect(201);
      
      const res = await request(app)
        .post('/api/v1/reviews')
        .send(getValidReviewPayload())
        .expect(409);
        
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/already exists/i);
    });

    it('should fetch only APPROVED, non-hidden public reviews', async () => {
      // Create a pending review
      const res1 = await request(app).post('/api/v1/reviews').send(getValidReviewPayload());
      const reviewId = res1.body.data._id;
      
      // Attempt to fetch public reviews, should be empty
      const fetch1 = await request(app).get('/api/v1/reviews').expect(200);
      expect(fetch1.body.data.length).toBe(0);
      
      // Admin approves
      await request(app)
        .patch(`/api/v1/reviews/${reviewId}/approve`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
        
      // Fetch public reviews, should have 1
      const fetch2 = await request(app).get('/api/v1/reviews').expect(200);
      expect(fetch2.body.data.length).toBe(1);
    });
  });

  describe('Protected API (Moderation)', () => {
    let reviewId: string;

    beforeEach(async () => {
      const res = await request(app).post('/api/v1/reviews').send(getValidReviewPayload());
      reviewId = res.body.data._id;
    });

    it('should allow admin to approve a review', async () => {
      const res = await request(app)
        .patch(`/api/v1/reviews/${reviewId}/approve`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
        
      expect(res.body.data.status).toBe(REVIEW_CONSTANTS.STATUS.APPROVED);
      expect(res.body.data.timeline[1].action).toBe(REVIEW_CONSTANTS.TIMELINE_ACTION.APPROVED);
    });

    it('should allow admin to feature an approved review', async () => {
      await request(app)
        .patch(`/api/v1/reviews/${reviewId}/approve`)
        .set('Authorization', `Bearer ${adminToken}`);
        
      const res = await request(app)
        .patch(`/api/v1/reviews/${reviewId}/feature`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
        
      expect(res.body.data.featured).toBe(true);
      expect(res.body.data.timeline[2].action).toBe(REVIEW_CONSTANTS.TIMELINE_ACTION.FEATURED);
    });

    it('should prevent featuring a rejected review', async () => {
      await request(app)
        .patch(`/api/v1/reviews/${reviewId}/reject`)
        .set('Authorization', `Bearer ${adminToken}`);
        
      await request(app)
        .patch(`/api/v1/reviews/${reviewId}/feature`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(422); // Validation error
    });

    it('should mark a review as spam', async () => {
      const res = await request(app)
        .patch(`/api/v1/reviews/${reviewId}/spam`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ reason: 'Contains inappropriate links', score: 95 })
        .expect(200);
        
      expect(res.body.data.isSpam).toBe(true);
      expect(res.body.data.status).toBe(REVIEW_CONSTANTS.STATUS.REJECTED);
      expect(res.body.data.spamScore).toBe(95);
      expect(res.body.data.timeline[1].action).toBe(REVIEW_CONSTANTS.TIMELINE_ACTION.SPAM_MARKED);
    });
    
    it('should allow admin to reply to a review', async () => {
      const replyMessage = 'Thank you for your kind words!';
      const res = await request(app)
        .patch(`/api/v1/reviews/${reviewId}/reply`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ reply: replyMessage })
        .expect(200);
        
      expect(res.body.data.adminReply).toBe(replyMessage);
      expect(res.body.data.timeline[1].action).toBe(REVIEW_CONSTANTS.TIMELINE_ACTION.REPLY_ADDED);
    });
  });

  describe('Statistics', () => {
    it('should return aggregated statistics', async () => {
      // Create some reviews
      await request(app).post('/api/v1/reviews').send({ ...getValidReviewPayload(), customerEmail: 'test1@test.com' });
      await request(app).post('/api/v1/reviews').send({ ...getValidReviewPayload(), customerEmail: 'test2@test.com' });
      
      const res = await request(app).get('/api/v1/reviews/statistics/public').expect(200);
      
      expect(res.body.data.overview.totalReviews).toBe(2);
      expect(res.body.data.overview.pending).toBe(2);
      expect(res.body.data.typeDistribution.length).toBeGreaterThan(0);
      expect(res.body.data.sourceDistribution.length).toBeGreaterThan(0);
    });
  });

  describe('Validation', () => {
    it('should fail creation with rating out of bounds', async () => {
      await request(app)
        .post('/api/v1/reviews')
        .send({ ...getValidReviewPayload(), rating: 6 })
        .expect(422);
    });
    
    it('should fail creation if missing required fields', async () => {
      await request(app)
        .post('/api/v1/reviews')
        .send({ rating: 5, message: 'Good' })
        .expect(422); // Missing customerName, customerEmail
    });
  });
});
