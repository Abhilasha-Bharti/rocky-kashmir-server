/* eslint-disable @typescript-eslint/no-explicit-any */
import { Types } from 'mongoose';
import { categoryRepository } from './category.repository';
import { ICategoryDocument } from './category.types';
import { CreateCategoryInput, UpdateCategoryInput, CategoryQueryInput } from './category.validation';
import { generateSlug } from '../../../utils/slug.util';
import { ConflictError, NotFoundError } from '../../../core/errors/custom.error';

export class CategoryService {
  /**
   * Generates a unique slug for the category by appending an incrementing number if a collision occurs
   */
  private async generateUniqueSlug(name: string, excludeId?: string | Types.ObjectId): Promise<string> {
    const baseSlug = generateSlug(name);
    let uniqueSlug = baseSlug;
    let counter = 2;

    while (await categoryRepository.slugExists(uniqueSlug, excludeId)) {
      uniqueSlug = `${baseSlug}-${counter}`;
      counter++;
    }

    return uniqueSlug;
  }

  /**
   * Create a new category
   */
  async createCategory(data: CreateCategoryInput, userId: string | Types.ObjectId): Promise<ICategoryDocument> {
    // 1. Check if name exists
    const nameExists = await categoryRepository.nameExists(data.name);
    if (nameExists) {
      throw new ConflictError(`Category with name '${data.name}' already exists.`);
    }

    // 2. Generate unique slug
    const slug = await this.generateUniqueSlug(data.name);

    // 3. Create entity
    const newCategory = await categoryRepository.create({
      ...data,
      slug,
      createdBy: new Types.ObjectId(userId),
      updatedBy: new Types.ObjectId(userId),
    });

    return newCategory;
  }

  /**
   * Get all categories with filters and pagination
   */
  async getCategories(query: CategoryQueryInput) {
    const filter: Record<string, any> = {};

    if (query.isActive !== undefined) {
      filter.isActive = query.isActive === 'true';
    }

    if (query.isFeatured !== undefined) {
      filter.isFeatured = query.isFeatured === 'true';
    }

    if (query.search) {
      filter.$or = [
        { name: { $regex: query.search, $options: 'i' } },
        { description: { $regex: query.search, $options: 'i' } },
      ];
    }

    const page = parseInt(query.page || '1', 10);
    const limit = parseInt(query.limit || '10', 10);
    const skip = (page - 1) * limit;

    const { data, total } = await categoryRepository.findMany(filter, { skip, limit });

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get a category by ID
   */
  async getCategoryById(id: string): Promise<ICategoryDocument> {
    const category = await categoryRepository.findById(id);
    if (!category) {
      throw new NotFoundError('Category not found');
    }
    return category;
  }

  /**
   * Update a category
   */
  async updateCategory(
    id: string,
    data: UpdateCategoryInput,
    userId: string | Types.ObjectId
  ): Promise<ICategoryDocument> {
    const category = await categoryRepository.findById(id);
    if (!category) {
      throw new NotFoundError('Category not found');
    }

    const updatePayload: Record<string, any> = {
      ...data,
      updatedBy: new Types.ObjectId(userId),
    };

    // If name is updated, check for uniqueness and generate new slug
    if (data.name && data.name !== category.name) {
      const nameExists = await categoryRepository.nameExists(data.name, id);
      if (nameExists) {
        throw new ConflictError(`Category with name '${data.name}' already exists.`);
      }
      updatePayload.slug = await this.generateUniqueSlug(data.name, id);
    }

    const updatedCategory = await categoryRepository.update(id, updatePayload);
    if (!updatedCategory) {
      throw new NotFoundError('Category not found after update attempt');
    }

    return updatedCategory;
  }

  /**
   * Delete (Soft) a category
   */
  async deleteCategory(id: string, userId: string | Types.ObjectId): Promise<void> {
    const category = await categoryRepository.findById(id);
    if (!category) {
      throw new NotFoundError('Category not found');
    }

    const isDeleted = await categoryRepository.softDelete(id, new Types.ObjectId(userId));
    if (!isDeleted) {
      throw new NotFoundError('Category not found during delete');
    }
  }
}

export const categoryService = new CategoryService();
