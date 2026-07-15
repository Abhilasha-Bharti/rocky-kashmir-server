import { Request, Response } from 'express';
import { NotificationService } from './notification.service';
import { asyncHandler } from '../../core/handlers/async.handler';
import { successResponse } from '../../core/response/response.handler';

const notificationService = new NotificationService();

export const sendNotification = asyncHandler(async (req: Request, res: Response) => {
  const notification = await notificationService.sendNotification(req.body, req.user?.id);
  successResponse({
    res,
    statusCode: 201,
    message: 'Notification queued successfully',
    data: notification
  });
});

export const retryNotification = asyncHandler(async (req: Request, res: Response) => {
  const notification = await notificationService.retryNotification(req.params.id as string, req.user!.id);
  successResponse({
    res,
    message: 'Notification retry initiated',
    data: notification
  });
});

export const cancelNotification = asyncHandler(async (req: Request, res: Response) => {
  const notification = await notificationService.cancelNotification(req.params.id as string, req.user!.id);
  successResponse({
    res,
    message: 'Notification cancelled successfully',
    data: notification
  });
});

export const getNotificationById = asyncHandler(async (req: Request, res: Response) => {
  const notification = await notificationService.getNotificationById(req.params.id as string);
  successResponse({
    res,
    message: 'Notification retrieved successfully',
    data: notification
  });
});

export const getAllNotifications = asyncHandler(async (req: Request, res: Response) => {
  const { page = 1, limit = 10, ...filter } = req.query;
  const result = await notificationService.getAllNotifications(filter, Number(page), Number(limit));
  
  successResponse({
    res,
    message: 'Notifications retrieved successfully',
    data: result.data,
    meta: result.meta
  });
});

export const getStatistics = asyncHandler(async (req: Request, res: Response) => {
  const stats = await notificationService.getStatistics();
  successResponse({
    res,
    message: 'Notification statistics retrieved successfully',
    data: stats
  });
});
