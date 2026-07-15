import { describe, expect, beforeAll, afterAll, it, jest } from '@jest/globals';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../../../app';
import { generateAccessToken } from '../../../utils/token.util';
import { User } from '../../auth/auth.model';
import { NOTIFICATION_CONSTANTS } from '../notification.constants';
import { NotificationModel } from '../notification.model';

// Mock EmailProvider
jest.mock('../../../providers/email/email.provider', () => {
  return {
    EmailProvider: jest.fn().mockImplementation(() => {
      return {
        sendEmail: jest.fn().mockImplementation(async () => ({ success: true, messageId: 'mock-msg-id-123' }))
      };
    })
  };
});

describe('Notifications Module E2E', () => {
  let mongoServer: MongoMemoryServer;
  let adminToken: string;
  let adminId: string;
  let notificationId: string;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create({
      instance: {
        dbName: 'rocky-kashmir-test-notifications'
      }
    });
    const mongoUri = mongoServer.getUri();
    
    process.env.NODE_ENV = 'test';
    process.env.MONGODB_URI = mongoUri;
    process.env.JWT_SECRET = 'test_secret_key_for_jwt_auth';
    process.env.SMTP_HOST = 'smtp.test.com';
    process.env.SMTP_PORT = '587';
    
    await mongoose.connect(mongoUri);
    
    // Create admin user
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin.notifications@example.com',
      password: 'Password123!',
      role: 'ADMIN',
      emailVerified: true,
    });
    adminId = admin._id.toString();
    adminToken = generateAccessToken({ id: adminId, role: admin.role, email: admin.email });
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  it('should trigger a notification successfully', async () => {
    const response = await request(app)
      .post('/api/v1/notifications')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        type: NOTIFICATION_CONSTANTS.TYPE.SYSTEM,
        channel: NOTIFICATION_CONSTANTS.CHANNEL.EMAIL,
        recipient: 'test@example.com',
        subject: 'System Test Notification',
        template: 'welcome',
        payload: { name: 'Test User' },
        idempotencyKey: 'test-key-1'
      });
      
    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.notificationNumber).toBeDefined();
    notificationId = response.body.data._id;
  });

  it('should reject a duplicate request using idempotencyKey', async () => {
    const response = await request(app)
      .post('/api/v1/notifications')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        type: NOTIFICATION_CONSTANTS.TYPE.SYSTEM,
        channel: NOTIFICATION_CONSTANTS.CHANNEL.EMAIL,
        recipient: 'test@example.com',
        subject: 'System Test Notification',
        template: 'welcome',
        payload: { name: 'Test User' },
        idempotencyKey: 'test-key-1'
      });
      
    expect(response.status).toBe(409);
    expect(response.body.success).toBe(false);
  });

  it('should fetch all notifications (paginated)', async () => {
    const response = await request(app)
      .get('/api/v1/notifications?limit=10&page=1')
      .set('Authorization', `Bearer ${adminToken}`);
      
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(Array.isArray(response.body.data)).toBe(true);
    expect(response.body.data.length).toBeGreaterThanOrEqual(1);
  });

  it('should fetch a specific notification by ID', async () => {
    const response = await request(app)
      .get(`/api/v1/notifications/${notificationId}`)
      .set('Authorization', `Bearer ${adminToken}`);
      
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data._id).toBe(notificationId);
  });

  it('should reject cancellation of an already sent notification', async () => {
    // Manually force the notification to SENT state to avoid race conditions with background processing
    await NotificationModel.findByIdAndUpdate(notificationId, { status: 'SENT' });
    
    const response = await request(app)
      .patch(`/api/v1/notifications/${notificationId}/cancel`)
      .set('Authorization', `Bearer ${adminToken}`);
      
    expect(response.status).toBe(422); // ValidationError because already sent
    expect(response.body.success).toBe(false);
  });

  it('should fetch statistics', async () => {
    const response = await request(app)
      .get('/api/v1/notifications/statistics')
      .set('Authorization', `Bearer ${adminToken}`);
      
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(Array.isArray(response.body.data)).toBe(true);
  });
  
  it('should be able to cancel a pending notification', async () => {
    // Insert a dummy PENDING notification directly to DB
    const pendingNotif = await NotificationModel.create({
      notificationNumber: 'RK-NOTIFY-999999',
      type: NOTIFICATION_CONSTANTS.TYPE.SYSTEM,
      channel: NOTIFICATION_CONSTANTS.CHANNEL.EMAIL,
      recipient: 'test2@example.com',
      subject: 'Pending Notification',
      template: 'welcome',
      status: NOTIFICATION_CONSTANTS.STATUS.PENDING
    });
    
    const response = await request(app)
      .patch(`/api/v1/notifications/${pendingNotif._id}/cancel`)
      .set('Authorization', `Bearer ${adminToken}`);
      
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.status).toBe(NOTIFICATION_CONSTANTS.STATUS.CANCELLED);
  });
});
