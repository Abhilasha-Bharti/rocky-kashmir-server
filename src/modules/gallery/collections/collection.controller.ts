import { Request, Response } from 'express';
import { collectionService } from './collection.service';
import { HTTP_STATUS } from '../../../shared/constants';

export class CollectionController {
  createCollection = async (req: Request, res: Response): Promise<void> => {
    const userId = req.user!.id;
    const collection = await collectionService.createCollection(req.body, userId);
    
    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      data: collection,
    });
  };

  getCollections = async (req: Request, res: Response): Promise<void> => {
    const result = await collectionService.getCollections(req.query);
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: result.data,
      meta: result.meta,
    });
  };

  getCollectionById = async (req: Request, res: Response): Promise<void> => {
    const collection = await collectionService.getCollectionById(req.params.id as string);
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: collection,
    });
  };

  updateCollection = async (req: Request, res: Response): Promise<void> => {
    const userId = req.user!.id;
    const collection = await collectionService.updateCollection(req.params.id as string, req.body, userId);
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: collection,
    });
  };

  deleteCollection = async (req: Request, res: Response): Promise<void> => {
    const userId = req.user!.id;
    await collectionService.deleteCollection(req.params.id as string, userId);
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: null,
    });
  };
}

export const collectionController = new CollectionController();
