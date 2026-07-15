import { Request, Response } from 'express';
import { packageService } from './package.service';
import { asyncHandler } from '../../core/handlers/async.handler';
import { successResponse } from '../../core/response/response.handler';
import { HTTP_STATUS } from '../../shared/constants';

export class PackageController {
  /**
   * Create a package
   */
  createPackage = asyncHandler(async (req: Request, res: Response) => {
    // Add createdBy from auth token
    const data = {
      ...req.body,
      createdBy: req.user?.id,
    };
    
    const pkg = await packageService.createPackage(data);
    
    successResponse({ res, 
      statusCode: HTTP_STATUS.CREATED,
      message: 'Package created successfully',
      data: pkg,
    });
  });

  /**
   * Get all packages with filtering/pagination
   */
  getPackages = asyncHandler(async (req: Request, res: Response) => {
    const result = await packageService.getPackages(req.query);
    
    successResponse({ res, 
      statusCode: HTTP_STATUS.OK,
      message: 'Packages retrieved successfully',
      data: result.data,
      meta: {
        total: result.total,
        page: Number(req.query.page) || 1,
        limit: Number(req.query.limit) || 10,
      },
    });
  });

  /**
   * Get featured packages
   */
  getFeaturedPackages = asyncHandler(async (req: Request, res: Response) => {
    const limit = req.query.limit ? Number(req.query.limit) : 6;
    const packages = await packageService.getFeaturedPackages(limit);
    
    successResponse({ res, 
      statusCode: HTTP_STATUS.OK,
      message: 'Featured packages retrieved successfully',
      data: packages,
    });
  });

  /**
   * Get popular packages
   */
  getPopularPackages = asyncHandler(async (req: Request, res: Response) => {
    const limit = req.query.limit ? Number(req.query.limit) : 6;
    const packages = await packageService.getPopularPackages(limit);
    
    successResponse({ res, 
      statusCode: HTTP_STATUS.OK,
      message: 'Popular packages retrieved successfully',
      data: packages,
    });
  });

  /**
   * Get a single package by ID
   */
  getPackage = asyncHandler(async (req: Request, res: Response) => {
    const pkg = await packageService.getPackageById((req.params.id as string));
    
    successResponse({ res, 
      statusCode: HTTP_STATUS.OK,
      message: 'Package retrieved successfully',
      data: pkg,
    });
  });

  /**
   * Update a package
   */
  updatePackage = asyncHandler(async (req: Request, res: Response) => {
    const data = {
      ...req.body,
      updatedBy: req.user?.id,
    };
    
    const pkg = await packageService.updatePackage((req.params.id as string), data);
    
    successResponse({ res, 
      statusCode: HTTP_STATUS.OK,
      message: 'Package updated successfully',
      data: pkg,
    });
  });

  /**
   * Delete a package (Soft Delete)
   */
  deletePackage = asyncHandler(async (req: Request, res: Response) => {
    await packageService.deletePackage((req.params.id as string), req.user!.id);
    
    successResponse({ res, 
      statusCode: HTTP_STATUS.OK,
      message: 'Package deleted successfully',
    });
  });
}

export const packageController = new PackageController();
