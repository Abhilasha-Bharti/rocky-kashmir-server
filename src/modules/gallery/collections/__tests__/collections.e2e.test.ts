import request from 'supertest';
import { Types } from 'mongoose';
import { describe, it, expect, beforeAll } from '@jest/globals';
import app from '../../../../app';
import { CollectionModel } from '../collection.model';
import { CategoryModel } from '../../categories/category.model';
import { User } from '../../../auth/auth.model';
import { generateAccessToken } from '../../../../utils/token.util';

describe('Collections API (E2E)', () => {
  let adminToken: string;
  let userToken: string;
  let adminId: Types.ObjectId;
  let categoryId: string;
  let collectionId: string;

  beforeAll(async () => {
    // Clean up
    await CollectionModel.deleteMany({});
    await CategoryModel.deleteMany({});
    await User.deleteMany({});

    // Create Admin User
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin_coll@rockykashmir.com',
      password: 'Password123!',
      role: 'ADMIN',
      accountStatus: 'ACTIVE',
      emailVerified: true,
    });
    adminId = admin._id as Types.ObjectId;
    adminToken = generateAccessToken({ id: adminId.toString(), role: 'ADMIN', email: 'admin_coll@rockykashmir.com' });

    // Create Standard User
    const user = await User.create({
      name: 'Standard User',
      email: 'user_coll@rockykashmir.com',
      password: 'Password123!',
      role: 'CLIENT',
      accountStatus: 'ACTIVE',
      emailVerified: true,
    });
    userToken = generateAccessToken({ id: user._id.toString(), role: 'CLIENT', email: 'user_coll@rockykashmir.com' });

    // Create a base Category
    const category = await CategoryModel.create({
      name: 'Wedding',
      slug: 'wedding',
      createdBy: adminId,
      updatedBy: adminId,
    });
    categoryId = category._id.toString();
  });

  describe('POST /api/v1/gallery/collections', () => {
    it('should block USER from creating a collection', async () => {
      const res = await request(app)
        .post('/api/v1/gallery/collections')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          category: categoryId,
          name: 'My Collection',
        });

      expect(res.status).toBe(403);
    });

    it('should throw validation error if category ID format is invalid', async () => {
      const res = await request(app)
        .post('/api/v1/gallery/collections')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          category: 'invalid',
          name: 'My Collection',
        });

      expect(res.status).toBe(422);
    });

    it('should throw validation error if category does not exist', async () => {
      const fakeId = new Types.ObjectId().toString();
      const res = await request(app)
        .post('/api/v1/gallery/collections')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          category: fakeId,
          name: 'My Collection',
        });

      expect(res.status).toBe(422);
      expect(res.body.errors[0].field).toBe('category');
    });

    it('should allow ADMIN to create a collection', async () => {
      const res = await request(app)
        .post('/api/v1/gallery/collections')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          category: categoryId,
          name: 'Kashmir Weddings 2024',
          status: 'PUBLISHED',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.name).toBe('Kashmir Weddings 2024');
      expect(res.body.data.slug).toBe('kashmir-weddings-2024');
      expect(res.body.data.isPublished).toBe(true);
      
      collectionId = res.body.data._id;
    });

    it('should handle slug collisions by appending a number', async () => {
      const res = await request(app)
        .post('/api/v1/gallery/collections')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          category: categoryId,
          name: 'Kashmir Weddings 2024', // duplicate name triggers same base slug
        });

      expect(res.status).toBe(201);
      expect(res.body.data.slug).toBe('kashmir-weddings-2024-2');
    });
  });

  describe('GET /api/v1/gallery/collections', () => {
    it('should return a list of collections publicly with category populated', async () => {
      const res = await request(app).get('/api/v1/gallery/collections');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
      
      // Ensure category is populated
      expect(res.body.data[0].category.name).toBe('Wedding');
    });
  });

  describe('GET /api/v1/gallery/collections/:id', () => {
    it('should return a single collection publicly', async () => {
      const res = await request(app).get(`/api/v1/gallery/collections/${collectionId}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.name).toBe('Kashmir Weddings 2024');
      expect(res.body.data.category.name).toBe('Wedding'); // check populated
    });
  });

  describe('PATCH /api/v1/gallery/collections/:id', () => {
    it('should update the collection and sync isPublished if status changes', async () => {
      const res = await request(app)
        .patch(`/api/v1/gallery/collections/${collectionId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          status: 'DRAFT',
        });

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('DRAFT');
      expect(res.body.data.isPublished).toBe(false); // synced
    });

    it('should regenerate slug if name changes', async () => {
      const res = await request(app)
        .patch(`/api/v1/gallery/collections/${collectionId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Kashmir Weddings 2025',
        });

      expect(res.status).toBe(200);
      expect(res.body.data.slug).toBe('kashmir-weddings-2025');
    });
  });

  describe('DELETE /api/v1/gallery/collections/:id', () => {
    it('should soft delete the collection', async () => {
      const res = await request(app)
        .delete(`/api/v1/gallery/collections/${collectionId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      // Verify it is softly deleted (not accessible via GET)
      const getRes = await request(app).get(`/api/v1/gallery/collections/${collectionId}`);
      expect(getRes.status).toBe(404);

      // Verify DB level
      const doc = await CollectionModel.findById(collectionId);
      expect(doc).toBeDefined();
      expect(doc?.isDeleted).toBe(true);
      expect(doc?.deletedBy?.toString()).toBe(adminId.toString());
    });
  });
});
