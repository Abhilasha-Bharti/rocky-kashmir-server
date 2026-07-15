import { Request, Response } from 'express';
import { authService } from './auth.service';
import { createdResponse, successResponse } from '../../core/response/response.handler';
import { APP_CONSTANTS } from '../../shared/constants';
import { env } from '../../config/env.config';

export class AuthController {
  private setCookies(res: Response, accessToken: string, refreshToken: string) {
    const cookieOptions = {
      httpOnly: true,
      secure: env.NODE_ENV === 'production',
      sameSite: 'strict' as const,
    };

    // Calculate maxAge by parsing string '7d', '15m' etc, for simplicity assuming ms values if strictly configured, 
    // or relying on session duration. Here we use ms representations
    res.cookie(APP_CONSTANTS.AUTH.TOKEN_COOKIE_NAME, accessToken, {
      ...cookieOptions,
      maxAge: 15 * 60 * 1000, // 15 mins
    });

    res.cookie(APP_CONSTANTS.AUTH.REFRESH_COOKIE_NAME, refreshToken, {
      ...cookieOptions,
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });
  }

  private clearCookies(res: Response) {
    res.clearCookie(APP_CONSTANTS.AUTH.TOKEN_COOKIE_NAME);
    res.clearCookie(APP_CONSTANTS.AUTH.REFRESH_COOKIE_NAME);
  }

  public register = async (req: Request, res: Response) => {
    const result = await authService.register(req.body);
    this.setCookies(res, result.accessToken, result.refreshToken);

    createdResponse({
      res,
      message: 'User registered successfully',
      data: { user: result.user, accessToken: result.accessToken }, // Also returning in payload for clients preferring Bearer
    });
  };

  public login = async (req: Request, res: Response) => {
    const result = await authService.login(req.body);
    this.setCookies(res, result.accessToken, result.refreshToken);

    successResponse({
      res,
      message: 'Login successful',
      data: { user: result.user, accessToken: result.accessToken },
    });
  };

  public logout = async (req: Request, res: Response) => {
    if (req.user) {
      await authService.logout(req.user.id);
    }
    this.clearCookies(res);
    successResponse({ res, message: 'Logout successful' });
  };

  public getMe = async (req: Request, res: Response) => {
    const user = await authService.getMe(req.user!.id);
    successResponse({ res, message: 'User profile fetched', data: { user } });
  };
}

export const authController = new AuthController();
