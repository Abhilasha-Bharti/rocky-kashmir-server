import { Types } from 'mongoose';
import { photoRepository } from './photo.repository';
import { IPhotoDocument, IPhoto } from './photo.types';
import { PHOTO_CONSTANTS } from './photo.constants';
import { NotFoundError, BadRequestError } from '../../../core/errors/custom.error';
import { generateSlug } from '../../../utils/slug.util';

// We import the other services to validate relationships
import { collectionService } from '../collections/collection.service';
import { mediaService } from '../../media/media.service';

export class PhotoService {
  /**
   * Create a new photo, verifying relationships and generating a unique slug.
   */
  async createPhoto(data: Partial<IPhoto>, userId: string): Promise<IPhotoDocument> {
    // 1. Verify Collection exists and is not soft-deleted
    if (!data.collectionId) throw new BadRequestError('Collection ID is required');
    await collectionService.getCollectionById(data.collectionId.toString());

    // 2. Verify Media exists and is not soft-deleted
    if (!data.media) throw new BadRequestError('Media ID is required');
    await mediaService.getMediaById(data.media.toString());

    // 3. Generate initial slug
    if (!data.name) throw new BadRequestError('Photo name is required');
    const baseSlug = generateSlug(data.name);
    let finalSlug = baseSlug;
    
    // 4. Resolve slug collisions
    let counter = 2;
    while (await photoRepository.slugExists(finalSlug)) {
      finalSlug = `${baseSlug}-${counter}`;
      counter++;
    }

    // 5. Build photo payload
    const photoData: Partial<IPhoto> = {
      ...data,
      slug: finalSlug,
      isPublished: data.status === PHOTO_CONSTANTS.STATUS.PUBLISHED,
      createdBy: new Types.ObjectId(userId),
      updatedBy: new Types.ObjectId(userId),
    };

    return await photoRepository.create(photoData);
  }

  /**
   * Retrieve photo by ID
   */
  async getPhotoById(id: string): Promise<IPhotoDocument> {
    const photo = await photoRepository.findById(id);
    if (!photo) {
      throw new NotFoundError('Photo not found');
    }
    return photo;
  }

  /**
   * Retrieve photo by Slug
   */
  async getPhotoBySlug(slug: string): Promise<IPhotoDocument> {
    const photo = await photoRepository.findBySlug(slug);
    if (!photo) {
      throw new NotFoundError('Photo not found');
    }
    return photo;
  }

  /**
   * List photos with pagination and optional filtering
   */
  async listPhotos(query: Record<string, unknown> = {}): Promise<{ data: IPhotoDocument[]; total: number }> {
    const { page = 1, limit = 10, collection, status, isFeatured, isHero } = query;
    const skip = (Number(page) - 1) * Number(limit);

    const filter: Record<string, unknown> = {};
    if (collection) filter.collection = new Types.ObjectId(collection as string);
    if (status) filter.status = status;
    if (isFeatured !== undefined) filter.isFeatured = isFeatured === 'true' || isFeatured === true;
    if (isHero !== undefined) filter.isHero = isHero === 'true' || isHero === true;

    return await photoRepository.findMany(filter, { skip, limit: Number(limit) });
  }

  /**
   * Update photo metadata
   */
  async updatePhoto(id: string, data: Partial<IPhoto>, userId: string): Promise<IPhotoDocument> {
    const photo = await photoRepository.findById(id);
    if (!photo) {
      throw new NotFoundError('Photo not found');
    }

    const updateData: Record<string, unknown> = {
      ...data,
      updatedBy: new Types.ObjectId(userId),
    };

    // If name is updated, update slug ONLY if explicitly requested, but general rule is keep old slug to avoid breaking SEO
    // If they want to update slug, we'd add logic here. Currently we don't automatically change slugs on name update.

    // If status is updated to PUBLISHED, ensure isPublished syncs
    if (data.status) {
      updateData.isPublished = data.status === PHOTO_CONSTANTS.STATUS.PUBLISHED;
    }

    const updated = await photoRepository.update(id, updateData);
    if (!updated) throw new NotFoundError('Failed to update photo');
    
    return updated;
  }

  /**
   * Soft delete photo
   */
  async deletePhoto(id: string, userId: string): Promise<void> {
    const photo = await photoRepository.findById(id);
    if (!photo) {
      throw new NotFoundError('Photo not found');
    }

    await photoRepository.softDelete(id, userId);
  }
}

export const photoService = new PhotoService();
