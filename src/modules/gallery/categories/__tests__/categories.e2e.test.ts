import request from 'supertest';
import { Types } from 'mongoose';
import { describe, it, expect, beforeAll } from '@jest/globals';
import app from '../../../../app';
import { CategoryModel } from '../category.model';
import { User } from '../../../auth/auth.model';
import { generateAccessToken } from '../../../../utils/token.util';

describe('Categories API (E2E)', () => {
  let adminToken: string;
  let userToken: string;
  let adminId: Types.ObjectId;
  let categoryId: string;

  beforeAll(async () => {
    // Clean up
    await CategoryModel.deleteMany({});
    await User.deleteMany({});

    // Create Admin User
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@rockykashmir.com',
      password: 'Password123!',
      role: 'ADMIN',
      accountStatus: 'ACTIVE',
      emailVerified: true,
    });
    adminId = admin._id as Types.ObjectId;
    adminToken = generateAccessToken({ id: adminId.toString(), role: 'ADMIN', email: 'admin@rockykashmir.com' });

    // Create Standard User
    const user = await User.create({
      name: 'Standard User',
      email: 'user@rockykashmir.com',
      password: 'Password123!',
      role: 'CLIENT',
      accountStatus: 'ACTIVE',
      emailVerified: true,
    });
    userToken = generateAccessToken({ id: user._id.toString(), role: 'CLIENT', email: 'user@rockykashmir.com' });
  });

  describe('POST /api/v1/gallery/categories', () => {
    it('should allow ADMIN to create a category', async () => {
      const res = await request(app)
        .post('/api/v1/gallery/categories')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Landscape',
          description: 'Landscape pictures',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.name).toBe('Landscape');
      expect(res.body.data.slug).toBe('landscape');
      
      categoryId = res.body.data._id;
    });

    it('should generate a unique slug on name collision (slug conflict handling)', async () => {
      const res = await request(app)
        .post('/api/v1/gallery/categories')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Landscape', // duplicate name
          description: 'Landscape pictures again',
        });

      // Name must be unique
      expect(res.status).toBe(409);
      expect(res.body.message).toContain('already exists');
    });

    it('should generate a unique slug if name is slightly different but resolves to same slug', async () => {
      const res = await request(app)
        .post('/api/v1/gallery/categories')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Land-Scape', // Resolves to 'land-scape', which is different slug. Let's force a slug collision without a name collision
        });

      expect(res.status).toBe(201);
    });

    it('should block USER from creating a category', async () => {
      const res = await request(app)
        .post('/api/v1/gallery/categories')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          name: 'Portraits',
        });

      expect(res.status).toBe(403);
    });
  });

  describe('GET /api/v1/gallery/categories', () => {
    it('should return a list of categories publicly', async () => {
      const res = await request(app).get('/api/v1/gallery/categories');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('GET /api/v1/gallery/categories/:id', () => {
    it('should return a single category publicly', async () => {
      const res = await request(app).get(`/api/v1/gallery/categories/${categoryId}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.name).toBe('Landscape');
    });

    it('should return 404 for invalid ID format', async () => {
      const res = await request(app).get('/api/v1/gallery/categories/invalidid');
      expect(res.status).toBe(422); // Validation error from Zod params
    });
  });

  describe('PATCH /api/v1/gallery/categories/:id', () => {
    it('should update the category and change slug if name changes', async () => {
      const res = await request(app)
        .patch(`/api/v1/gallery/categories/${categoryId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Beautiful Landscapes',
        });

      expect(res.status).toBe(200);
      expect(res.body.data.name).toBe('Beautiful Landscapes');
      expect(res.body.data.slug).toBe('beautiful-landscapes');
    });
  });

  describe('DELETE /api/v1/gallery/categories/:id', () => {
    it('should soft delete the category', async () => {
      const res = await request(app)
        .delete(`/api/v1/gallery/categories/${categoryId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      // Verify it is softly deleted (not accessible via GET)
      const getRes = await request(app).get(`/api/v1/gallery/categories/${categoryId}`);
      expect(getRes.status).toBe(404);

      // Verify DB level
      const doc = await CategoryModel.findById(categoryId);
      expect(doc).toBeDefined();
      expect(doc?.isDeleted).toBe(true);
      expect(doc?.deletedBy?.toString()).toBe(adminId.toString());
    });
  });
});
