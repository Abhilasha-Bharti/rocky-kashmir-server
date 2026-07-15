import { z } from 'zod';
import { NOTIFICATION_CONSTANTS } from './notification.constants';

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ObjectId format');

export const CreateNotificationSchema = z.object({
  type: z.nativeEnum(NOTIFICATION_CONSTANTS.TYPE),
  channel: z.nativeEnum(NOTIFICATION_CONSTANTS.CHANNEL),
  recipient: z.string().min(1, 'Recipient is required'),
  subject: z.string().min(1, 'Subject is required'),
  template: z.string().min(1, 'Template is required'),
  payload: z.record(z.string(), z.any()).default({}),
  idempotencyKey: z.string().optional(),
});

export const NotificationIdParamsSchema = z.object({
  id: objectIdSchema,
});

export const NotificationListQuerySchema = z.object({
  page: z.string().regex(/^\d+$/).transform(Number).optional(),
  limit: z.string().regex(/^\d+$/).transform(Number).optional(),
  type: z.nativeEnum(NOTIFICATION_CONSTANTS.TYPE).optional(),
  status: z.nativeEnum(NOTIFICATION_CONSTANTS.STATUS).optional(),
  channel: z.nativeEnum(NOTIFICATION_CONSTANTS.CHANNEL).optional(),
  recipient: z.string().optional(),
});
