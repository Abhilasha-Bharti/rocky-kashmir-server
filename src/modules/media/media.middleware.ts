 
import multer from 'multer';
import { Request } from 'express';
import { MEDIA_CONSTANTS } from './media.constants';
import { BadRequestError } from '../../core/errors/custom.error';

const storage = multer.memoryStorage();

const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  if (MEDIA_CONSTANTS.ALLOWED_MIME_TYPES.includes(file.mimetype as typeof MEDIA_CONSTANTS.ALLOWED_MIME_TYPES[number])) {
    cb(null, true);
  } else {
    cb(new BadRequestError(`Unsupported file format. Allowed: ${MEDIA_CONSTANTS.ALLOWED_MIME_TYPES.join(', ')}`));
  }
};

export const uploadMiddleware = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MEDIA_CONSTANTS.FILE.MAX_SIZE_BYTES,
  },
});
