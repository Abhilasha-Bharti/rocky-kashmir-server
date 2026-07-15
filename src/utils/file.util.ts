import { APP_CONSTANTS } from '../shared/constants';
import { FileUploadError } from '../core/errors/custom.error';

export const validateImageMimeType = (mimeType: string): void => {
  if (!(APP_CONSTANTS.FILE_UPLOAD.ALLOWED_IMAGE_TYPES as readonly string[]).includes(mimeType)) {
    throw new FileUploadError(`Invalid image type. Allowed types: ${APP_CONSTANTS.FILE_UPLOAD.ALLOWED_IMAGE_TYPES.join(', ')}`);
  }
};

export const validateFileSize = (sizeBytes: number): void => {
  const maxBytes = APP_CONSTANTS.FILE_UPLOAD.MAX_SIZE_MB * 1024 * 1024;
  if (sizeBytes > maxBytes) {
    throw new FileUploadError(`File too large. Maximum size is ${APP_CONSTANTS.FILE_UPLOAD.MAX_SIZE_MB}MB.`);
  }
};
