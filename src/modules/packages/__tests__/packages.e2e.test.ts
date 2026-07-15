import request from 'supertest';
import { Types } from 'mongoose';
import { describe, it, expect, beforeAll, afterAll, beforeEach } from '@jest/globals';
import app from '../../../app';
import { PackageModel } from '../package.model';
import { PACKAGE_CONSTANTS } from '../package.constants';
import { User } from '../../auth/auth.model';
import { generateAccessToken } from '../../../utils/token.util';

describe('Packages API E2E', () => {
  let adminToken: string;
  let adminId: Types.ObjectId;

  beforeAll(async () => {
    await PackageModel.deleteMany({});
    await User.deleteMany({});

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin_packages@rockykashmir.com',
      password: 'Password123!',
      role: 'ADMIN',
      accountStatus: 'ACTIVE',
      emailVerified: true,
    });
    adminId = admin._id as Types.ObjectId;
    adminToken = generateAccessToken({ id: adminId.toString(), role: 'ADMIN', email: 'admin_packages@rockykashmir.com' });
  });

  afterAll(async () => {
    await PackageModel.deleteMany({});
  });

  beforeEach(async () => {
    await PackageModel.deleteMany({});
  });

  const validPackageData = {
    name: 'Kashmir Great Lakes Trek',
    shortDescription: 'A 7-day trek across the great lakes of Kashmir',
    description: 'Detailed description here with more than 50 characters so it passes the zod validation gracefully.',
    basePrice: 15000,
    duration: 7,
    days: 7,
    nights: 6,
    minGuests: 1,
    maxGuests: 15,
    location: 'Sonamarg, Kashmir',
    pickupPoint: 'Srinagar TRC',
    dropPoint: 'Srinagar TRC',
    difficulty: PACKAGE_CONSTANTS.DIFFICULTY.HARD,
    season: PACKAGE_CONSTANTS.SEASON.SUMMER,
  };

  describe('POST /api/v1/packages', () => {
    it('should create a package successfully (Admin)', async () => {
      const res = await request(app)
        .post('/api/v1/packages')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(validPackageData);

      expect(res.status).toBe(201);
      expect(res.body.status).toBe('success');
      expect(res.body.data).toHaveProperty('packageCode');
      expect(res.body.data.name).toBe(validPackageData.name);
      expect(res.body.data.slug).toBeDefined();
    });

    it('should reject if discountPrice > basePrice', async () => {
      const res = await request(app)
        .post('/api/v1/packages')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          ...validPackageData,
          basePrice: 10000,
          discountPrice: 15000,
        });

      expect(res.status).toBe(422);
    });

    it('should reject if minGuests > maxGuests', async () => {
      const res = await request(app)
        .post('/api/v1/packages')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          ...validPackageData,
          minGuests: 20,
          maxGuests: 15,
        });

      expect(res.status).toBe(422);
    });
  });

  describe('GET /api/v1/packages', () => {
    it('should return paginated packages', async () => {
      await request(app)
        .post('/api/v1/packages')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...validPackageData, status: PACKAGE_CONSTANTS.STATUS.ACTIVE });

      const res = await request(app).get('/api/v1/packages');

      expect(res.status).toBe(200);
      expect(res.body.data).toBeInstanceOf(Array);
      expect(res.body.meta.total).toBeGreaterThanOrEqual(1);
    });
  });

  describe('GET /api/v1/packages/search', () => {
    it('should search packages by keyword', async () => {
      await request(app)
        .post('/api/v1/packages')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          ...validPackageData,
          name: 'Gulmarg Skiing',
          status: PACKAGE_CONSTANTS.STATUS.ACTIVE
        });

      const res = await request(app).get('/api/v1/packages/search?search=Gulmarg');

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBe(1);
      expect(res.body.data[0].name).toBe('Gulmarg Skiing');
    });
  });

  describe('PATCH /api/v1/packages/:id', () => {
    it('should update package successfully', async () => {
      const createRes = await request(app)
        .post('/api/v1/packages')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(validPackageData);

      const packageId = createRes.body.data.id;

      const updateRes = await request(app)
        .patch(`/api/v1/packages/${packageId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ basePrice: 18000 });

      expect(updateRes.status).toBe(200);
      expect(updateRes.body.data.basePrice).toBe(18000);
    });
  });

  describe('DELETE /api/v1/packages/:id', () => {
    it('should soft delete package', async () => {
      const createRes = await request(app)
        .post('/api/v1/packages')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(validPackageData);

      const packageId = createRes.body.data.id;

      const delRes = await request(app)
        .delete(`/api/v1/packages/${packageId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(delRes.status).toBe(200);

      // Verify it's soft deleted
      const getRes = await request(app).get(`/api/v1/packages/${packageId}`);
      expect(getRes.status).toBe(404);
    });
  });
});
