import { Request, Response } from 'express';
import { photoService } from './photo.service';
import { HTTP_STATUS } from '../../../shared/constants';

export class PhotoController {
  createPhoto = async (req: Request, res: Response): Promise<void> => {
    const userId = req.user!.id;
    const photo = await photoService.createPhoto(req.body, userId);
    
    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: 'Photo created successfully',
      data: photo,
    });
  };

  getPhotoById = async (req: Request, res: Response): Promise<void> => {
    const photo = await photoService.getPhotoById(req.params.id as string);
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Photo retrieved successfully',
      data: photo,
    });
  };

  listPhotos = async (req: Request, res: Response): Promise<void> => {
    const result = await photoService.listPhotos(req.query);
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Photos retrieved successfully',
      data: result.data,
      meta: {
        total: result.total,
        page: Number(req.query.page) || 1,
        limit: Number(req.query.limit) || 10,
      }
    });
  };

  updatePhoto = async (req: Request, res: Response): Promise<void> => {
    const userId = req.user!.id;
    const photo = await photoService.updatePhoto(req.params.id as string, req.body, userId);
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Photo updated successfully',
      data: photo,
    });
  };

  deletePhoto = async (req: Request, res: Response): Promise<void> => {
    const userId = req.user!.id;
    await photoService.deletePhoto(req.params.id as string, userId);
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Photo deleted successfully',
    });
  };
}

export const photoController = new PhotoController();
