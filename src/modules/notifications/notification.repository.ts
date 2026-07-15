import mongoose, { Types } from 'mongoose';
import { INotificationDocument, INotification } from './notification.types';
import { NotificationModel } from './notification.model';
import { SharedCounterModel } from '../common/counter/counter.model';
import { PaginationMeta } from '../../shared/types/api.type';
import { ConflictError } from '../../core/errors/custom.error';

export class NotificationRepository {
  async getNextNotificationNumber(): Promise<string> {
    const sequenceDocument = await SharedCounterModel.findByIdAndUpdate(
      'notificationId',
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );
    const sequenceString = sequenceDocument.seq.toString().padStart(6, '0');
    return `RK-NOTIFY-${sequenceString}`;
  }

  async create(notificationData: Partial<INotification>): Promise<INotificationDocument> {
    try {
      const notification = new NotificationModel(notificationData);
      return await notification.save();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      if (error.code === 11000 && error.keyPattern?.idempotencyKey) {
        throw new ConflictError('Duplicate notification request detected (idempotency key conflict).');
      }
      throw error;
    }
  }

  async findById(id: string): Promise<INotificationDocument | null> {
    return NotificationModel.findOne({ _id: id, isDeleted: false }).exec();
  }

  async updateStatus(
    id: string,
    status: INotification['status'],
    updates: Partial<INotification> = {}
  ): Promise<INotificationDocument | null> {
    return NotificationModel.findOneAndUpdate(
      { _id: id, isDeleted: false },
      { $set: { status, ...updates } },
      { new: true }
    ).exec();
  }

  async softDelete(id: string, deletedBy: string): Promise<boolean> {
    const result = await NotificationModel.updateOne(
      { _id: id, isDeleted: false },
      { 
        $set: { 
          isDeleted: true, 
          deletedAt: new Date(),
          deletedBy: new Types.ObjectId(deletedBy) 
        } 
      }
    ).exec();
    return result.modifiedCount > 0;
  }

  async findAllPaginated(
    filter: Record<string, unknown>,
    page: number = 1,
    limit: number = 10
  ): Promise<{ data: INotificationDocument[]; meta: PaginationMeta }> {
    const query = { ...filter, isDeleted: false };
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      NotificationModel.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      NotificationModel.countDocuments(query).exec(),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      data,
      meta: {
        page,
        limit,
        totalDocs: total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }

  async getStatistics(): Promise<Array<{ _id: { type: string; status: string }; count: number }>> {
    return NotificationModel.aggregate([
      { $match: { isDeleted: false } },
      {
        $group: {
          _id: { type: '$type', status: '$status' },
          count: { $sum: 1 }
        }
      }
    ]).exec();
  }
}
