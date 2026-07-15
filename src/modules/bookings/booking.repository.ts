import { Types, UpdateQuery } from 'mongoose';
import { BookingModel } from './booking.model';
import { IBookingDocument, IBooking } from './booking.types';
import { DatabaseError, ConflictError, NotFoundError } from '../../core/errors/custom.error';

export class BookingRepository {
  /**
   * Create a new booking
   */
  async create(data: Partial<IBooking>): Promise<IBookingDocument> {
    try {
      const booking = new BookingModel(data);
      return await booking.save();
    } catch (error: unknown) {
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictError('A booking with this number already exists');
      }
      console.error('Database error in BookingRepository.create:', error);
      throw new DatabaseError('Failed to create booking');
    }
  }

  /**
   * Find booking by ID (excluding soft-deleted)
   */
  async findById(id: string | Types.ObjectId): Promise<IBookingDocument | null> {
    try {
      return await BookingModel.findOne({ _id: id, isDeleted: false })
        .populate('assignedTo', 'name email');
    } catch (error) {
      console.error('Database error in BookingRepository.findById:', error);
      throw new DatabaseError('Error retrieving booking');
    }
  }

  /**
   * Find booking by Booking Number (excluding soft-deleted)
   */
  async findByBookingNumber(bookingNumber: string): Promise<IBookingDocument | null> {
    try {
      return await BookingModel.findOne({ bookingNumber, isDeleted: false })
        .populate('assignedTo', 'name email');
    } catch (error) {
      console.error('Database error in BookingRepository.findByBookingNumber:', error);
      throw new DatabaseError('Error retrieving booking by number');
    }
  }

  /**
   * Find bookings with pagination and filters
   */
  async findMany(
    filter: Record<string, unknown> = {},
    options: { skip?: number; limit?: number; sort?: Record<string, 1 | -1> } = {}
  ): Promise<{ data: IBookingDocument[]; total: number }> {
    try {
      const queryFilter = { ...filter, isDeleted: false };
      
      const [data, total] = await Promise.all([
        BookingModel.find(queryFilter)
          .sort(options.sort || { createdAt: -1 })
          .skip(options.skip || 0)
          .limit(options.limit || 10)
          .populate('assignedTo', 'name email')
          .lean() as unknown as IBookingDocument[],
        BookingModel.countDocuments(queryFilter),
      ]);

      return { data, total };
    } catch (error) {
      console.error('Database error in BookingRepository.findMany:', error);
      throw new DatabaseError('Failed to retrieve bookings');
    }
  }

  /**
   * Update a booking
   */
  async update(id: string | Types.ObjectId, data: UpdateQuery<IBookingDocument>): Promise<IBookingDocument | null> {
    try {
      return await BookingModel.findOneAndUpdate(
        { _id: id, isDeleted: false },
        { $set: data },
        { new: true, runValidators: true }
      ).populate('assignedTo', 'name email');
    } catch (error: unknown) {
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictError('A booking with this number already exists');
      }
      console.error('Database error in BookingRepository.update:', error);
      throw new DatabaseError('Failed to update booking');
    }
  }

  /**
   * Soft delete a booking
   */
  async softDelete(id: string | Types.ObjectId, deletedBy: string | Types.ObjectId): Promise<boolean> {
    try {
      const result = await BookingModel.updateOne(
        { _id: id, isDeleted: false },
        {
          $set: {
            isDeleted: true,
            deletedAt: new Date(),
            deletedBy: new Types.ObjectId(deletedBy),
          },
        }
      );
      return result.modifiedCount > 0;
    } catch (error) {
      console.error('Database error in BookingRepository.softDelete:', error);
      throw new DatabaseError('Failed to delete booking');
    }
  }

  /**
   * Get total count of bookings (for generating numbers)
   */
  async getTotalCount(): Promise<number> {
    try {
      return await BookingModel.countDocuments();
    } catch (error) {
      console.error('Database error in BookingRepository.getTotalCount:', error);
      throw new DatabaseError('Failed to count bookings');
    }
  }
}

export const bookingRepository = new BookingRepository();
