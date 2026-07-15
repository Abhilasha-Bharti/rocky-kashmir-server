import { Request, Response } from 'express';
import { categoryService } from './category.service';
import { HTTP_STATUS } from '../../../shared/constants';

export class CategoryController {
  createCategory = async (req: Request, res: Response): Promise<void> => {
    const userId = req.user!.id;
    const category = await categoryService.createCategory(req.body, userId);
    
    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      data: category,
    });
  };

  getCategories = async (req: Request, res: Response): Promise<void> => {
    const result = await categoryService.getCategories(req.query);
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: result.data,
      meta: result.meta,
    });
  };

  getCategoryById = async (req: Request, res: Response): Promise<void> => {
    const category = await categoryService.getCategoryById(req.params.id as string);
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: category,
    });
  };

  updateCategory = async (req: Request, res: Response): Promise<void> => {
    const userId = req.user!.id;
    const category = await categoryService.updateCategory(req.params.id as string, req.body, userId);
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: category,
    });
  };

  deleteCategory = async (req: Request, res: Response): Promise<void> => {
    const userId = req.user!.id;
    await categoryService.deleteCategory(req.params.id as string, userId);
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: null,
    });
  };
}

export const categoryController = new CategoryController();
