import request from 'supertest';
import { Types } from 'mongoose';
import { describe, it, expect, beforeAll } from '@jest/globals';
import app from '../../../app';

// Models
import { BookingModel } from '../booking.model';
import { User } from '../../auth/auth.model';

import { generateAccessToken } from '../../../utils/token.util';

describe('Booking API (E2E)', () => {
  let adminToken: string;
  let adminId: Types.ObjectId;
  let bookingId: string;

  const today = new Date();
  const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
  const pastDate = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

  beforeAll(async () => {
    // 1. Clean DB
    await BookingModel.deleteMany({});
    await User.deleteMany({});

    // 2. Setup Admin
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin_bookings@rockykashmir.com',
      password: 'Password123!',
      role: 'ADMIN',
      accountStatus: 'ACTIVE',
      emailVerified: true,
    });
    adminId = admin._id as Types.ObjectId;
    adminToken = generateAccessToken({ id: adminId.toString(), role: 'ADMIN', email: 'admin_bookings@rockykashmir.com' });
  });

  describe('POST /api/v1/bookings', () => {
    it('should create a valid booking (Public)', async () => {
      const res = await request(app)
        .post('/api/v1/bookings')
        .send({
          customerName: 'John Doe',
          email: 'john@example.com',
          phone: '+1234567890',
          country: 'USA',
          packageName: '7 Days Paradise',
          travelDate: today.toISOString(),
          returnDate: nextWeek.toISOString(),
          adults: 2,
          subtotal: 1000,
          totalAmount: 1000,
        });
        
      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.bookingNumber).toMatch(/^RK-\d{8}-\d{4}$/);
      expect(res.body.data.paymentStatus).toBe('PENDING');
      
      bookingId = res.body.data._id;
    });

    it('should reject invalid dates (return before travel)', async () => {
      const res = await request(app)
        .post('/api/v1/bookings')
        .send({
          customerName: 'Jane Doe',
          email: 'jane@example.com',
          phone: '+1234567890',
          country: 'USA',
          packageName: '7 Days Paradise',
          travelDate: nextWeek.toISOString(),
          returnDate: today.toISOString(), // Invalid
          adults: 1,
          subtotal: 500,
          totalAmount: 500,
        });
        
      expect(res.status).toBe(400); // Validation failure
    });

    it('should reject past travel dates in service logic', async () => {
      const res = await request(app)
        .post('/api/v1/bookings')
        .send({
          customerName: 'Past Doe',
          email: 'past@example.com',
          phone: '+1234567890',
          country: 'USA',
          packageName: '7 Days Paradise',
          travelDate: pastDate.toISOString(), // Past date
          returnDate: today.toISOString(),
          adults: 1,
          subtotal: 500,
          totalAmount: 500,
        });
        
      expect(res.status).toBe(400); // Service throw
      expect(res.body.message).toMatch(/cannot be in the past/);
    });
  });

  describe('GET /api/v1/bookings', () => {
    it('should list bookings (ADMIN)', async () => {
      const res = await request(app)
        .get('/api/v1/bookings')
        .set('Authorization', `Bearer ${adminToken}`);
        
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);
      expect(res.body.data[0].customerName).toBe('John Doe');
    });

    it('should reject unauthenticated access', async () => {
      const res = await request(app).get('/api/v1/bookings');
      expect(res.status).toBe(401);
    });
  });

  describe('PATCH /api/v1/bookings/:id', () => {
    it('should update booking details', async () => {
      const res = await request(app)
        .patch(`/api/v1/bookings/${bookingId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ adults: 3, totalAmount: 1500 });
        
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.adults).toBe(3);
    });
  });

  describe('PATCH /api/v1/bookings/:id/status', () => {
    it('should update booking status', async () => {
      const res = await request(app)
        .patch(`/api/v1/bookings/${bookingId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ bookingStatus: 'CONFIRMED' });
        
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.bookingStatus).toBe('CONFIRMED');
    });
  });

  describe('PATCH /api/v1/bookings/:id/payment', () => {
    it('should update payment status and details', async () => {
      const res = await request(app)
        .patch(`/api/v1/bookings/${bookingId}/payment`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ 
          paymentStatus: 'PAID',
          paymentMethod: 'ONLINE',
          paymentId: 'stripe_12345'
        });
        
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.paymentStatus).toBe('PAID');
      expect(res.body.data.paymentMethod).toBe('ONLINE');
    });
  });

  describe('DELETE /api/v1/bookings/:id', () => {
    it('should soft delete a booking', async () => {
      const res = await request(app)
        .delete(`/api/v1/bookings/${bookingId}`)
        .set('Authorization', `Bearer ${adminToken}`);
        
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const doc = await BookingModel.findById(bookingId);
      expect(doc?.isDeleted).toBe(true);
    });
  });
});
