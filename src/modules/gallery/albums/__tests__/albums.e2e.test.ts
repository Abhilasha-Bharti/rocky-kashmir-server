import request from 'supertest';
import { Types } from 'mongoose';
import { describe, it, expect, beforeAll } from '@jest/globals';
import app from '../../../../app';

// Models
import { AlbumModel } from '../album.model';
import { CollectionModel } from '../../collections/collection.model';
import { CategoryModel } from '../../categories/category.model';
import { PhotoModel } from '../../photos/photo.model';
import { MediaModel } from '../../../media/media.model';
import { User } from '../../../auth/auth.model';

import { generateAccessToken } from '../../../../utils/token.util';

describe('Album API (E2E)', () => {
  let adminToken: string;
  let adminId: Types.ObjectId;
  let categoryId: string;
  let collectionId: string;
  let mediaId: string;
  let photoId: string;
  let albumId: string;

  beforeAll(async () => {
    // 1. Clean DB
    await AlbumModel.deleteMany({});
    await PhotoModel.deleteMany({});
    await CollectionModel.deleteMany({});
    await CategoryModel.deleteMany({});
    await MediaModel.deleteMany({});
    await User.deleteMany({});

    // 2. Setup Admin
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin_albums@rockykashmir.com',
      password: 'Password123!',
      role: 'ADMIN',
      accountStatus: 'ACTIVE',
      emailVerified: true,
    });
    adminId = admin._id as Types.ObjectId;
    adminToken = generateAccessToken({ id: adminId.toString(), role: 'ADMIN', email: 'admin_albums@rockykashmir.com' });

    // 3. Setup Category & Collection
    const category = await CategoryModel.create({
      name: 'Test Cat',
      slug: 'test-cat',
      createdBy: adminId,
      updatedBy: adminId,
    });
    categoryId = category._id.toString();

    const collection = await CollectionModel.create({
      name: 'Test Col',
      slug: 'test-col',
      category: categoryId,
      createdBy: adminId,
      updatedBy: adminId,
    });
    collectionId = collection._id.toString();

    // 4. Setup Media & Photo
    const media = await MediaModel.create({
      originalName: 'test.jpg',
      fileName: 'test.jpg',
      publicId: 'test1234',
      secureUrl: 'https://test.com/test.jpg',
      url: 'http://test.com/test.jpg',
      folder: 'test',
      format: 'jpg',
      mimeType: 'image/jpeg',
      width: 1920,
      height: 1080,
      aspectRatio: 1.77,
      bytes: 100000,
      uploadedBy: adminId,
      createdBy: adminId,
      updatedBy: adminId,
    });
    mediaId = media._id.toString();

    const photo = await PhotoModel.create({
      collectionId: collectionId,
      media: mediaId,
      name: 'Test Photo',
      slug: 'test-photo',
      createdBy: adminId,
      updatedBy: adminId,
    });
    photoId = photo._id.toString();
  });

  describe('POST /api/v1/gallery/albums', () => {
    it('should reject unauthenticated access', async () => {
      const res = await request(app).post('/api/v1/gallery/albums').send({ name: 'Album' });
      expect(res.status).toBe(401);
    });

    it('should reject album creation if PASSWORD_PROTECTED but no password provided', async () => {
      const res = await request(app)
        .post('/api/v1/gallery/albums')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Protected Album',
          visibility: 'PASSWORD_PROTECTED',
        });
      expect(res.status).toBe(422); // Validation failure
    });

    it('should create a valid album', async () => {
      const res = await request(app)
        .post('/api/v1/gallery/albums')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Summer Album',
          visibility: 'PRIVATE',
          collections: [collectionId],
          photos: [photoId],
        });
        
      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.slug).toBe('summer-album');
      expect(res.body.data.passwordHash).toBeUndefined(); // ensure select: false
      
      albumId = res.body.data._id;
    });

    it('should create a PASSWORD_PROTECTED album and hash password correctly', async () => {
      const res = await request(app)
        .post('/api/v1/gallery/albums')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Secure Album',
          visibility: 'PASSWORD_PROTECTED',
          password: 'MySecretPassword123!',
        });
        
      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.slug).toBe('secure-album');
      
      // Verify DB manually to check hash
      const doc = await AlbumModel.findById(res.body.data._id).select('+passwordHash');
      expect(doc?.passwordHash).toBeDefined();
      expect(doc?.passwordHash).not.toBe('MySecretPassword123!');
    });
  });

  describe('POST /api/v1/gallery/albums/:id/verify-password', () => {
    let secureAlbumId: string;

    beforeAll(async () => {
      const doc = await AlbumModel.findOne({ slug: 'secure-album' });
      secureAlbumId = doc!._id.toString();
    });

    it('should reject invalid passwords', async () => {
      const res = await request(app)
        .post(`/api/v1/gallery/albums/${secureAlbumId}/verify-password`)
        .send({ password: 'wrong' });
        
      expect(res.status).toBe(401);
    });

    it('should verify correct password', async () => {
      const res = await request(app)
        .post(`/api/v1/gallery/albums/${secureAlbumId}/verify-password`)
        .send({ password: 'MySecretPassword123!' });
        
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toBeDefined();
    });
  });

  describe('GET /api/v1/gallery/albums', () => {
    it('should list albums (public)', async () => {
      const res = await request(app).get('/api/v1/gallery/albums');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);
      expect(res.body.data[0].passwordHash).toBeUndefined();
    });
  });

  describe('PATCH /api/v1/gallery/albums/:id', () => {
    it('should update an album', async () => {
      const res = await request(app)
        .patch(`/api/v1/gallery/albums/${albumId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ title: 'Updated Title' });
        
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.title).toBe('Updated Title');
    });
  });

  describe('DELETE /api/v1/gallery/albums/:id', () => {
    it('should soft delete an album', async () => {
      const res = await request(app)
        .delete(`/api/v1/gallery/albums/${albumId}`)
        .set('Authorization', `Bearer ${adminToken}`);
        
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const doc = await AlbumModel.findById(albumId);
      expect(doc?.isDeleted).toBe(true);
    });
  });
});
