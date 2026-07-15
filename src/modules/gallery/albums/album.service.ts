import { Types } from 'mongoose';
import { albumRepository } from './album.repository';
import { IAlbumDocument, IAlbum } from './album.types';
import { ALBUM_CONSTANTS } from './album.constants';
import { NotFoundError, BadRequestError, UnauthorizedError } from '../../../core/errors/custom.error';
import { generateSlug } from '../../../utils/slug.util';
import { hashPassword, comparePassword } from '../../../utils/password.util';

// Import dependencies to validate existence
import { collectionService } from '../collections/collection.service';
import { photoService } from '../photos/photo.service';

export class AlbumService {
  /**
   * Validate that provided Collections and Photos exist
   */
  private async validateReferences(collections?: string[] | Types.ObjectId[], photos?: string[] | Types.ObjectId[]): Promise<void> {
    if (collections && collections.length > 0) {
      for (const colId of collections) {
        await collectionService.getCollectionById(colId.toString()); // Will throw NotFound if missing/deleted
      }
    }
    if (photos && photos.length > 0) {
      for (const photoId of photos) {
        await photoService.getPhotoById(photoId.toString()); // Will throw NotFound if missing/deleted
      }
    }
  }

  /**
   * Create a new Album
   */
  async createAlbum(data: Partial<IAlbum> & { password?: string }, userId: string): Promise<IAlbumDocument> {
    // 1. Validate Collections and Photos
    await this.validateReferences(data.collections, data.photos);

    // 2. Validate Password logic
    if (data.visibility === ALBUM_CONSTANTS.VISIBILITY.PASSWORD_PROTECTED && !data.password) {
      throw new BadRequestError('Password is required for PASSWORD_PROTECTED albums');
    }

    // 3. Generate initial slug
    if (!data.name) throw new BadRequestError('Album name is required');
    const baseSlug = generateSlug(data.name);
    let finalSlug = baseSlug;
    
    // 4. Resolve slug collisions
    let counter = 2;
    while (await albumRepository.slugExists(finalSlug)) {
      finalSlug = `${baseSlug}-${counter}`;
      counter++;
    }

    // 5. Hash password if applicable
    let passwordHash: string | undefined;
    if (data.visibility === ALBUM_CONSTANTS.VISIBILITY.PASSWORD_PROTECTED && data.password) {
      passwordHash = await hashPassword(data.password);
    }

    // 6. Build payload
    const albumData: Partial<IAlbum> = {
      ...data,
      slug: finalSlug,
      passwordHash,
      createdBy: new Types.ObjectId(userId),
      updatedBy: new Types.ObjectId(userId),
    };

    return await albumRepository.create(albumData);
  }

  /**
   * Retrieve Album by ID
   */
  async getAlbumById(id: string): Promise<IAlbumDocument> {
    const album = await albumRepository.findById(id);
    if (!album) {
      throw new NotFoundError('Album not found');
    }
    return album;
  }

  /**
   * List Albums (Admin/Public logic can be driven by filters)
   */
  async listAlbums(query: Record<string, unknown> = {}): Promise<{ data: IAlbumDocument[]; total: number }> {
    const { page = 1, limit = 10, visibility, status, featured } = query;
    const skip = (Number(page) - 1) * Number(limit);

    const filter: Record<string, unknown> = {};
    if (visibility) filter.visibility = visibility;
    if (status) filter.status = status;
    if (featured !== undefined) filter.featured = featured === 'true' || featured === true;

    return await albumRepository.findMany(filter, { skip, limit: Number(limit) });
  }

  /**
   * Update Album
   */
  async updateAlbum(id: string, data: Partial<IAlbum> & { password?: string }, userId: string): Promise<IAlbumDocument> {
    const album = await albumRepository.findById(id, true); // true = include passwordHash
    if (!album) {
      throw new NotFoundError('Album not found');
    }

    // Validate relationships if updated
    if (data.collections !== undefined || data.photos !== undefined) {
      await this.validateReferences(data.collections, data.photos);
    }

    const updateData: Record<string, unknown> = {
      ...data,
      updatedBy: new Types.ObjectId(userId),
    };

    // Password Logic
    if (data.visibility === ALBUM_CONSTANTS.VISIBILITY.PASSWORD_PROTECTED) {
      if (data.password) {
        updateData.passwordHash = await hashPassword(data.password);
      } else if (!album.passwordHash) {
        throw new BadRequestError('Password is required when switching to PASSWORD_PROTECTED');
      }
    }

    const updated = await albumRepository.update(id, updateData);
    if (!updated) throw new NotFoundError('Failed to update album');
    
    return updated;
  }

  /**
   * Delete Album
   */
  async deleteAlbum(id: string, userId: string): Promise<void> {
    const album = await albumRepository.findById(id);
    if (!album) {
      throw new NotFoundError('Album not found');
    }
    await albumRepository.softDelete(id, userId);
  }

  /**
   * Verify password for protected album
   */
  async verifyPassword(id: string, password: string): Promise<{ success: boolean; token?: string }> {
    const album = await albumRepository.findById(id, true);
    if (!album) {
      throw new NotFoundError('Album not found');
    }
    
    if (album.visibility !== ALBUM_CONSTANTS.VISIBILITY.PASSWORD_PROTECTED) {
      throw new BadRequestError('Album is not password protected');
    }
    
    if (!album.passwordHash) {
      throw new BadRequestError('Album password is not set correctly');
    }

    const isValid = await comparePassword(password, album.passwordHash);
    if (!isValid) {
      throw new UnauthorizedError('Invalid password');
    }

    // In a real scenario, we might issue an access token for this specific album (e.g. JWT)
    // For now, returning success true is enough for basic gating based on requirements.
    return { success: true, token: 'mock_album_access_token' };
  }
}

export const albumService = new AlbumService();
