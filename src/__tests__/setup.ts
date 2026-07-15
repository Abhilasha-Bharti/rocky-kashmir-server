import { jest, beforeAll, afterAll } from '@jest/globals';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongoServer: MongoMemoryServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterAll(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (mongoServer) {
    await mongoServer.stop();
  }
  jest.clearAllMocks();
});

// Mock Cloudinary
jest.mock('cloudinary', () => {
  return {
    v2: {
      config: jest.fn(),
      uploader: {
        upload_stream: jest.fn().mockImplementation((options: unknown, callback: unknown) => {
          if (typeof callback === 'function') callback(null, {
            secure_url: 'https://res.cloudinary.com/test/image/upload/v1/test/test-image.jpg',
            public_id: 'test/test-image',
            format: 'jpg',
            width: 800,
            height: 600,
            bytes: 1024000
          });
          return { end: jest.fn() };
        }),
        destroy: jest.fn().mockResolvedValue({ result: 'ok' } as never)
      },
      url: jest.fn().mockReturnValue('https://res.cloudinary.com/test/image/upload/v1/test/test-image.jpg' as never)
    }
  };
});

// Mock Razorpay
jest.mock('razorpay', () => {
  return jest.fn().mockImplementation(() => {
    return {
      orders: {
        create: jest.fn().mockResolvedValue({
          id: 'order_test_12345',
          entity: 'order',
          amount: 500000,
          currency: 'INR',
          receipt: 'rcpt_123',
          status: 'created',
          attempts: 0,
          created_at: Math.floor(Date.now() / 1000)
        } as never),
        fetch: jest.fn().mockResolvedValue({
          id: 'order_test_12345',
          status: 'paid'
        } as never)
      },
      payments: {
        fetch: jest.fn().mockResolvedValue({
          id: 'pay_test_12345',
          entity: 'payment',
          amount: 500000,
          currency: 'INR',
          status: 'captured',
          order_id: 'order_test_12345',
          method: 'upi'
        } as never)
      }
    };
  });
});

// Mock Nodemailer
jest.mock('nodemailer', () => {
  return {
    createTransport: jest.fn().mockReturnValue({
      sendMail: jest.fn().mockResolvedValue({ messageId: 'test-message-id' } as never),
      verify: jest.fn().mockResolvedValue(true as never)
    } as never)
  };
});


