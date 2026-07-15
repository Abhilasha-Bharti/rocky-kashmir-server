import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from '@jest/globals';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../../../app';
import { User } from '../auth.model';
import { APP_CONSTANTS } from '../../../shared/constants';

let mongoServer: MongoMemoryServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  await User.deleteMany({});
});

describe('Authentication E2E Verification', () => {
  const validUser = {
    name: 'Test User',
    email: 'test@example.com',
    password: 'Password123!',
  };

  let accessToken: string;
  let authCookie: string;

  describe('1. Registration (/api/v1/auth/register)', () => {
    it('should register a new user successfully', async () => {
      const response = await request(app).post('/api/v1/auth/register').send(validUser);
      
      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user).toBeDefined();
      expect(response.body.data.user.email).toBe(validUser.email);
      expect(response.body.data.user.password).toBeUndefined(); // Ensure password not returned
      expect(response.headers['set-cookie']).toBeDefined(); // HTTP-Only Cookie verify
    });

    it('should fail registration with duplicate email', async () => {
      await request(app).post('/api/v1/auth/register').send(validUser);
      const response = await request(app).post('/api/v1/auth/register').send(validUser);
      
      expect(response.status).toBe(409);
      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('CONFLICT');
    });

    it('should fail registration with weak password', async () => {
      const response = await request(app).post('/api/v1/auth/register').send({
        ...validUser,
        password: 'weak',
      });
      
      expect(response.status).toBe(422);
      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });

    it('should securely hash password in DB', async () => {
      await request(app).post('/api/v1/auth/register').send(validUser);
      const userInDb = await User.findOne({ email: validUser.email }).select('+password');
      
      expect(userInDb).toBeDefined();
      expect(userInDb!.password).not.toBe(validUser.password); // Has been hashed
    });
  });

  describe('2. Login (/api/v1/auth/login)', () => {
    beforeEach(async () => {
      await request(app).post('/api/v1/auth/register').send(validUser);
    });

    it('should login successfully with valid credentials', async () => {
      const response = await request(app).post('/api/v1/auth/login').send({
        email: validUser.email,
        password: validUser.password,
      });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.accessToken).toBeDefined();
      
      // Verify Cookies
      const cookies = response.headers['set-cookie'] as unknown as string[];
      expect(cookies).toBeDefined();
      
      const hasAuthCookie = cookies.some(c => c.includes(APP_CONSTANTS.AUTH.TOKEN_COOKIE_NAME) && c.includes('HttpOnly'));
      const hasRefreshCookie = cookies.some(c => c.includes(APP_CONSTANTS.AUTH.REFRESH_COOKIE_NAME) && c.includes('HttpOnly'));
      
      expect(hasAuthCookie).toBe(true);
      expect(hasRefreshCookie).toBe(true);

      accessToken = response.body.data.accessToken;
      authCookie = (cookies as string[]).find(c => c.includes(APP_CONSTANTS.AUTH.TOKEN_COOKIE_NAME))!;
    });

    it('should fail login with incorrect password', async () => {
      const response = await request(app).post('/api/v1/auth/login').send({
        email: validUser.email,
        password: 'WrongPassword123!',
      });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.code).toBe('AUTHENTICATION_ERROR');
    });

    it('should fail login with non-existent email', async () => {
      const response = await request(app).post('/api/v1/auth/login').send({
        email: 'doesnotexist@example.com',
        password: validUser.password,
      });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    it('should fail login if account is blocked', async () => {
      await User.updateOne({ email: validUser.email }, { accountStatus: 'BLOCKED' });
      
      const response = await request(app).post('/api/v1/auth/login').send({
        email: validUser.email,
        password: validUser.password,
      });

      expect(response.status).toBe(401);
      expect(response.body.message).toContain('blocked');
    });
  });

  describe('3. Protected Route (/api/v1/auth/me)', () => {
    beforeEach(async () => {
      await request(app).post('/api/v1/auth/register').send(validUser);
      const res = await request(app).post('/api/v1/auth/login').send({
        email: validUser.email,
        password: validUser.password,
      });
      accessToken = res.body.data.accessToken;
      authCookie = (res.headers['set-cookie'] as unknown as string[]).find(c => c.includes(APP_CONSTANTS.AUTH.TOKEN_COOKIE_NAME))!;
    });

    it('should access protected route via Bearer Token', async () => {
      const response = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${accessToken}`);
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe(validUser.email);
    });

    it('should access protected route via HTTP-Only Cookie', async () => {
      const response = await request(app)
        .get('/api/v1/auth/me')
        .set('Cookie', authCookie);
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should reject access with missing token', async () => {
      const response = await request(app).get('/api/v1/auth/me');
      
      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    it('should reject access with invalid token', async () => {
      const response = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer invalid-token`);
      
      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });

  describe('4. Logout (/api/v1/auth/logout)', () => {
    beforeEach(async () => {
      await request(app).post('/api/v1/auth/register').send(validUser);
      const res = await request(app).post('/api/v1/auth/login').send({
        email: validUser.email,
        password: validUser.password,
      });
      authCookie = (res.headers['set-cookie'] as unknown as string[]).find(c => c.includes(APP_CONSTANTS.AUTH.TOKEN_COOKIE_NAME))!;
    });

    it('should logout and clear cookies successfully', async () => {
      const response = await request(app)
        .post('/api/v1/auth/logout')
        .set('Cookie', authCookie);
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      
      const cookies = response.headers['set-cookie'] as unknown as string[];
      expect(cookies).toBeDefined();
      
      // Check if cookies are effectively cleared by having an empty value or Expires in the past
      const hasAuthCookieClear = cookies.some(c => c.includes(`${APP_CONSTANTS.AUTH.TOKEN_COOKIE_NAME}=;`) || c.includes('Expires=Thu, 01 Jan 1970'));
      expect(hasAuthCookieClear).toBe(true);
    });
  });

});
