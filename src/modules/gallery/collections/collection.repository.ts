/* eslint-disable @typescript-eslint/no-explicit-any */
import { Types, UpdateQuery } from 'mongoose';
import { CollectionModel } from './collection.model';
import { ICollectionDocument, ICollection } from './collection.types';
import { DatabaseError, ConflictError } from '../../../core/errors/custom.error';

export class CollectionRepository {
  /**
   * Create a new collection
   */
  async create(data: Partial<ICollection>): Promise<ICollectionDocument> {
    try {
      const collection = new CollectionModel(data);
      return await collection.save();
    }  
    catch (error: unknown) {
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictError('Collection with this slug already exists');
      }
      throw new DatabaseError('Failed to create collection');
    }
  }

  /**
   * Find a collection by ID (excluding deleted), optionally populating category
   */
  async findById(id: string | Types.ObjectId, populateCategory = false): Promise<ICollectionDocument | null> {
    try {
      const query = CollectionModel.findOne({ _id: id, isDeleted: false });
      if (populateCategory) {
        query.populate('category', 'name slug coverImage');
      }
      return await query.exec();
    } catch (error) {
      throw new DatabaseError('Failed to fetch collection');
    }
  }

  /**
   * Find a collection by Slug (excluding deleted)
   */
  async findBySlug(slug: string, populateCategory = false): Promise<ICollectionDocument | null> {
    try {
      const query = CollectionModel.findOne({ slug, isDeleted: false });
      if (populateCategory) {
        query.populate('category', 'name slug coverImage');
      }
      return await query.exec();
    } catch (error) {
      throw new DatabaseError('Failed to fetch collection by slug');
    }
  }

  /**
   * Find collections with pagination and filters
   */
  async findMany(
    filter: Record<string, any> = {},
    options: { skip?: number; limit?: number; sort?: Record<string, 1 | -1>; populateCategory?: boolean } = {}
  ): Promise<{ data: ICollectionDocument[]; total: number }> {
    try {
      const activeFilter = { ...filter, isDeleted: false };
      
      const query = CollectionModel.find(activeFilter)
        .sort(options.sort || { displayOrder: 1, createdAt: -1 })
        .skip(options.skip || 0)
        .limit(options.limit || 0);

      if (options.populateCategory) {
        query.populate('category', 'name slug coverImage');
      }

      const [data, total] = await Promise.all([
        query.exec(),
        CollectionModel.countDocuments(activeFilter).exec(),
      ]);

      return { data, total };
    } catch (error) {
      throw new DatabaseError('Failed to fetch collections');
    }
  }

  /**
   * Check if a slug already exists (excluding soft deleted optional, but generally globally unique)
   */
  async slugExists(slug: string, excludeId?: string | Types.ObjectId): Promise<boolean> {
    try {
      const filter: Record<string, any> = { slug };
      if (excludeId) {
        filter._id = { $ne: excludeId };
      }
      const count = await CollectionModel.countDocuments(filter).exec();
      return count > 0;
    } catch (error) {
      throw new DatabaseError('Failed to check slug uniqueness');
    }
  }

  /**
   * Check if any active collection uses a specific category
   */
  async hasCollectionsByCategory(categoryId: string | Types.ObjectId): Promise<boolean> {
    try {
      const count = await CollectionModel.countDocuments({ category: categoryId, isDeleted: false }).exec();
      return count > 0;
    } catch (error) {
      throw new DatabaseError('Failed to check category references');
    }
  }

  /**
   * Update a collection
   */
  async update(id: string | Types.ObjectId, updateData: UpdateQuery<ICollectionDocument>): Promise<ICollectionDocument | null> {
    try {
      const updated = await CollectionModel.findOneAndUpdate(
        { _id: id, isDeleted: false },
        { $set: updateData },
        { new: true, runValidators: true }
      ).exec();
      return updated;
    }  
    catch (error: unknown) {
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictError('Collection with this slug already exists');
      }
      throw new DatabaseError('Failed to update collection');
    }
  }

  /**
   * Soft delete a collection
   */
  async softDelete(id: string | Types.ObjectId, deletedBy: Types.ObjectId): Promise<boolean> {
    try {
      const result = await CollectionModel.updateOne(
        { _id: id, isDeleted: false },
        {
          $set: {
            isDeleted: true,
            deletedAt: new Date(),
            deletedBy,
          },
        }
      ).exec();
      return result.modifiedCount > 0;
    } catch (error) {
      throw new DatabaseError('Failed to soft delete collection');
    }
  }
}

export const collectionRepository = new CollectionRepository();
