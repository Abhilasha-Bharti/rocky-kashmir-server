import { v2 as cloudinary, UploadApiOptions, UploadApiResponse } from 'cloudinary';
import { env } from '../../config/env.config';
import { InternalServerError } from '../../core/errors/custom.error';
import logger from '../../config/logger.config';
// Configure Cloudinary globally once
cloudinary.config({
  cloud_name: env.CLOUDINARY_CLOUD_NAME,
  api_key: env.CLOUDINARY_API_KEY,
  api_secret: env.CLOUDINARY_API_SECRET,
});

export class CloudinaryProvider {
  /**
   * Upload a file buffer to Cloudinary using a stream.
   * This is optimal since we are receiving files in memory from Multer.
   */
  async uploadStream(
    buffer: Buffer,
    folder: string,
    options: Partial<UploadApiOptions> = {}
  ): Promise<UploadApiResponse> {
    return new Promise((resolve, reject) => {
      const defaultOptions: UploadApiOptions = {
        folder,
        resource_type: 'auto',
        use_filename: true,
        unique_filename: true,
        overwrite: false,
      };

      const finalOptions = { ...defaultOptions, ...options };

      const uploadStream = cloudinary.uploader.upload_stream(
        finalOptions,
        (error, result) => {
          if (error) {
            logger.error({ err: error }, 'Cloudinary upload failed:');
            reject(new InternalServerError('Failed to upload media to Cloudinary'));
          } else if (result) {
            resolve(result);
          } else {
            reject(new InternalServerError('Unknown error during Cloudinary upload'));
          }
        }
      );

      // Write the buffer to the stream and end it
      uploadStream.end(buffer);
    });
  }

  /**
   * Delete a resource from Cloudinary by its public ID.
   */
  async deleteResource(publicId: string, resourceType: 'image' | 'video' | 'raw' | 'auto' = 'image'): Promise<boolean> {
    try {
      const result = await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
      // Depending on the cloudinary setup, it returns { result: 'ok' } or 'not found'
      return result.result === 'ok';
    } catch (error) {
      logger.error({ err: error }, `Cloudinary deletion failed for publicId: ${publicId}`);
      throw new InternalServerError('Failed to delete media from Cloudinary');
    }
  }

  /**
   * Generate an optimized URL for an existing Cloudinary resource
   */
  getOptimizedUrl(publicId: string, options: Record<string, unknown> = {}): string {
    return cloudinary.url(publicId, {
      fetch_format: 'auto',
      quality: 'auto',
      ...options,
    });
  }

  /**
   * Generate a Thumbnail URL (typically square and small)
   */
  getThumbnailUrl(publicId: string, width = 300, height = 300): string {
    return cloudinary.url(publicId, {
      fetch_format: 'auto',
      quality: 'auto:low',
      crop: 'fill',
      width,
      height,
    });
  }

  /**
   * Generate a responsive URL for standard rendering
   */
  getResponsiveUrl(publicId: string, width: number): string {
    return cloudinary.url(publicId, {
      fetch_format: 'auto',
      quality: 'auto:good',
      crop: 'scale',
      width,
    });
  }

  /**
   * Generate a WebP explicitly
   */
  getWebPUrl(publicId: string, options: Record<string, unknown> = {}): string {
    return cloudinary.url(publicId, {
      fetch_format: 'webp',
      quality: 'auto',
      ...options,
    });
  }

  /**
   * Generate an AVIF explicitly
   */
  getAvifUrl(publicId: string, options: Record<string, unknown> = {}): string {
    return cloudinary.url(publicId, {
      fetch_format: 'avif',
      quality: 'auto',
      ...options,
    });
  }

  /**
   * Generate a heavily blurred placeholder for lazy loading
   */
  getBlurPlaceholderUrl(publicId: string): string {
    return cloudinary.url(publicId, {
      fetch_format: 'auto',
      quality: 'auto:eco',
      width: 50, // very small
      crop: 'scale',
      effect: 'blur:1000',
    });
  }
}

// Export as a singleton
export const cloudinaryProvider = new CloudinaryProvider();
