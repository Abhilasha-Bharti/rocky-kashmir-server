import mongoose, { Schema } from 'mongoose';
import { INotificationDocument } from './notification.types';
import { NOTIFICATION_CONSTANTS } from './notification.constants';

const NotificationMetadataSchema = new Schema({
  requestId: { type: String, trim: true },
  triggeredBy: { type: Schema.Types.ObjectId, ref: 'User' },
  module: { type: String, trim: true },
  ipAddress: { type: String, trim: true },
  userAgent: { type: String, trim: true }
}, { _id: false });

const NotificationSchema = new Schema<INotificationDocument>({
  notificationNumber: { type: String, required: true, unique: true, index: true },
  type: { 
    type: String, 
    enum: Object.values(NOTIFICATION_CONSTANTS.TYPE), 
    required: true 
  },
  channel: { 
    type: String, 
    enum: Object.values(NOTIFICATION_CONSTANTS.CHANNEL), 
    required: true 
  },
  recipient: { type: String, required: true, trim: true },
  subject: { type: String, required: true, trim: true },
  template: { type: String, required: true, trim: true },
  templateVersion: { type: String, trim: true, default: '1.0' },
  language: { type: String, trim: true, default: 'en' },
  payload: { type: Schema.Types.Mixed, default: {} },
  
  status: { 
    type: String, 
    enum: Object.values(NOTIFICATION_CONSTANTS.STATUS), 
    default: NOTIFICATION_CONSTANTS.STATUS.PENDING,
    index: true
  },
  provider: { type: String, trim: true },
  sentAt: { type: Date },
  failureReason: { type: String },
  retryCount: { type: Number, default: 0 },
  idempotencyKey: { type: String, sparse: true, unique: true, index: true },
  
  metadata: { type: NotificationMetadataSchema, default: () => ({}) },
  
  isDeleted: { type: Boolean, default: false },
  deletedAt: { type: Date },
  deletedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  
  createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  updatedBy: { type: Schema.Types.ObjectId, ref: 'User' }
}, {
  timestamps: true,
});

// Indexes for common queries
NotificationSchema.index({ recipient: 1, createdAt: -1 });
NotificationSchema.index({ type: 1, status: 1 });

export const NotificationModel = mongoose.model<INotificationDocument>('Notification', NotificationSchema);
