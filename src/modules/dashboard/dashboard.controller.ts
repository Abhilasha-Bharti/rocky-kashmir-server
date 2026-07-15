import { Request, Response } from 'express';
import { DashboardService } from './dashboard.service';
import { successResponse } from '../../core/response/response.handler';
import { asyncHandler } from '../../core/handlers/async.handler';

const dashboardService = new DashboardService();

export const getOverview = asyncHandler(async (req: Request, res: Response) => {
  const data = await dashboardService.getOverview(req.query);
  successResponse({ res, data, message: 'Overview metrics retrieved successfully' });
});

export const getBookings = asyncHandler(async (req: Request, res: Response) => {
  const data = await dashboardService.getBookings(req.query);
  successResponse({ res, data, message: 'Booking metrics retrieved successfully' });
});

export const getPayments = asyncHandler(async (req: Request, res: Response) => {
  const data = await dashboardService.getPayments(req.query);
  successResponse({ res, data, message: 'Payment metrics retrieved successfully' });
});

export const getCrm = asyncHandler(async (req: Request, res: Response) => {
  const data = await dashboardService.getCrm(req.query);
  successResponse({ res, data, message: 'CRM metrics retrieved successfully' });
});

export const getReviews = asyncHandler(async (req: Request, res: Response) => {
  const data = await dashboardService.getReviews(req.query);
  successResponse({ res, data, message: 'Review metrics retrieved successfully' });
});

export const getBlogs = asyncHandler(async (req: Request, res: Response) => {
  const data = await dashboardService.getBlogs(req.query);
  successResponse({ res, data, message: 'Blog metrics retrieved successfully' });
});

export const getGallery = asyncHandler(async (req: Request, res: Response) => {
  const data = await dashboardService.getGallery(req.query);
  successResponse({ res, data, message: 'Gallery metrics retrieved successfully' });
});

export const getNotifications = asyncHandler(async (req: Request, res: Response) => {
  const data = await dashboardService.getNotifications(req.query);
  successResponse({ res, data, message: 'Notification metrics retrieved successfully' });
});
