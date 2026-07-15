import { Types } from 'mongoose';
import { bookingRepository } from './booking.repository';
import { IBookingDocument, IBooking } from './booking.types';
import { BOOKING_CONSTANTS } from './booking.constants';
import { BookingStatusType, PaymentStatusType, PaymentMethodType } from './booking.types';
import { NotFoundError, BadRequestError } from '../../core/errors/custom.error';

export class BookingService {
  /**
   * Generate unique booking number (e.g., RK-20260715-0001)
   */
  private async generateBookingNumber(): Promise<string> {
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, ''); // YYYYMMDD
    const count = await bookingRepository.getTotalCount();
    const sequence = (count + 1).toString().padStart(4, '0');
    return `RK-${dateStr}-${sequence}`;
  }

  /**
   * Create a new Booking (Public)
   */
  async createBooking(data: Partial<IBooking>, userId?: string): Promise<IBookingDocument> {
    // Basic date validation (Zod handles format, we check logic)
    const travelDate = new Date(data.travelDate as unknown as string);
    
    // Allow today, but not past
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (travelDate < today) {
      throw new BadRequestError('Travel date cannot be in the past');
    }

    const bookingNumber = await this.generateBookingNumber();

    const bookingData: Partial<IBooking> = {
      ...data,
      bookingNumber,
      paymentStatus: BOOKING_CONSTANTS.PAYMENT_STATUS.PENDING,
      bookingStatus: BOOKING_CONSTANTS.STATUS.PENDING,
    };

    if (userId) {
      bookingData.createdBy = new Types.ObjectId(userId);
    }

    return await bookingRepository.create(bookingData);
  }

  /**
   * Retrieve Booking by ID
   */
  async getBookingById(id: string): Promise<IBookingDocument> {
    const booking = await bookingRepository.findById(id);
    if (!booking) {
      throw new NotFoundError('Booking not found');
    }
    return booking;
  }

  /**
   * List Bookings
   */
  async listBookings(query: Record<string, unknown> = {}): Promise<{ data: IBookingDocument[]; total: number }> {
    const { page = 1, limit = 10, status, paymentStatus, customerName, email } = query;
    const skip = (Number(page) - 1) * Number(limit);

    const filter: Record<string, unknown> = {};
    if (status) filter.bookingStatus = status;
    if (paymentStatus) filter.paymentStatus = paymentStatus;
    
    // Simple text filters
    if (customerName) {
      filter.customerName = new RegExp(customerName as string, 'i');
    }
    if (email) {
      filter.email = new RegExp(email as string, 'i');
    }

    return await bookingRepository.findMany(filter, { skip, limit: Number(limit) });
  }

  /**
   * Update general Booking details
   */
  async updateBooking(id: string, data: Partial<IBooking>, userId: string): Promise<IBookingDocument> {
    const booking = await bookingRepository.findById(id);
    if (!booking) {
      throw new NotFoundError('Booking not found');
    }

    if (data.travelDate || data.returnDate) {
      const travel = new Date((data.travelDate || booking.travelDate) as unknown as string);
      const ret = new Date((data.returnDate || booking.returnDate) as unknown as string);
      if (ret < travel) {
        throw new BadRequestError('Return date cannot be earlier than travel date');
      }
    }

    const updateData: Record<string, unknown> = {
      ...data,
      updatedBy: new Types.ObjectId(userId),
    };

    if (data.assignedTo) {
      updateData.assignedTo = new Types.ObjectId(data.assignedTo);
    }

    const updated = await bookingRepository.update(id, updateData);
    if (!updated) throw new NotFoundError('Failed to update booking');
    
    return updated;
  }

  /**
   * Update Booking Status
   */
  async updateBookingStatus(id: string, bookingStatus: BookingStatusType, userId: string): Promise<IBookingDocument> {
    const booking = await bookingRepository.findById(id);
    if (!booking) {
      throw new NotFoundError('Booking not found');
    }

    const updated = await bookingRepository.update(id, {
      bookingStatus,
      updatedBy: new Types.ObjectId(userId),
    });
    
    if (!updated) throw new NotFoundError('Failed to update booking status');
    return updated;
  }

  /**
   * Update Payment Status
   */
  async updatePaymentStatus(
    id: string, 
    paymentStatus: PaymentStatusType, 
    userId: string,
    paymentMethod?: PaymentMethodType,
    paymentId?: string
  ): Promise<IBookingDocument> {
    const booking = await bookingRepository.findById(id);
    if (!booking) {
      throw new NotFoundError('Booking not found');
    }

    const updateData: Record<string, unknown> = {
      paymentStatus,
      updatedBy: new Types.ObjectId(userId),
    };

    if (paymentMethod) updateData.paymentMethod = paymentMethod;
    if (paymentId) updateData.paymentId = paymentId;

    const updated = await bookingRepository.update(id, updateData);
    if (!updated) throw new NotFoundError('Failed to update payment status');
    return updated;
  }

  /**
   * Delete Booking
   */
  async deleteBooking(id: string, userId: string): Promise<void> {
    const booking = await bookingRepository.findById(id);
    if (!booking) {
      throw new NotFoundError('Booking not found');
    }
    await bookingRepository.softDelete(id, userId);
  }
}

export const bookingService = new BookingService();
