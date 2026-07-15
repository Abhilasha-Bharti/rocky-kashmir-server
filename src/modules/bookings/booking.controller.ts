import { Request, Response } from 'express';
import { bookingService } from './booking.service';
import { HTTP_STATUS } from '../../shared/constants';

export class BookingController {
  createBooking = async (req: Request, res: Response): Promise<void> => {
    // Booking can be public. Check if user exists.
    const userId = req.user?.id;
    const booking = await bookingService.createBooking(req.body, userId);
    
    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: 'Booking created successfully',
      data: booking,
    });
  };

  getBookingById = async (req: Request, res: Response): Promise<void> => {
    const booking = await bookingService.getBookingById(req.params.id as string);
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Booking retrieved successfully',
      data: booking,
    });
  };

  listBookings = async (req: Request, res: Response): Promise<void> => {
    const result = await bookingService.listBookings(req.query);
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Bookings retrieved successfully',
      data: result.data,
      meta: {
        total: result.total,
        page: Number(req.query.page) || 1,
        limit: Number(req.query.limit) || 10,
      }
    });
  };

  updateBooking = async (req: Request, res: Response): Promise<void> => {
    const userId = req.user!.id;
    const booking = await bookingService.updateBooking(req.params.id as string, req.body, userId);
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Booking updated successfully',
      data: booking,
    });
  };

  updateBookingStatus = async (req: Request, res: Response): Promise<void> => {
    const userId = req.user!.id;
    const booking = await bookingService.updateBookingStatus(req.params.id as string, req.body.bookingStatus, userId);
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Booking status updated successfully',
      data: booking,
    });
  };

  updatePaymentStatus = async (req: Request, res: Response): Promise<void> => {
    const userId = req.user!.id;
    const booking = await bookingService.updatePaymentStatus(
      req.params.id as string,
      req.body.paymentStatus,
      userId,
      req.body.paymentMethod,
      req.body.paymentId
    );
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Payment status updated successfully',
      data: booking,
    });
  };

  deleteBooking = async (req: Request, res: Response): Promise<void> => {
    const userId = req.user!.id;
    await bookingService.deleteBooking(req.params.id as string, userId);
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Booking deleted successfully',
    });
  };
}

export const bookingController = new BookingController();
