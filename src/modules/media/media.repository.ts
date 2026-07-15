import { Types, UpdateQuery } from 'mongoose';
import { MediaModel } from './media.model';
import { IMediaDocument, IMedia } from './media.types';
import { DatabaseError } from '../../core/errors/custom.error';
import logger from '../../config/logger.config';

export class MediaRepository {
  /**
   * Create a new media record
   */
  async create(data: Partial<IMedia>): Promise<IMediaDocument> {
    try {
      const media = new MediaModel(data);
      return await media.save();
    } catch (error) {
      logger.error({ err: error }, 'Database error in MediaRepository.create');
      throw new DatabaseError('Failed to create media record');
    }
  }

  /**
   * Find media by ID (excluding soft-deleted)
   */
  async findById(id: string | Types.ObjectId): Promise<IMediaDocument | null> {
    try {
      return await MediaModel.findOne({ _id: id, isDeleted: false });
    } catch (error) {
      logger.error({ err: error }, 'Database error in MediaRepository.findById');
      throw new DatabaseError('Error retrieving media');
    }
  }

  /**
   * Find media by Public ID (excluding soft-deleted)
   */
  async findByPublicId(publicId: string): Promise<IMediaDocument | null> {
    try {
      return await MediaModel.findOne({ publicId, isDeleted: false });
    } catch (error) {
      logger.error({ err: error }, 'Database error in MediaRepository.findByPublicId');
      throw new DatabaseError('Error retrieving media');
    }
  }

  /**
   * Update media metadata
   */
  async update(
    id: string | Types.ObjectId,
    data: UpdateQuery<IMediaDocument>
  ): Promise<IMediaDocument | null> {
    try {
      return await MediaModel.findOneAndUpdate(
        { _id: id, isDeleted: false },
        { $set: data },
        { new: true, runValidators: true }
      );
    } catch (error) {
      logger.error({ err: error }, 'Database error in MediaRepository.update');
      throw new DatabaseError('Failed to update media record');
    }
  }

  /**
   * Soft delete a media record
   */
  async softDelete(id: string | Types.ObjectId, deletedBy: string | Types.ObjectId): Promise<boolean> {
    try {
      const result = await MediaModel.updateOne(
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
      logger.error({ err: error }, 'Database error in MediaRepository.softDelete');
      throw new DatabaseError('Failed to delete media record');
    }
  }
}

export const mediaRepository = new MediaRepository();
