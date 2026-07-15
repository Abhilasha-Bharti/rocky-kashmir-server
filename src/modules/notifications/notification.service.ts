import mongoose, { Types } from 'mongoose';
import { INotificationDocument, INotification } from './notification.types';
import { NotificationRepository } from './notification.repository';
import { EmailProvider } from '../../providers/email/email.provider';
import { TemplateProvider } from '../../providers/email/template.provider';
import { NOTIFICATION_CONSTANTS } from './notification.constants';
import { NotFoundError, ValidationError } from '../../core/errors/custom.error';

export class NotificationService {
  private repository: NotificationRepository;
  private emailProvider: EmailProvider;
  private templateProvider: TemplateProvider;

  constructor() {
    this.repository = new NotificationRepository();
    this.emailProvider = new EmailProvider();
    this.templateProvider = new TemplateProvider();
  }

  async sendNotification(
    data: Partial<INotification>,
    userId?: string
  ): Promise<INotificationDocument> {
    // 1. Generate notification number
    const notificationNumber = await this.repository.getNextNotificationNumber();

    // 2. Persist as PENDING
    const notification = await this.repository.create({
      ...data,
      notificationNumber,
      status: NOTIFICATION_CONSTANTS.STATUS.PENDING,
      createdBy: userId ? new Types.ObjectId(userId) : undefined,
    });

    // 3. Queue Architecture Ready: 
    // In the future, we could publish this notification ID to BullMQ here.
    // For now, we process immediately in-line.
    await this.processNotification(notification._id.toString());

    return this.repository.findById(notification._id.toString()) as Promise<INotificationDocument>;
  }

  private async processNotification(id: string): Promise<void> {
    const notification = await this.repository.findById(id);
    if (!notification) return;

    try {
      await this.repository.updateStatus(id, NOTIFICATION_CONSTANTS.STATUS.PROCESSING);

      // Render Template
      const htmlContent = await this.templateProvider.renderTemplate(
        notification.template,
        notification.payload || {}
      );

      // Send based on channel
      if (notification.channel === NOTIFICATION_CONSTANTS.CHANNEL.EMAIL) {
        const result = await this.emailProvider.sendEmail({
          to: notification.recipient,
          subject: notification.subject,
          html: htmlContent,
        });

        if (result.success) {
          await this.repository.updateStatus(id, NOTIFICATION_CONSTANTS.STATUS.SENT, {
            sentAt: new Date(),
            provider: 'SMTP'
          });
        } else {
          throw new Error(result.error);
        }
      } else {
        // Future: SMS, Push
        throw new Error(`Channel ${notification.channel} not implemented yet.`);
      }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      const retryCount = (notification.retryCount || 0) + 1;
      await this.repository.updateStatus(id, NOTIFICATION_CONSTANTS.STATUS.FAILED, {
        failureReason: error.message,
        retryCount
      });
    }
  }

  async retryNotification(id: string, userId: string): Promise<INotificationDocument> {
    const notification = await this.repository.findById(id);
    if (!notification) {
      throw new NotFoundError('Notification not found');
    }

    if (notification.status === NOTIFICATION_CONSTANTS.STATUS.SENT) {
      throw new ValidationError('Notification already sent');
    }
    
    if (notification.status === NOTIFICATION_CONSTANTS.STATUS.CANCELLED) {
      throw new ValidationError('Cannot retry a cancelled notification');
    }

    // Set back to PENDING to retry processing
    await this.repository.updateStatus(id, NOTIFICATION_CONSTANTS.STATUS.PENDING, {
      updatedBy: new Types.ObjectId(userId)
    });

    // Fire and forget processing (queue architecture ready)
    this.processNotification(id).catch(() => {});

    return this.repository.findById(id) as Promise<INotificationDocument>;
  }

  async cancelNotification(id: string, userId: string): Promise<INotificationDocument> {
    const notification = await this.repository.findById(id);
    if (!notification) {
      throw new NotFoundError('Notification not found');
    }

    if (notification.status === NOTIFICATION_CONSTANTS.STATUS.SENT) {
      throw new ValidationError('Cannot cancel an already sent notification');
    }

    const updated = await this.repository.updateStatus(id, NOTIFICATION_CONSTANTS.STATUS.CANCELLED, {
      updatedBy: new Types.ObjectId(userId)
    });

    return updated!;
  }

  async getNotificationById(id: string): Promise<INotificationDocument> {
    const notification = await this.repository.findById(id);
    if (!notification) {
      throw new NotFoundError('Notification not found');
    }
    return notification;
  }

  async getAllNotifications(filter: Record<string, unknown>, page: number, limit: number) {
    return this.repository.findAllPaginated(filter, page, limit);
  }

  async getStatistics() {
    return this.repository.getStatistics();
  }
}
