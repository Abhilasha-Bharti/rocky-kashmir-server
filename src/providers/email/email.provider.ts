import nodemailer from 'nodemailer';
import logger from '../../config/logger.config';

export interface EmailPayload {
  to: string;
  subject: string;
  html: string;
  text?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  attachments?: any[];
}

export class EmailProvider {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  async sendEmail(payload: EmailPayload): Promise<{ success: boolean; messageId?: string; error?: string }> {
    try {
      const info = await this.transporter.sendMail({
        from: process.env.SMTP_FROM || 'noreply@rockykashmir.com',
        to: payload.to,
        subject: payload.subject,
        html: payload.html,
        text: payload.text,
        attachments: payload.attachments,
      });

      logger.info({ messageId: info.messageId, to: payload.to }, 'Email sent successfully');
      
      return { success: true, messageId: info.messageId };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      logger.error({ err: error, to: payload.to }, 'Failed to send email');
      return { success: false, error: error.message || 'Unknown error' };
    }
  }
}
