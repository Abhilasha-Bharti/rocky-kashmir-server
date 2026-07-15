import request from 'supertest';
import { Types } from 'mongoose';
import { describe, it, expect, beforeAll, afterAll, jest } from '@jest/globals';
import app from '../../../../app';
import { MediaModel } from '../media.model';
import { User } from '../../../auth/auth.model';
import { generateAccessToken } from '../../../../utils/token.util';
import { cloudinaryProvider } from '../../../../providers/cloudinary/cloudinary.provider';
// Mock the entire Cloudinary Provider
jest.mock('../../../../providers/cloudinary/cloudinary.provider', () => ({
  cloudinaryProvider: {
    uploadStream: jest.fn(),
    deleteResource: jest.fn(),
  },
}));

describe('Media API (E2E)', () => {
  let adminToken: string;
  let userToken: string;
  let adminId: Types.ObjectId;
  let mediaId: string;

  beforeAll(async () => {
    // Clean up DB
    await MediaModel.deleteMany({});
    await User.deleteMany({});

    // Create Admin User
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin_media@rockykashmir.com',
      password: 'Password123!',
      role: 'ADMIN',
      accountStatus: 'ACTIVE',
      emailVerified: true,
    });
    adminId = admin._id as Types.ObjectId;
    adminToken = generateAccessToken({ id: adminId.toString(), role: 'ADMIN', email: 'admin_media@rockykashmir.com' });

    // Create Standard Client User
    const user = await User.create({
      name: 'Standard User',
      email: 'user_media@rockykashmir.com',
      password: 'Password123!',
      role: 'CLIENT',
      accountStatus: 'ACTIVE',
      emailVerified: true,
    });
    userToken = generateAccessToken({ id: user._id.toString(), role: 'CLIENT', email: 'user_media@rockykashmir.com' });
  });

  afterAll(() => {
    jest.restoreAllMocks();
  });

  describe('POST /api/v1/media/upload', () => {
    it('should reject unauthorized users (no token)', async () => {
      const res = await request(app)
        .post('/api/v1/media/upload')
        .field('module', 'gallery')
        .attach('file', Buffer.from('fake-image-data'), 'test.jpg');
        
      expect(res.status).toBe(401);
    });

    it('should reject standard clients', async () => {
      const res = await request(app)
        .post('/api/v1/media/upload')
        .set('Authorization', `Bearer ${userToken}`)
        .field('module', 'gallery')
        .attach('file', Buffer.from('fake-image-data'), 'test.jpg');
        
      expect(res.status).toBe(403);
    });

    it('should reject upload if no file is provided', async () => {
      const res = await request(app)
        .post('/api/v1/media/upload')
        .set('Authorization', `Bearer ${adminToken}`)
        .field('module', 'gallery');
        
      expect(res.status).toBe(400); // Bad Request
    });

    it('should reject unsupported file types', async () => {
      const res = await request(app)
        .post('/api/v1/media/upload')
        .set('Authorization', `Bearer ${adminToken}`)
        .field('module', 'gallery')
        .attach('file', Buffer.from('fake-text-data'), { filename: 'test.txt', contentType: 'text/plain' });
        
      // Multer file filter throws 400
      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/Unsupported file format/);
    });

    it('should successfully upload an image for ADMIN and store metadata', async () => {
      // Setup mock behavior for upload
      (cloudinaryProvider.uploadStream as jest.Mock).mockResolvedValue({
        public_id: 'mock_public_id_123',
        secure_url: 'https://res.cloudinary.com/demo/image/upload/v1/mock_public_id_123.jpg',
        url: 'http://res.cloudinary.com/demo/image/upload/v1/mock_public_id_123.jpg',
        resource_type: 'image',
        format: 'jpg',
        bytes: 500000,
        width: 1920,
        height: 1080,
      });

      const res = await request(app)
        .post('/api/v1/media/upload')
        .set('Authorization', `Bearer ${adminToken}`)
        .field('module', 'gallery')
        .field('alt', 'Test Alt')
        .attach('file', Buffer.from('fake-image-data'), { filename: 'test.jpg', contentType: 'image/jpeg' });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.publicId).toBe('mock_public_id_123');
      expect(res.body.data.folder).toMatch(/rocky-kashmir\/gallery\/\d{4}\/\d{2}/);
      expect(res.body.data.alt).toBe('Test Alt');
      expect(res.body.data.aspectRatio).toBeCloseTo(1920 / 1080);
      
      mediaId = res.body.data._id; // save for next tests
    });
  });

  describe('GET /api/v1/media/:id', () => {
    it('should return media metadata for authorized user', async () => {
      const res = await request(app)
        .get(`/api/v1/media/${mediaId}`)
        .set('Authorization', `Bearer ${adminToken}`);
        
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data._id).toBe(mediaId);
      expect(res.body.data.originalName).toBe('test.jpg');
    });
  });

  describe('PATCH /api/v1/media/:id', () => {
    it('should update text metadata', async () => {
      const res = await request(app)
        .patch(`/api/v1/media/${mediaId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          caption: 'Updated Caption',
          tags: ['test', 'updated'],
        });
        
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.caption).toBe('Updated Caption');
      expect(res.body.data.tags).toContain('updated');
    });
  });

  describe('DELETE /api/v1/media/:id', () => {
    it('should soft delete the media and trigger cloudinary delete', async () => {
      // Mock cloudinary delete
      (cloudinaryProvider.deleteResource as jest.Mock).mockResolvedValue(true);

      const res = await request(app)
        .delete(`/api/v1/media/${mediaId}`)
        .set('Authorization', `Bearer ${adminToken}`);
        
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      // Verify cloudinaryProvider was called
      expect(cloudinaryProvider.deleteResource).toHaveBeenCalledWith('mock_public_id_123', 'image');

      // Verify DB soft delete
      const doc = await MediaModel.findById(mediaId);
      expect(doc?.isDeleted).toBe(true);
    });
  });
});
