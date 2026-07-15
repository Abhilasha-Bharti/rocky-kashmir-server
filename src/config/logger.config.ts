import pino from 'pino';
import { env } from './env.config';

const isDev = env.NODE_ENV === 'development';

const logger = pino({
  level: isDev ? 'debug' : 'info',
  redact: [
    'req.headers.authorization',
    'req.headers.cookie',
    'req.body.password',
    'req.body.confirmPassword',
    'req.body.token',
    'req.body.refreshToken',
    'req.body.otp',
    'req.body.verificationCode',
    'req.body.secret',
    'req.body.apiKey'
  ],
  transport: isDev
    ? {
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'SYS:standard',
        },
      }
    : undefined,
});

export default logger;
