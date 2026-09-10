import express, { Application } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import pinoHttp from 'pino-http';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import { env } from './config/env.config';
import logger from './config/logger.config';

import { requestIdMiddleware } from './middlewares/request-id.middleware';
import { errorMiddleware } from './middlewares/error.middleware';
import { notFoundMiddleware } from './middlewares/not-found.middleware';
import { sanitize } from './middlewares/sanitize.middleware';

import swaggerUi from 'swagger-ui-express';
import { openApiSpec } from './docs/openapi';

import apiV1Routes from './routes/index';
import { getHealthStatus } from './controllers/health.controller';
import { blogRoutes } from './modules/blog';
import { notificationRoutes } from './modules/notifications';
import { dashboardRoutes } from './modules/dashboard';

const app: Application = express();

// 1. Request ID
app.use(requestIdMiddleware);

// 2. Pino HTTP Logger
app.use(
  pinoHttp({
    logger,
    customProps: (req) => ({ reqId: req.id }),
    autoLogging: env.NODE_ENV !== 'test',
  })
);

if (env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// 3. Helmet
app.use(helmet());

// 4. CORS
app.use(
  cors({
    origin: [env.FRONTEND_URL, env.ADMIN_URL],
    credentials: true,
  })
);

// 5. Compression
app.use(compression());

// 6. Cookie Parser
app.use(cookieParser());

// 6.5 Sanitize against NoSQL Injection
app.use(sanitize);

// 7. express.json()
app.use(express.json({ limit: '1mb' }));

// 8. express.urlencoded()
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// 9. Rate Limiter
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again after 15 minutes.',
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', limiter);

// Health check (root level as well as /api/v1/)
app.get('/health', getHealthStatus);

// Swagger API Documentation
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openApiSpec, {
  explorer: true,
  customSiteTitle: 'Rocky Kashmir API Documentation',
}));

// 10. API Routes
app.use('/api/v1', apiV1Routes);
app.use('/api/v1/blogs', blogRoutes);
app.use('/api/v1/notifications', notificationRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);

// 11. 404 Middleware
app.use(notFoundMiddleware);

// 12. Global Error Middleware
app.use(errorMiddleware);

export default app;
