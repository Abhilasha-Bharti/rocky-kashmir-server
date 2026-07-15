/* eslint-disable @typescript-eslint/no-explicit-any */
import { Types, UpdateQuery } from 'mongoose';
import { CategoryModel } from './category.model';
import { ICategoryDocument, ICategory } from './category.types';
import { DatabaseError, ConflictError, NotFoundError } from '../../../core/errors/custom.error';

export class CategoryRepository {
  /**
   * Create a new category
   */
  async create(data: Partial<ICategory>): Promise<ICategoryDocument> {
    try {
      const category = new CategoryModel(data);
      return await category.save();
    }  
    catch (error: unknown) {
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictError('Category with this name or slug already exists');
      }
      throw new DatabaseError('Failed to create category');
    }
  }

  /**
   * Find a category by ID (excluding deleted)
   */
  async findById(id: string | Types.ObjectId): Promise<ICategoryDocument | null> {
    try {
      return await CategoryModel.findOne({ _id: id, isDeleted: false }).exec();
    } catch (error) {
      throw new DatabaseError('Failed to fetch category');
    }
  }

  /**
   * Find a category by Slug (excluding deleted)
   */
  async findBySlug(slug: string): Promise<ICategoryDocument | null> {
    try {
      return await CategoryModel.findOne({ slug, isDeleted: false }).exec();
    } catch (error) {
      throw new DatabaseError('Failed to fetch category by slug');
    }
  }

  /**
   * Find categories with pagination and filters
   */
  async findMany(
    filter: Record<string, any> = {},
    options: { skip?: number; limit?: number; sort?: Record<string, 1 | -1> } = {}
  ): Promise<{ data: ICategoryDocument[]; total: number }> {
    try {
      const activeFilter = { ...filter, isDeleted: false };
      
      const [data, total] = await Promise.all([
        CategoryModel.find(activeFilter)
          .sort(options.sort || { displayOrder: 1, createdAt: -1 })
          .skip(options.skip || 0)
          .limit(options.limit || 0)
          .exec(),
        CategoryModel.countDocuments(activeFilter).exec(),
      ]);

      return { data, total };
    } catch (error) {
      throw new DatabaseError('Failed to fetch categories');
    }
  }

  /**
   * Check if a slug already exists (even if deleted, to prevent soft-delete conflicts if necessary, or just active)
   * The business rule is unique slug. So we check against ALL records.
   */
  async slugExists(slug: string, excludeId?: string | Types.ObjectId): Promise<boolean> {
    try {
      const filter: Record<string, any> = { slug };
      if (excludeId) {
        filter._id = { $ne: excludeId };
      }
      const count = await CategoryModel.countDocuments(filter).exec();
      return count > 0;
    } catch (error) {
      throw new DatabaseError('Failed to check slug uniqueness');
    }
  }

  /**
   * Check if a name already exists
   */
  async nameExists(name: string, excludeId?: string | Types.ObjectId): Promise<boolean> {
    try {
      const filter: Record<string, any> = { name: new RegExp(`^${name}$`, 'i') };
      if (excludeId) {
        filter._id = { $ne: excludeId };
      }
      const count = await CategoryModel.countDocuments(filter).exec();
      return count > 0;
    } catch (error) {
      throw new DatabaseError('Failed to check name uniqueness');
    }
  }

  /**
   * Update a category
   */
  async update(id: string | Types.ObjectId, updateData: UpdateQuery<ICategoryDocument>): Promise<ICategoryDocument | null> {
    try {
      const updated = await CategoryModel.findOneAndUpdate(
        { _id: id, isDeleted: false },
        { $set: updateData },
        { new: true, runValidators: true }
      ).exec();
      return updated;
    }  
    catch (error: unknown) {
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictError('Category with this name or slug already exists');
      }
      throw new DatabaseError('Failed to update category');
    }
  }

  /**
   * Soft delete a category
   */
  async softDelete(id: string | Types.ObjectId, deletedBy: Types.ObjectId): Promise<boolean> {
    try {
      const result = await CategoryModel.updateOne(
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
      throw new DatabaseError('Failed to soft delete category');
    }
  }
}

export const categoryRepository = new CategoryRepository();
