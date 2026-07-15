import request from 'supertest';
import { Types } from 'mongoose';
import { describe, it, expect, beforeAll } from '@jest/globals';
import app from '../../../../app';

// Models
import { PhotoModel } from '../photo.model';
import { CollectionModel } from '../../collections/collection.model';
import { CategoryModel } from '../../categories/category.model';
import { MediaModel } from '../../../media/media.model';
import { User } from '../../../auth/auth.model';

import { generateAccessToken } from '../../../../utils/token.util';

describe('Photo API (E2E)', () => {
  let adminToken: string;
  let adminId: Types.ObjectId;
  let categoryId: string;
  let collectionId: string;
  let mediaId: string;
  let photoId: string;

  beforeAll(async () => {
    // 1. Clean DB
    await PhotoModel.deleteMany({});
    await CollectionModel.deleteMany({});
    await CategoryModel.deleteMany({});
    await MediaModel.deleteMany({});
    await User.deleteMany({});

    // 2. Setup Admin
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin_photos@rockykashmir.com',
      password: 'Password123!',
      role: 'ADMIN',
      accountStatus: 'ACTIVE',
      emailVerified: true,
    });
    adminId = admin._id as Types.ObjectId;
    adminToken = generateAccessToken({ id: adminId.toString(), role: 'ADMIN', email: 'admin_photos@rockykashmir.com' });

    // 3. Setup Category
    const category = await CategoryModel.create({
      name: 'Weddings',
      slug: 'weddings',
      createdBy: adminId,
      updatedBy: adminId,
    });
    categoryId = category._id.toString();

    // 4. Setup Collection
    const collection = await CollectionModel.create({
      name: 'Summer Wedding',
      slug: 'summer-wedding',
      category: categoryId,
      createdBy: adminId,
      updatedBy: adminId,
    });
    collectionId = collection._id.toString();

    // 5. Setup Media
    const media = await MediaModel.create({
      originalName: 'test.jpg',
      fileName: 'test1234.jpg',
      publicId: 'rocky-kashmir/gallery/test1234',
      secureUrl: 'https://cloudinary.com/test.jpg',
      url: 'http://cloudinary.com/test.jpg',
      folder: 'rocky-kashmir/gallery',
      format: 'jpg',
      mimeType: 'image/jpeg',
      width: 1920,
      height: 1080,
      aspectRatio: 1.7778,
      bytes: 100000,
      uploadedBy: adminId,
      createdBy: adminId,
      updatedBy: adminId,
    });
    mediaId = media._id.toString();
  });

  describe('POST /api/v1/gallery/photos', () => {
    it('should create a new photo', async () => {
      const res = await request(app)
        .post('/api/v1/gallery/photos')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          collectionId: collectionId,
          media: mediaId,
          name: 'Bride Portrait',
          alt: 'A beautiful bride',
          status: 'PUBLISHED',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.slug).toBe('bride-portrait');
      expect(res.body.data.isPublished).toBe(true);
      
      photoId = res.body.data._id;
    });

    it('should resolve slug collisions automatically', async () => {
      const res = await request(app)
        .post('/api/v1/gallery/photos')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          collectionId: collectionId,
          media: mediaId,
          name: 'Bride Portrait',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.slug).toBe('bride-portrait-2');
    });

    it('should return 400 if collection is invalid/missing', async () => {
      const res = await request(app)
        .post('/api/v1/gallery/photos')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          collectionId: new Types.ObjectId().toString(),
          media: mediaId,
          name: 'Random Photo',
        });

      expect(res.status).toBe(404);
      expect(res.body.message).toMatch(/Collection not found/);
    });
  });

  describe('GET /api/v1/gallery/photos', () => {
    it('should list photos (public)', async () => {
      const res = await request(app).get('/api/v1/gallery/photos');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);
      // Ensure populated
      expect(res.body.data[0].collectionId.name).toBe('Summer Wedding');
      expect(res.body.data[0].media.secureUrl).toBe('https://cloudinary.com/test.jpg');
    });
  });

  describe('PATCH /api/v1/gallery/photos/:id', () => {
    it('should update a photo', async () => {
      const res = await request(app)
        .patch(`/api/v1/gallery/photos/${photoId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          title: 'Updated Bride Portrait',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.title).toBe('Updated Bride Portrait');
    });
  });

  describe('DELETE /api/v1/gallery/photos/:id', () => {
    it('should soft delete a photo', async () => {
      const res = await request(app)
        .delete(`/api/v1/gallery/photos/${photoId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const doc = await PhotoModel.findById(photoId);
      expect(doc?.isDeleted).toBe(true);
    });
  });
});
