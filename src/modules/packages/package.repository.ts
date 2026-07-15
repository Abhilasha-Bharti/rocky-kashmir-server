 
import { Types, UpdateQuery } from 'mongoose';
import { PackageModel } from './package.model';
import { IPackageDocument, IPackage } from './package.types';
import { DatabaseError, ConflictError } from '../../core/errors/custom.error';
import { PACKAGE_CONSTANTS } from './package.constants';
import logger from '../../config/logger.config';

export class PackageRepository {
  /**
   * Create a new package
   */
  async create(data: Partial<IPackage>): Promise<IPackageDocument> {
    try {
      const packageDoc = new PackageModel(data);
      return await packageDoc.save();
    } catch (error: unknown) {
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictError('A package with this code or slug already exists');
      }
      logger.error({ err: error }, 'Database error in PackageRepository.create');
      throw new DatabaseError('Failed to create package');
    }
  }

  /**
   * Find package by ID
   */
  async findById(id: string | Types.ObjectId): Promise<IPackageDocument | null> {
    try {
      return await PackageModel.findOne({ _id: id, isDeleted: false })
        .populate('coverImage bannerImage gallery')
        .populate('createdBy updatedBy', 'name email');
    } catch (error) {
      logger.error({ err: error }, 'Database error in PackageRepository.findById');
      throw new DatabaseError('Error retrieving package');
    }
  }

  /**
   * Find package by Slug
   */
  async findBySlug(slug: string): Promise<IPackageDocument | null> {
    try {
      return await PackageModel.findOne({ slug, isDeleted: false })
        .populate('coverImage bannerImage gallery');
    } catch (error) {
      logger.error({ err: error }, 'Database error in PackageRepository.findBySlug');
      throw new DatabaseError('Error retrieving package by slug');
    }
  }

  /**
   * Find package by Package Code
   */
  async findByPackageCode(packageCode: string): Promise<IPackageDocument | null> {
    try {
      return await PackageModel.findOne({ packageCode, isDeleted: false });
    } catch (error) {
      logger.error({ err: error }, 'Database error in PackageRepository.findByPackageCode');
      throw new DatabaseError('Error retrieving package by code');
    }
  }

  /**
   * Find packages with pagination, sorting, and filtering
   */
  async findMany(
    filter: Record<string, unknown> = {},
    options: { skip?: number; limit?: number; sort?: Record<string, 1 | -1> } = {}
  ): Promise<{ data: IPackageDocument[]; total: number }> {
    try {
      const queryFilter = { ...filter, isDeleted: false };
      
      const [data, total] = await Promise.all([
        PackageModel.find(queryFilter)
          .sort(options.sort || { createdAt: -1 })
          .skip(options.skip || 0)
          .limit(options.limit || 10)
          .populate('coverImage', 'secureUrl width height')
          .lean() as unknown as IPackageDocument[],
        PackageModel.countDocuments(queryFilter),
      ]);

      return { data, total };
    } catch (error) {
      logger.error({ err: error }, 'Database error in PackageRepository.findMany');
      throw new DatabaseError('Failed to retrieve packages');
    }
  }

  /**
   * Global Regex Search
   */
  async search(
    query: string,
    options: { skip?: number; limit?: number; sort?: Record<string, 1 | -1> } = {}
  ): Promise<{ data: IPackageDocument[]; total: number }> {
    const searchFilter = {
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { location: { $regex: query, $options: 'i' } },
        { tags: { $regex: query, $options: 'i' } },
        { packageCode: { $regex: query, $options: 'i' } }
      ],
      status: PACKAGE_CONSTANTS.STATUS.ACTIVE
    };
    return this.findMany(searchFilter, options);
  }

  /**
   * Find Featured Packages
   */
  async findFeatured(limit = 6): Promise<IPackageDocument[]> {
    const { data } = await this.findMany(
      { featured: true, status: PACKAGE_CONSTANTS.STATUS.ACTIVE },
      { limit, sort: { createdAt: -1 } }
    );
    return data;
  }

  /**
   * Find Popular Packages
   */
  async findPopular(limit = 6): Promise<IPackageDocument[]> {
    const { data } = await this.findMany(
      { popular: true, status: PACKAGE_CONSTANTS.STATUS.ACTIVE },
      { limit, sort: { createdAt: -1 } }
    );
    return data;
  }

  /**
   * Update a package
   */
  async update(id: string | Types.ObjectId, data: UpdateQuery<IPackageDocument>): Promise<IPackageDocument | null> {
    try {
      return await PackageModel.findOneAndUpdate(
        { _id: id, isDeleted: false },
        { $set: data },
        { new: true, runValidators: true }
      ).populate('coverImage bannerImage gallery');
    } catch (error: unknown) {
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictError('A package with this code or slug already exists');
      }
      logger.error({ err: error }, 'Database error in PackageRepository.update');
      throw new DatabaseError('Failed to update package');
    }
  }

  /**
   * Soft delete a package
   */
  async softDelete(id: string | Types.ObjectId, deletedBy: string | Types.ObjectId): Promise<boolean> {
    try {
      const result = await PackageModel.updateOne(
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
      logger.error({ err: error }, 'Database error in PackageRepository.softDelete');
      throw new DatabaseError('Failed to delete package');
    }
  }

  /**
   * Get Total Count for Code Generation
   */
  async getTotalCount(): Promise<number> {
    try {
      // Include deleted to ensure unique increment
      return await PackageModel.countDocuments();
    } catch (error) {
      logger.error({ err: error }, 'Database error in PackageRepository.getTotalCount');
      throw new DatabaseError('Failed to count packages');
    }
  }

  /**
   * Check if slug exists
   */
  async slugExists(slug: string, excludeId?: string | Types.ObjectId): Promise<boolean> {
    try {
      const filter: Record<string, unknown> = { slug };
      if (excludeId) {
        filter._id = { $ne: excludeId };
      }
      const count = await PackageModel.countDocuments(filter);
      return count > 0;
    } catch (error) {
      logger.error({ err: error }, 'Database error in PackageRepository.slugExists');
      throw new DatabaseError('Failed to check slug uniqueness');
    }
  }
}

export const packageRepository = new PackageRepository();
