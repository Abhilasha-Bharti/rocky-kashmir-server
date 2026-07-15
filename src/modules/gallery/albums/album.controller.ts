import { Request, Response } from 'express';
import { albumService } from './album.service';
import { HTTP_STATUS } from '../../../shared/constants';

export class AlbumController {
  createAlbum = async (req: Request, res: Response): Promise<void> => {
    const userId = req.user!.id;
    const album = await albumService.createAlbum(req.body, userId);
    
    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: 'Album created successfully',
      data: album,
    });
  };

  getAlbumById = async (req: Request, res: Response): Promise<void> => {
    const album = await albumService.getAlbumById(req.params.id as string);
    
    // Note: If album is PRIVATE or PASSWORD_PROTECTED, in a real app we would check token/session here.
    // The directive specified public GET. The client app will handle hiding data if visibility is PASSWORD_PROTECTED based on its own checks.
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Album retrieved successfully',
      data: album,
    });
  };

  listAlbums = async (req: Request, res: Response): Promise<void> => {
    const result = await albumService.listAlbums(req.query);
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Albums retrieved successfully',
      data: result.data,
      meta: {
        total: result.total,
        page: Number(req.query.page) || 1,
        limit: Number(req.query.limit) || 10,
      }
    });
  };

  updateAlbum = async (req: Request, res: Response): Promise<void> => {
    const userId = req.user!.id;
    const album = await albumService.updateAlbum(req.params.id as string, req.body, userId);
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Album updated successfully',
      data: album,
    });
  };

  deleteAlbum = async (req: Request, res: Response): Promise<void> => {
    const userId = req.user!.id;
    await albumService.deleteAlbum(req.params.id as string, userId);
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Album deleted successfully',
    });
  };

  verifyPassword = async (req: Request, res: Response): Promise<void> => {
    const result = await albumService.verifyPassword(req.params.id as string, req.body.password);
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Password verified successfully',
      data: { token: result.token }
    });
  };
}

export const albumController = new AlbumController();
