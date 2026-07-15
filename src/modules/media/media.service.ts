import { Types } from 'mongoose';
import { mediaRepository } from './media.repository';
import { cloudinaryProvider } from '../../providers/cloudinary/cloudinary.provider';
import { IMediaDocument } from './media.types';
import { generateCloudinaryFolder } from '../../utils/media/folder.util';
import { calculateAspectRatio } from '../../utils/media/image.util';
import { getFileExtension } from '../../utils/media/file.util';
import { NotFoundError, BadRequestError } from '../../core/errors/custom.error';

export class MediaService {
  /**
   * Process and upload a file to Cloudinary, then save metadata to DB
   */
  async uploadMedia(
    file: Express.Multer.File,
    metadata: { module: string; alt?: string; caption?: string; tags?: string[] },
    userId: string
  ): Promise<IMediaDocument> {
    if (!file) {
      throw new BadRequestError('No file provided for upload');
    }

    // Determine target folder dynamically based on module
    const targetFolder = generateCloudinaryFolder(metadata.module);

    // Upload buffer to Cloudinary
    const uploadResult = await cloudinaryProvider.uploadStream(file.buffer, targetFolder);

    // Calculate generic aspect ratio (Cloudinary returns width/height for images)
    const width = uploadResult.width || 0;
    const height = uploadResult.height || 0;
    const aspectRatio = calculateAspectRatio(width, height);
    const format = uploadResult.format || getFileExtension(file.originalname);

    // Create readable size
    const mbSize = (uploadResult.bytes / (1024 * 1024)).toFixed(2) + ' MB';

    // Construct metadata
    const mediaData = {
      originalName: file.originalname,
      fileName: `${uploadResult.public_id}.${format}`,
      publicId: uploadResult.public_id,
      secureUrl: uploadResult.secure_url,
      url: uploadResult.url,
      folder: targetFolder,
      resourceType: uploadResult.resource_type,
      format: format,
      mimeType: file.mimetype,
      width,
      height,
      aspectRatio,
      bytes: uploadResult.bytes,
      size: mbSize,
      dominantColor: uploadResult.predominant?.dominant_color || undefined,
      alt: metadata.alt,
      caption: metadata.caption,
      tags: metadata.tags || [],
      uploadedBy: new Types.ObjectId(userId),
      createdBy: new Types.ObjectId(userId),
      updatedBy: new Types.ObjectId(userId),
    };

    return await mediaRepository.create(mediaData);
  }

  /**
   * Retrieve media by DB ID
   */
  async getMediaById(id: string): Promise<IMediaDocument> {
    const media = await mediaRepository.findById(id);
    if (!media) {
      throw new NotFoundError('Media not found');
    }
    return media;
  }

  /**
   * Update text metadata of a media record
   */
  async updateMedia(
    id: string,
    data: { alt?: string; caption?: string; tags?: string[] },
    userId: string
  ): Promise<IMediaDocument> {
    const media = await mediaRepository.findById(id);
    if (!media) {
      throw new NotFoundError('Media not found');
    }

    const updated = await mediaRepository.update(id, {
      ...data,
      updatedBy: new Types.ObjectId(userId),
    });

    if (!updated) throw new NotFoundError('Media not found after update attempt');
    return updated;
  }

  /**
   * Delete media (soft delete DB, hard delete from Cloudinary)
   * Note: Some systems prefer to keep Cloudinary files during soft delete.
   * According to general infrastructure patterns, if we soft-delete the DB record,
   * we might either leave Cloudinary alone or destroy it to save space.
   * Directive says "Delete works -> Delete from Cloudinary". 
   */
  async deleteMedia(id: string, userId: string): Promise<void> {
    const media = await mediaRepository.findById(id);
    if (!media) {
      throw new NotFoundError('Media not found');
    }

    // 1. Delete from Cloudinary
    await cloudinaryProvider.deleteResource(media.publicId, media.resourceType as 'image' | 'video' | 'raw' | 'auto');

    // 2. Soft delete from Database
    await mediaRepository.softDelete(id, userId);
  }
}

export const mediaService = new MediaService();
