export const NotificationSchemas = {
  Notification: {
    type: 'object',
    properties: {
      _id: { type: 'string' },
      notificationNumber: { type: 'string' },
      type: { type: 'string' },
      channel: { type: 'string' },
      recipient: { type: 'string' },
      subject: { type: 'string' },
      template: { type: 'string' },
      status: { type: 'string' },
      createdAt: { type: 'string', format: 'date-time' },
      updatedAt: { type: 'string', format: 'date-time' }
    }
  },
  CreateNotificationRequest: {
    type: 'object',
    required: ['type', 'channel', 'recipient', 'subject', 'template'],
    properties: {
      type: { type: 'string' },
      channel: { type: 'string' },
      recipient: { type: 'string' },
      subject: { type: 'string' },
      template: { type: 'string' },
      payload: { type: 'object' },
      idempotencyKey: { type: 'string' }
    }
  }
};
