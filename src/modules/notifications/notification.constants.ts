export const NOTIFICATION_CONSTANTS = {
  TYPE: {
    BOOKING: 'BOOKING',
    PAYMENT: 'PAYMENT',
    LEAD: 'LEAD',
    REVIEW: 'REVIEW',
    BLOG: 'BLOG',
    AUTH: 'AUTH',
    SYSTEM: 'SYSTEM',
    CONTACT: 'CONTACT',
  },
  CHANNEL: {
    EMAIL: 'EMAIL',
    SMS: 'SMS',
    WHATSAPP: 'WHATSAPP',
    PUSH: 'PUSH',
  },
  STATUS: {
    PENDING: 'PENDING',
    PROCESSING: 'PROCESSING',
    SENT: 'SENT',
    FAILED: 'FAILED',
    CANCELLED: 'CANCELLED',
  },
} as const;

export type NotificationType = typeof NOTIFICATION_CONSTANTS.TYPE[keyof typeof NOTIFICATION_CONSTANTS.TYPE];
export type NotificationChannel = typeof NOTIFICATION_CONSTANTS.CHANNEL[keyof typeof NOTIFICATION_CONSTANTS.CHANNEL];
export type NotificationStatus = typeof NOTIFICATION_CONSTANTS.STATUS[keyof typeof NOTIFICATION_CONSTANTS.STATUS];
