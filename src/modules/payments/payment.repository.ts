 
import { Types, UpdateQuery } from 'mongoose';
import mongoose from 'mongoose';
import { PaymentModel } from './payment.model';
import { IPaymentDocument, IPayment } from './payment.types';
import { DatabaseError, ConflictError } from '../../core/errors/custom.error';
import logger from '../../config/logger.config';

export class PaymentRepository {
  /**
   * Create a new payment
   */
  async create(data: Partial<IPayment>): Promise<IPaymentDocument> {
    try {
      const paymentDoc = new PaymentModel(data);
      return await paymentDoc.save();
    } catch (error: unknown) {
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictError('A payment with this paymentNumber or Gateway ID already exists');
      }
      logger.error(error, 'Database error in PaymentRepository.create:');
      throw new DatabaseError('Failed to create payment');
    }
  }

  /**
   * Find by ID
   */
  async findById(id: string | Types.ObjectId): Promise<IPaymentDocument | null> {
    try {
      return await PaymentModel.findOne({ _id: id, isDeleted: false })
        .populate('booking')
        .populate('user', 'name email');
    } catch (error) {
      logger.error(error, 'Database error in PaymentRepository.findById:');
      throw new DatabaseError('Error retrieving payment');
    }
  }

  /**
   * Find by Payment Number
   */
  async findByPaymentNumber(paymentNumber: string): Promise<IPaymentDocument | null> {
    try {
      return await PaymentModel.findOne({ paymentNumber, isDeleted: false });
    } catch (error) {
      logger.error(error, 'Database error in PaymentRepository.findByPaymentNumber:');
      throw new DatabaseError('Error retrieving payment by number');
    }
  }

  /**
   * Find by Razorpay Order ID
   */
  async findByOrderId(razorpayOrderId: string): Promise<IPaymentDocument | null> {
    try {
      return await PaymentModel.findOne({ razorpayOrderId, isDeleted: false });
    } catch (error) {
      logger.error(error, 'Database error in PaymentRepository.findByOrderId:');
      throw new DatabaseError('Error retrieving payment by Order ID');
    }
  }

  /**
   * Find by Razorpay Payment ID
   */
  async findByPaymentId(razorpayPaymentId: string): Promise<IPaymentDocument | null> {
    try {
      return await PaymentModel.findOne({ razorpayPaymentId, isDeleted: false });
    } catch (error) {
      logger.error(error, 'Database error in PaymentRepository.findByPaymentId:');
      throw new DatabaseError('Error retrieving payment by Payment ID');
    }
  }

  /**
   * Find by Booking ID
   */
  async findByBookingId(bookingId: string | Types.ObjectId): Promise<IPaymentDocument | null> {
    try {
      return await PaymentModel.findOne({ booking: bookingId, isDeleted: false });
    } catch (error) {
      logger.error(error, 'Database error in PaymentRepository.findByBookingId:');
      throw new DatabaseError('Error retrieving payment by Booking ID');
    }
  }

  /**
   * Update payment
   */
  async update(id: string | Types.ObjectId, data: UpdateQuery<IPaymentDocument>): Promise<IPaymentDocument | null> {
    try {
      return await PaymentModel.findOneAndUpdate(
        { _id: id, isDeleted: false },
        { $set: data },
        { new: true, runValidators: true }
      );
    } catch (error: unknown) {
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictError('A payment with this gateway ID already exists');
      }
      logger.error(error, 'Database error in PaymentRepository.update:');
      throw new DatabaseError('Failed to update payment');
    }
  }

  /**
   * Find payments (List & Pagination)
   */
  async findMany(
    filter: Record<string, unknown> = {},
    options: { skip?: number; limit?: number; sort?: Record<string, 1 | -1> } = {}
  ): Promise<{ data: IPaymentDocument[]; total: number }> {
    try {
      const queryFilter = { ...filter, isDeleted: false };
      
      const [data, total] = await Promise.all([
        PaymentModel.find(queryFilter)
          .sort(options.sort || { createdAt: -1 })
          .skip(options.skip || 0)
          .limit(options.limit || 10)
          .populate('booking')
          .populate('user', 'name email')
          .lean() as unknown as IPaymentDocument[],
        PaymentModel.countDocuments(queryFilter),
      ]);

      return { data, total };
    } catch (error) {
      logger.error(error, 'Database error in PaymentRepository.findMany:');
      throw new DatabaseError('Failed to retrieve payments');
    }
  }

  /**
   * Search Payments
   */
  async search(
    query: string,
    options: { skip?: number; limit?: number; sort?: Record<string, 1 | -1> } = {},
    baseFilter: Record<string, unknown> = {}
  ): Promise<{ data: IPaymentDocument[]; total: number }> {
    const searchFilter = {
      ...baseFilter,
      $or: [
        { paymentNumber: { $regex: query, $options: 'i' } },
        { razorpayOrderId: { $regex: query, $options: 'i' } },
        { razorpayPaymentId: { $regex: query, $options: 'i' } },
      ],
    };
    return this.findMany(searchFilter, options);
  }

  /**
   * Soft Delete
   */
  async softDelete(id: string | Types.ObjectId, deletedBy: string | Types.ObjectId): Promise<boolean> {
    try {
      const result = await PaymentModel.updateOne(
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
      logger.error(error, 'Database error in PaymentRepository.softDelete:');
      throw new DatabaseError('Failed to delete payment');
    }
  }

  /**
   * Count documents (for Sequence Generation)
   */
  async getTotalCount(): Promise<number> {
    try {
      return await PaymentModel.countDocuments();
    } catch (error) {
      logger.error(error, 'Database error in PaymentRepository.getTotalCount:');
      throw new DatabaseError('Failed to count payments');
    }
  }
}

export const paymentRepository = new PaymentRepository();
