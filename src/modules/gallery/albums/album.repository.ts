import { Types, UpdateQuery } from 'mongoose';
import { AlbumModel } from './album.model';
import { IAlbumDocument, IAlbum } from './album.types';
import { DatabaseError, ConflictError } from '../../../core/errors/custom.error';
import logger from '../../../config/logger.config';

export class AlbumRepository {
  /**
   * Create a new album
   */
  async create(data: Partial<IAlbum>): Promise<IAlbumDocument> {
    try {
      const album = new AlbumModel(data);
      return await album.save();
    } catch (error: unknown) {
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictError('An album with this slug already exists');
      }
      logger.error({ err: error }, 'Database error in AlbumRepository.create');
      throw new DatabaseError('Failed to create album');
    }
  }

  /**
   * Find album by ID (excluding soft-deleted)
   */
  async findById(id: string | Types.ObjectId, includePassword = false): Promise<IAlbumDocument | null> {
    try {
      let query = AlbumModel.findOne({ _id: id, isDeleted: false })
        .populate('coverPhoto', 'secureUrl width height alt')
        .populate('collections', 'name slug coverImage')
        .populate('photos', 'slug secureUrl width height alt status');
        
      if (includePassword) {
        query = query.select('+passwordHash');
      }
      return await query;
    } catch (error) {
      logger.error({ err: error }, 'Database error in AlbumRepository.findById');
      throw new DatabaseError('Error retrieving album');
    }
  }

  /**
   * Find album by Slug (excluding soft-deleted)
   */
  async findBySlug(slug: string, includePassword = false): Promise<IAlbumDocument | null> {
    try {
      let query = AlbumModel.findOne({ slug, isDeleted: false })
        .populate('coverPhoto', 'secureUrl width height alt')
        .populate('collections', 'name slug coverImage')
        .populate('photos', 'slug secureUrl width height alt status');
        
      if (includePassword) {
        query = query.select('+passwordHash');
      }
      return await query;
    } catch (error) {
      logger.error({ err: error }, 'Database error in AlbumRepository.findBySlug');
      throw new DatabaseError('Error retrieving album by slug');
    }
  }

  /**
   * Find albums with pagination and filters
   */
  async findMany(
    filter: Record<string, unknown> = {},
    options: { skip?: number; limit?: number; sort?: Record<string, 1 | -1> } = {}
  ): Promise<{ data: IAlbumDocument[]; total: number }> {
    try {
      const queryFilter = { ...filter, isDeleted: false };
      
      const [data, total] = await Promise.all([
        AlbumModel.find(queryFilter)
          .sort(options.sort || { sortOrder: 1, createdAt: -1 })
          .skip(options.skip || 0)
          .limit(options.limit || 10)
          .populate('coverPhoto', 'secureUrl width height')
          .lean() as unknown as IAlbumDocument[],
        AlbumModel.countDocuments(queryFilter),
      ]);

      return { data, total };
    } catch (error) {
      logger.error({ err: error }, 'Database error in AlbumRepository.findMany');
      throw new DatabaseError('Failed to retrieve albums');
    }
  }

  /**
   * Update an album
   */
  async update(id: string | Types.ObjectId, data: UpdateQuery<IAlbumDocument>): Promise<IAlbumDocument | null> {
    try {
      return await AlbumModel.findOneAndUpdate(
        { _id: id, isDeleted: false },
        { $set: data },
        { new: true, runValidators: true }
      ).populate('coverPhoto', 'secureUrl width height');
    } catch (error: unknown) {
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictError('An album with this slug already exists');
      }
      logger.error({ err: error }, 'Database error in AlbumRepository.update');
      throw new DatabaseError('Failed to update album');
    }
  }

  /**
   * Check if a slug exists
   */
  async slugExists(slug: string, excludeId?: string | Types.ObjectId): Promise<boolean> {
    try {
      const filter: Record<string, unknown> = { slug };
      if (excludeId) {
        filter._id = { $ne: excludeId };
      }
      const count = await AlbumModel.countDocuments(filter);
      return count > 0;
    } catch (error) {
      logger.error({ err: error }, 'Database error in AlbumRepository.slugExists');
      throw new DatabaseError('Failed to check slug uniqueness');
    }
  }

  /**
   * Soft delete an album
   */
  async softDelete(id: string | Types.ObjectId, deletedBy: string | Types.ObjectId): Promise<boolean> {
    try {
      const result = await AlbumModel.updateOne(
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
      logger.error({ err: error }, 'Database error in AlbumRepository.softDelete');
      throw new DatabaseError('Failed to delete album');
    }
  }
}

export const albumRepository = new AlbumRepository();
