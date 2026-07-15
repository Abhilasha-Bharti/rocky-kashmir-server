import { Request, Response } from 'express';
import { mediaService } from './media.service';
import { HTTP_STATUS } from '../../shared/constants';
import { BadRequestError } from '../../core/errors/custom.error';
import { uploadMediaMetadataSchema, updateMediaSchema } from './media.validation';

export class MediaController {
  uploadMedia = async (req: Request, res: Response): Promise<void> => {
    // 1. Ensure file exists
    if (!req.file) {
      throw new BadRequestError('Image file is required');
    }

    // 2. Validate body metadata
    const parsedData = uploadMediaMetadataSchema.parse({ body: req.body });

    // 3. Process Upload
    const userId = req.user!.id;
    const media = await mediaService.uploadMedia(req.file, parsedData.body, userId);

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: 'Media uploaded successfully',
      data: media,
    });
  };

  getMediaById = async (req: Request, res: Response): Promise<void> => {
    const media = await mediaService.getMediaById(req.params.id as string);
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Media retrieved successfully',
      data: media,
    });
  };

  updateMedia = async (req: Request, res: Response): Promise<void> => {
    const parsedData = updateMediaSchema.parse({ params: req.params, body: req.body });
    const userId = req.user!.id;
    
    const media = await mediaService.updateMedia(parsedData.params.id, parsedData.body, userId);
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Media metadata updated successfully',
      data: media,
    });
  };

  deleteMedia = async (req: Request, res: Response): Promise<void> => {
    const userId = req.user!.id;
    await mediaService.deleteMedia(req.params.id as string, userId);
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Media deleted successfully',
    });
  };
}

export const mediaController = new MediaController();
