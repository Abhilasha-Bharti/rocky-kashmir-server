import { Request, Response } from 'express';
import { userService } from './user.service';
import { successResponse } from '../../core/response/response.handler';
import { APP_CONSTANTS } from '../../shared/constants';
import { AuthorizationError } from '../../core/errors/custom.error';

export class UserController {
  public getUsers = async (req: Request, res: Response) => {
    const result = await userService.getUsers(req.query);
    successResponse({
      res,
      message: 'Users fetched successfully',
      data: result.users,
      meta: { total: result.total, pages: result.pages },
    });
  };

  public getUserById = async (req: Request, res: Response) => {
    const user = await userService.getUserById(req.params.id as string);
    successResponse({
      res,
      message: 'User fetched successfully',
      data: user,
    });
  };

  private checkRoleHierarchy(updaterRole: string, targetRole: string) {
    if (updaterRole === APP_CONSTANTS.ROLES.SUPER_ADMIN) return true;
    
    if (updaterRole === APP_CONSTANTS.ROLES.ADMIN) {
      if (targetRole === APP_CONSTANTS.ROLES.SUPER_ADMIN || targetRole === APP_CONSTANTS.ROLES.ADMIN) {
        throw new AuthorizationError('Admin cannot manage Super Admin or other Admins');
      }
      return true;
    }

    if (updaterRole === APP_CONSTANTS.ROLES.MANAGER) {
      if (
        targetRole === APP_CONSTANTS.ROLES.SUPER_ADMIN || 
        targetRole === APP_CONSTANTS.ROLES.ADMIN || 
        targetRole === APP_CONSTANTS.ROLES.MANAGER
      ) {
        throw new AuthorizationError('Manager cannot manage higher or equal roles');
      }
      return true;
    }
    
    throw new AuthorizationError('Unauthorized to manage this role');
  }

  public createUser = async (req: Request, res: Response) => {
    this.checkRoleHierarchy(req.user!.role, req.body.role);
    
    const user = await userService.createUser(req.body, req.user!.id);
    successResponse({
      res,
      statusCode: 201,
      message: 'User created successfully',
      data: user,
    });
  };

  public updateUser = async (req: Request, res: Response) => {
    const targetUser = await userService.getUserById(req.params.id as string);
    
    // Prevent modifying a higher/equal role user
    this.checkRoleHierarchy(req.user!.role, targetUser.role);
    
    // Prevent elevating a user to a role we can't create
    if (req.body.role) {
      this.checkRoleHierarchy(req.user!.role, req.body.role);
    }

    const user = await userService.updateUser(req.params.id as string, req.body, req.user!.id);
    successResponse({
      res,
      message: 'User updated successfully',
      data: user,
    });
  };

  public deleteUser = async (req: Request, res: Response) => {
    const targetUser = await userService.getUserById(req.params.id as string);
    this.checkRoleHierarchy(req.user!.role, targetUser.role);

    await userService.deleteUser(req.params.id as string, req.user!.id);
    successResponse({
      res,
      message: 'User deactivated successfully',
    });
  };
}

export const userController = new UserController();
