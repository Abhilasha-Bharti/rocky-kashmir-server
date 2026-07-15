import { describe, expect, beforeAll, afterAll, it, beforeEach } from '@jest/globals';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../../../app';
import { generateAccessToken } from '../../../utils/token.util';
import { BlogModel } from '../blog.model';
import { User } from '../../auth/auth.model';
import { MediaModel } from '../../media/media.model';
import { BLOG_CONSTANTS } from '../blog.constants';

describe('Blog CMS E2E', () => {
  let mongoServer: MongoMemoryServer;
  let adminToken: string;
  let adminId: string;
  let mediaId: string;
  let blogId: string;
  let blogSlug: string;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create({
      instance: {
        dbName: 'rocky-kashmir-test-blogs'
      }
    });
    const mongoUri = mongoServer.getUri();
    
    process.env.NODE_ENV = 'test';
    process.env.MONGODB_URI = mongoUri;
    process.env.JWT_SECRET = 'test_secret_key_for_jwt_auth';
    
    await mongoose.connect(mongoUri);
    
    // Create admin user
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin.blog@example.com',
      password: 'Password123!',
      role: 'ADMIN',
      emailVerified: true,
    });
    adminId = admin._id.toString();
    adminToken = generateAccessToken({ id: adminId, role: admin.role, email: admin.email });
    
    // Create mock media
    const media = await MediaModel.create({
      fileName: 'test-blog.jpg',
      originalName: 'test-blog.jpg',
      publicId: 'test/test-blog',
      secureUrl: 'https://test.com/test-blog.jpg',
      url: 'https://test.com/test-blog.jpg',
      folder: 'test',
      format: 'jpg',
      mimeType: 'image/jpeg',
      width: 800,
      height: 600,
      aspectRatio: 1.33,
      size: '1024 KB',
      bytes: 1024000,
      uploadedBy: admin._id,
      createdBy: admin._id,
      updatedBy: admin._id,
    });
    mediaId = media._id.toString();
  }, 30000);

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  describe('Protected API (Admin)', () => {
    it('should create a DRAFT blog successfully', async () => {
      const res = await request(app)
        .post('/api/v1/blogs')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          title: 'My First Blog Post',
          content: 'This is the content of the blog. It has enough words to be valid. '.repeat(10),
          category: BLOG_CONSTANTS.CATEGORY.PHOTOGRAPHY,
          featuredImage: 'https://test.com/featured.jpg',
          seo: {
            metaTitle: 'My First Blog SEO Title',
            metaDescription: 'This is the SEO description.',
          }
        })
        .expect(201);
        
      expect(res.body.success).toBe(true);
      expect(res.body.data.blogNumber).toMatch(/^RK-BLOG-\d{6}$/);
      expect(res.body.data.slug).toContain('my-first-blog-post');
      expect(res.body.data.status).toBe(BLOG_CONSTANTS.STATUS.DRAFT);
      expect(res.body.data.readingTime).toBeGreaterThan(0);
      
      blogId = res.body.data._id || res.body.data.id;
      blogSlug = res.body.data.slug;
    });

    it('should prevent publishing if requirements are missing', async () => {
      const incompleteRes = await request(app)
        .post('/api/v1/blogs')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          title: 'Incomplete Blog',
          content: 'This is the content of the blog. It has enough words to be valid. '.repeat(10),
        })
        .expect(201);

      await request(app)
        .patch(`/api/v1/blogs/${incompleteRes.body.data._id || incompleteRes.body.data.id}/publish`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(422); // Validation error from service
    });

    it('should update a blog successfully', async () => {
      const res = await request(app)
        .patch(`/api/v1/blogs/${blogId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          excerpt: 'This is a short excerpt.',
          tags: ['wedding', 'kashmir']
        })
        .expect(200);

      expect(res.body.data.excerpt).toBe('This is a short excerpt.');
      expect(res.body.data.tags).toContain('wedding');
    });

    it('should maintain slug history when slug is updated', async () => {
      const res = await request(app)
        .patch(`/api/v1/blogs/${blogId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          slug: 'my-updated-blog-slug'
        })
        .expect(200);

      expect(res.body.data.slug).toBe('my-updated-blog-slug');
      expect(res.body.data.slugHistory).toContain(blogSlug);
      expect(res.body.data.slugHistory).toContain('my-updated-blog-slug');
      
      blogSlug = 'my-updated-blog-slug'; // Update reference for public fetch
    });

    it('should publish a blog successfully', async () => {
      const res = await request(app)
        .patch(`/api/v1/blogs/${blogId}/publish`)
        .set('Authorization', `Bearer ${adminToken}`);
        
      if (res.status !== 200) {
        console.error('Publish failed:', res.body);
      }
      
      expect(res.status).toBe(200);

      expect(res.body.data.status).toBe(BLOG_CONSTANTS.STATUS.PUBLISHED);
      expect(res.body.data.publishedAt).toBeDefined();
    });

    it('should feature a published blog', async () => {
      const res = await request(app)
        .patch(`/api/v1/blogs/${blogId}/feature`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ featured: true })
        .expect(200);

      expect(res.body.data.featured).toBe(true);
    });

    it('should archive a published blog', async () => {
      const res = await request(app)
        .patch(`/api/v1/blogs/${blogId}/archive`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(res.body.data.status).toBe(BLOG_CONSTANTS.STATUS.ARCHIVED);
      expect(res.body.data.archivedAt).toBeDefined();
      expect(res.body.data.featured).toBe(false); // Should automatically unfeature
    });

    it('should re-publish an archived blog', async () => {
      const res = await request(app)
        .patch(`/api/v1/blogs/${blogId}/publish`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(res.body.data.status).toBe(BLOG_CONSTANTS.STATUS.PUBLISHED);
    });
    
    it('should retrieve blog statistics', async () => {
      const res = await request(app)
        .get('/api/v1/blogs/admin/statistics')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
        
      expect(res.body.data.totalBlogs).toBeGreaterThanOrEqual(1);
    });
  });

  describe('Public API', () => {
    it('should fetch all published blogs', async () => {
      const res = await request(app)
        .get('/api/v1/blogs')
        .expect(200);

      expect(res.body.data.length).toBeGreaterThan(0);
      expect(res.body.data[0].status).toBe(BLOG_CONSTANTS.STATUS.PUBLISHED);
    });

    it('should fetch a blog by slug and increment views', async () => {
      const initialRes = await request(app)
        .get(`/api/v1/blogs/slug/${blogSlug}`)
        .expect(200);
        
      const initialViews = initialRes.body.data.views;
      
      const secondRes = await request(app)
        .get(`/api/v1/blogs/slug/${blogSlug}`)
        .expect(200);
        
      expect(secondRes.body.data.views).toBeGreaterThan(initialViews);
    });
    
    it('should allow liking a blog', async () => {
      await request(app)
        .patch(`/api/v1/blogs/${blogId}/like`)
        .expect(200);
        
      const res = await request(app)
        .get(`/api/v1/blogs/slug/${blogSlug}`)
        .expect(200);
        
      expect(res.body.data.likes).toBeGreaterThan(0);
    });

    it('should search blogs by text', async () => {
      const res = await request(app)
        .get('/api/v1/blogs/search?q=First')
        .expect(200);

      expect(res.body.data.length).toBeGreaterThan(0);
    });
  });
  
  describe('Validation & Soft Delete', () => {
    it('should fail creation if validation fails', async () => {
      await request(app)
        .post('/api/v1/blogs')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          title: 'a', // Too short
          content: 'short' // Too short
        })
        .expect(422);
    });

    it('should soft delete a blog', async () => {
      await request(app)
        .delete(`/api/v1/blogs/${blogId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(204);

      // Should not be retrievable publicly
      await request(app)
        .get(`/api/v1/blogs/slug/${blogSlug}`)
        .expect(404);
    });
  });
});
