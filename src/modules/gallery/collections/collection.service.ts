/* eslint-disable @typescript-eslint/no-explicit-any */
import { Types } from 'mongoose';
import { collectionRepository } from './collection.repository';
import { categoryRepository } from '../categories/category.repository';
import { ICollectionDocument } from './collection.types';
import { CollectionStatus } from './collection.constants';
import { CreateCollectionInput, UpdateCollectionInput, CollectionQueryInput } from './collection.validation';
import { generateSlug } from '../../../utils/slug.util';
import { ConflictError, NotFoundError, ValidationError } from '../../../core/errors/custom.error';

export class CollectionService {
  /**
   * Generates a unique slug for the collection by appending an incrementing number if a collision occurs
   */
  private async generateUniqueSlug(name: string, excludeId?: string | Types.ObjectId): Promise<string> {
    const baseSlug = generateSlug(name);
    let uniqueSlug = baseSlug;
    let counter = 2;

    while (await collectionRepository.slugExists(uniqueSlug, excludeId)) {
      uniqueSlug = `${baseSlug}-${counter}`;
      counter++;
    }

    return uniqueSlug;
  }

  /**
   * Validates if a category exists
   */
  private async validateCategoryExists(categoryId: string): Promise<void> {
    const category = await categoryRepository.findById(categoryId);
    if (!category) {
      throw new ValidationError('Invalid category reference', [
        { field: 'category', message: 'The referenced category does not exist or is deleted.' },
      ]);
    }
  }

  /**
   * Create a new collection
   */
  async createCollection(data: CreateCollectionInput, userId: string | Types.ObjectId): Promise<ICollectionDocument> {
    // 1. Validate Category Exists
    await this.validateCategoryExists(data.category);

    // 2. Generate unique slug
    const slug = await this.generateUniqueSlug(data.name);

    // 3. Sync isPublished with status
    const isPublished = data.status === CollectionStatus.PUBLISHED;

    // 4. Parse Dates if provided
    let parsedShootDate: Date | undefined = undefined;
    if (data.shootDate) {
      parsedShootDate = new Date(data.shootDate);
    }

    // 5. Create entity
    const newCollection = await collectionRepository.create({
      ...data,
      shootDate: parsedShootDate,
      category: new Types.ObjectId(data.category),
      slug,
      isPublished,
      createdBy: new Types.ObjectId(userId),
      updatedBy: new Types.ObjectId(userId),
    });

    return newCollection;
  }

  /**
   * Get all collections with filters and pagination
   */
  async getCollections(query: CollectionQueryInput) {
    const filter: Record<string, any> = {};

    if (query.category) {
      filter.category = new Types.ObjectId(query.category);
    }
    if (query.visibility) {
      filter.visibility = query.visibility;
    }
    if (query.status) {
      filter.status = query.status;
    }
    if (query.isFeatured !== undefined) {
      filter.isFeatured = query.isFeatured === 'true';
    }
    if (query.search) {
      filter.$or = [
        { name: { $regex: query.search, $options: 'i' } },
        { shortDescription: { $regex: query.search, $options: 'i' } },
      ];
    }

    const page = parseInt(query.page || '1', 10);
    const limit = parseInt(query.limit || '10', 10);
    const skip = (page - 1) * limit;

    const { data, total } = await collectionRepository.findMany(filter, { 
      skip, 
      limit,
      populateCategory: true 
    });

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: limit > 0 ? Math.ceil(total / limit) : 1,
      },
    };
  }

  /**
   * Get a collection by ID
   */
  async getCollectionById(id: string): Promise<ICollectionDocument> {
    const collection = await collectionRepository.findById(id, true);
    if (!collection) {
      throw new NotFoundError('Collection not found');
    }
    return collection;
  }

  /**
   * Update a collection
   */
  async updateCollection(
    id: string,
    data: UpdateCollectionInput,
    userId: string | Types.ObjectId
  ): Promise<ICollectionDocument> {
    const collection = await collectionRepository.findById(id);
    if (!collection) {
      throw new NotFoundError('Collection not found');
    }

    // 1. Validate Category Exists if changing category
    if (data.category && data.category !== collection.category.toString()) {
      await this.validateCategoryExists(data.category);
    }

    const updatePayload: Record<string, any> = {
      ...data,
      updatedBy: new Types.ObjectId(userId),
    };
    if (data.category) {
      updatePayload.category = new Types.ObjectId(data.category);
    }

    // 2. Generate unique slug if name changes
    if (data.name && data.name !== collection.name) {
      updatePayload.slug = await this.generateUniqueSlug(data.name, id);
    }

    // 4. Sync isPublished flag
    if (data.status) {
      updatePayload.isPublished = data.status === CollectionStatus.PUBLISHED;
    }

    // 5. Parse Dates if provided
    if (data.shootDate) {
      updatePayload.shootDate = new Date(data.shootDate);
    }

    const updatedCollection = await collectionRepository.update(id, updatePayload);
    if (!updatedCollection) {
      throw new NotFoundError('Collection not found after update attempt');
    }

    // Fetch populated version
    return await this.getCollectionById(id);
  }

  /**
   * Delete (Soft) a collection
   */
  async deleteCollection(id: string, userId: string | Types.ObjectId): Promise<void> {
    const collection = await collectionRepository.findById(id);
    if (!collection) {
      throw new NotFoundError('Collection not found');
    }

    const isDeleted = await collectionRepository.softDelete(id, new Types.ObjectId(userId));
    if (!isDeleted) {
      throw new NotFoundError('Collection not found during delete');
    }
  }
}

export const collectionService = new CollectionService();
