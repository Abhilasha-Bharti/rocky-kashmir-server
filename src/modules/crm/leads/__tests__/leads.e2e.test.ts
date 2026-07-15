import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../../../../app';
import { LeadModel } from '../lead.model';
import { CRM_CONSTANTS } from '../lead.constants';
import { User } from '../../../auth/auth.model';

describe('Leads E2E Tests', () => {
  let adminToken: string;
  let createdLeadId: string;
  let mongoServer: MongoMemoryServer;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);
    
    // Register as Admin first
    await User.create({
      name: 'Admin User',
      email: 'admin@rockykashmir.com',
      password: 'Password123!',
      role: 'ADMIN',
      emailVerified: true
    });
      
    // Login as Admin
    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'admin@rockykashmir.com',
        password: 'Password123!',
      });
    
    adminToken = loginRes.body.data.token;
  });

  afterAll(async () => {
    await LeadModel.deleteMany({});
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  describe('Public API - Lead Creation', () => {
    it('should create a lead successfully', async () => {
      const res = await request(app)
        .post('/api/v1/crm/leads')
        .send({
          firstName: 'Test',
          lastName: 'User',
          email: 'testlead@example.com',
          phone: '+919999999999',
          inquiryType: CRM_CONSTANTS.INQUIRY_TYPE.WEDDING,
          source: CRM_CONSTANTS.LEAD_SOURCE.WEBSITE,
          message: 'Looking for wedding photography',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.leadNumber).toBeDefined();
      expect(res.body.data.status).toBe(CRM_CONSTANTS.LEAD_STATUS.NEW);
      expect(res.body.data.isConverted).toBe(false);
      expect(res.body.data.timeline).toHaveLength(1); // Created action
      
      createdLeadId = res.body.data._id;
    });

    it('should reject duplicate active lead creation (Duplicate Detection)', async () => {
      const res = await request(app)
        .post('/api/v1/crm/leads')
        .send({
          firstName: 'Another',
          email: 'testlead@example.com', // Duplicate
          phone: '+918888888888',
          inquiryType: CRM_CONSTANTS.INQUIRY_TYPE.GENERAL,
          source: CRM_CONSTANTS.LEAD_SOURCE.OTHER,
        });

      expect(res.status).toBe(409); // Conflict
      expect(res.body.success).toBe(false);
    });
    
    it('should validate missing required fields', async () => {
      const res = await request(app)
        .post('/api/v1/crm/leads')
        .send({
          firstName: 'Test',
        });

      expect(res.status).toBe(400); // Validation error
    });
  });

  describe('Protected API - CRM Management', () => {
    it('should require authentication for GET /leads', async () => {
      const res = await request(app).get('/api/v1/crm/leads');
      expect(res.status).toBe(401);
    });

    it('should get all leads with pagination', async () => {
      const res = await request(app)
        .get('/api/v1/crm/leads?page=1&limit=10')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.leads).toBeInstanceOf(Array);
      expect(res.body.data.leads.length).toBeGreaterThan(0);
    });

    it('should update a lead', async () => {
      const res = await request(app)
        .patch(`/api/v1/crm/leads/${createdLeadId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          priority: CRM_CONSTANTS.LEAD_PRIORITY.HIGH
        });

      expect(res.status).toBe(200);
      expect(res.body.data.priority).toBe(CRM_CONSTANTS.LEAD_PRIORITY.HIGH);
      // Timeline length should be 2 now
      expect(res.body.data.timeline).toHaveLength(2);
    });

    it('should enforce status state machine constraints', async () => {
      // NEW -> COMPLETED is not allowed
      const res = await request(app)
        .patch(`/api/v1/crm/leads/${createdLeadId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          status: CRM_CONSTANTS.LEAD_STATUS.COMPLETED
        });

      expect(res.status).toBe(400); // Validation Error
    });

    it('should allow valid status transitions', async () => {
      // NEW -> CONTACTED
      const res = await request(app)
        .patch(`/api/v1/crm/leads/${createdLeadId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          status: CRM_CONSTANTS.LEAD_STATUS.CONTACTED
        });

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe(CRM_CONSTANTS.LEAD_STATUS.CONTACTED);
      expect(res.body.data.lastContactedAt).toBeDefined();
    });

    it('should add a note to a lead', async () => {
      const res = await request(app)
        .post(`/api/v1/crm/leads/${createdLeadId}/notes`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          note: 'Called the client, waiting for response.',
          private: true
        });

      expect(res.status).toBe(200);
      expect(res.body.data.notes).toHaveLength(1);
      expect(res.body.data.notes[0].note).toBe('Called the client, waiting for response.');
    });

    it('should explicitly convert a lead', async () => {
      const res = await request(app)
        .post(`/api/v1/crm/leads/${createdLeadId}/convert`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({});

      expect(res.status).toBe(200);
      expect(res.body.data.isConverted).toBe(true);
      expect(res.body.data.convertedAt).toBeDefined();
    });
    
    it('should not convert an already converted lead', async () => {
      const res = await request(app)
        .post(`/api/v1/crm/leads/${createdLeadId}/convert`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({});

      expect(res.status).toBe(400);
    });

    it('should get dashboard statistics', async () => {
      const res = await request(app)
        .get(`/api/v1/crm/leads/statistics`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.totalLeads).toBeDefined();
      expect(res.body.data.byStatus).toBeDefined();
    });

    it('should soft delete a lead', async () => {
      const res = await request(app)
        .delete(`/api/v1/crm/leads/${createdLeadId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);

      // Verify it's no longer returned in GET /leads
      const getRes = await request(app)
        .get(`/api/v1/crm/leads/${createdLeadId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(getRes.status).toBe(404);
    });
  });
});
