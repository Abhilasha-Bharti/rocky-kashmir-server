import multer from 'multer';
import { Request } from 'express';
import { APP_CONSTANTS } from '../shared/constants';
import { FileUploadError } from '../core/errors/custom.error';

const storage = multer.memoryStorage();

const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const isImage = (APP_CONSTANTS.FILE_UPLOAD.ALLOWED_IMAGE_TYPES as readonly string[]).includes(file.mimetype);
  const isDoc = (APP_CONSTANTS.FILE_UPLOAD.ALLOWED_DOC_TYPES as readonly string[]).includes(file.mimetype);

  if (isImage || isDoc) {
    cb(null, true);
  } else {
    cb(new FileUploadError(`Invalid file type. Allowed: ${[...APP_CONSTANTS.FILE_UPLOAD.ALLOWED_IMAGE_TYPES, ...APP_CONSTANTS.FILE_UPLOAD.ALLOWED_DOC_TYPES].join(', ')}`));
  }
};

export const upload = multer({
  storage,
  limits: {
    fileSize: APP_CONSTANTS.FILE_UPLOAD.MAX_SIZE_MB * 1024 * 1024,
  },
  fileFilter,
});
