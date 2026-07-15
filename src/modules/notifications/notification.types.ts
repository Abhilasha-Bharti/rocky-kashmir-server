import { Document, Types } from 'mongoose';
import { NotificationType, NotificationChannel, NotificationStatus } from './notification.constants';

export interface INotificationMetadata {
  requestId?: string;
  triggeredBy?: Types.ObjectId;
  module?: string;
  ipAddress?: string;
  userAgent?: string;
}

export interface INotification {
  notificationNumber: string;
  type: NotificationType;
  channel: NotificationChannel;
  recipient: string;
  subject: string;
  template: string;
  templateVersion?: string;
  language?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  payload: Record<string, any>;
  status: NotificationStatus;
  provider?: string;
  sentAt?: Date;
  failureReason?: string;
  retryCount: number;
  idempotencyKey?: string;
  metadata?: INotificationMetadata;
  
  // Soft Delete
  isDeleted: boolean;
  deletedAt?: Date;
  deletedBy?: Types.ObjectId;
  
  // Audit
  createdBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface INotificationDocument extends INotification, Document {
  _id: Types.ObjectId;
}
