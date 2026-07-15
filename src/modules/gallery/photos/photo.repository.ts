import { Types, UpdateQuery } from 'mongoose';
import { PhotoModel } from './photo.model';
import { IPhotoDocument, IPhoto } from './photo.types';
import { DatabaseError, ConflictError } from '../../../core/errors/custom.error';
import logger from '../../../config/logger.config';

export class PhotoRepository {
  /**
   * Create a new photo
   */
  async create(data: Partial<IPhoto>): Promise<IPhotoDocument> {
    try {
      const photo = new PhotoModel(data);
      return await photo.save();
    } catch (error: unknown) {
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictError('A photo with this slug already exists');
      }
      logger.error({ err: error }, 'Database error in PhotoRepository.create');
      throw new DatabaseError('Failed to create photo');
    }
  }

  /**
   * Find a photo by ID (excluding soft-deleted)
   */
  async findById(id: string | Types.ObjectId): Promise<IPhotoDocument | null> {
    try {
      return await PhotoModel.findOne({ _id: id, isDeleted: false })
        .populate('collectionId', 'name slug coverImage')
        .populate('media', 'publicId secureUrl format mimeType width height aspectRatio');
    } catch (error) {
      logger.error({ err: error }, 'Database error in PhotoRepository.findById');
      throw new DatabaseError('Error retrieving photo');
    }
  }

  /**
   * Find a photo by Slug (excluding soft-deleted)
   */
  async findBySlug(slug: string): Promise<IPhotoDocument | null> {
    try {
      return await PhotoModel.findOne({ slug, isDeleted: false })
        .populate('collectionId', 'name slug coverImage')
        .populate('media', 'publicId secureUrl format mimeType width height aspectRatio');
    } catch (error) {
      logger.error({ err: error }, 'Database error in PhotoRepository.findBySlug');
      throw new DatabaseError('Error retrieving photo by slug');
    }
  }

  /**
   * Find photos with pagination and filters
   */
  async findMany(
    filter: Record<string, unknown> = {},
    options: { skip?: number; limit?: number; sort?: Record<string, 1 | -1> } = {}
  ): Promise<{ data: IPhotoDocument[]; total: number }> {
    try {
      const queryFilter = { ...filter, isDeleted: false };
      
      const [data, total] = await Promise.all([
        PhotoModel.find(queryFilter)
          .sort(options.sort || { displayOrder: 1, createdAt: -1 })
          .skip(options.skip || 0)
          .limit(options.limit || 10)
          .populate('collectionId', 'name slug')
          .populate('media', 'secureUrl width height aspectRatio format')
          .lean() as unknown as IPhotoDocument[], // Using lean for read performance, cast required
        PhotoModel.countDocuments(queryFilter),
      ]);

      return { data, total };
    } catch (error) {
      logger.error({ err: error }, 'Database error in PhotoRepository.findMany');
      throw new DatabaseError('Failed to retrieve photos');
    }
  }

  /**
   * Update a photo
   */
  async update(id: string | Types.ObjectId, data: UpdateQuery<IPhotoDocument>): Promise<IPhotoDocument | null> {
    try {
      return await PhotoModel.findOneAndUpdate(
        { _id: id, isDeleted: false },
        { $set: data },
        { new: true, runValidators: true }
      )
        .populate('collectionId', 'name slug')
        .populate('media', 'secureUrl format width height');
    } catch (error: unknown) {
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictError('A photo with this slug already exists');
      }
      logger.error({ err: error }, 'Database error in PhotoRepository.update');
      throw new DatabaseError('Failed to update photo');
    }
  }

  /**
   * Check if a slug exists (excluding soft-deleted unless we want to prevent reuse)
   * Usually we prevent reuse entirely, so we omit isDeleted check.
   */
  async slugExists(slug: string, excludeId?: string | Types.ObjectId): Promise<boolean> {
    try {
      const filter: Record<string, unknown> = { slug };
      if (excludeId) {
        filter._id = { $ne: excludeId };
      }
      const count = await PhotoModel.countDocuments(filter);
      return count > 0;
    } catch (error) {
      logger.error({ err: error }, 'Database error in PhotoRepository.slugExists');
      throw new DatabaseError('Failed to check slug uniqueness');
    }
  }

  /**
   * Check if a name exists
   */
  async nameExists(name: string, excludeId?: string | Types.ObjectId): Promise<boolean> {
    try {
      const filter: Record<string, unknown> = { name: new RegExp(`^${name}$`, 'i') };
      if (excludeId) {
        filter._id = { $ne: excludeId };
      }
      const count = await PhotoModel.countDocuments(filter);
      return count > 0;
    } catch (error) {
      logger.error({ err: error }, 'Database error in PhotoRepository.nameExists');
      throw new DatabaseError('Failed to check name uniqueness');
    }
  }

  /**
   * Soft delete a photo
   */
  async softDelete(id: string | Types.ObjectId, deletedBy: string | Types.ObjectId): Promise<boolean> {
    try {
      const result = await PhotoModel.updateOne(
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
      logger.error({ err: error }, 'Database error in PhotoRepository.softDelete');
      throw new DatabaseError('Failed to delete photo');
    }
  }
}

export const photoRepository = new PhotoRepository();
