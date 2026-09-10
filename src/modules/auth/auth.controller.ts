import { Request, Response } from 'express';
import { authService } from './auth.service';
import { createdResponse, successResponse } from '../../core/response/response.handler';
import { APP_CONSTANTS } from '../../shared/constants';
import { env } from '../../config/env.config';

export class AuthController {
  private setCookies(res: Response, accessToken: string, refreshToken: string, rememberMe: boolean = false) {
    const cookieOptions = {
      httpOnly: true,
      secure: env.NODE_ENV === 'production',
      sameSite: 'strict' as const,
      path: '/',
    };

    res.cookie(APP_CONSTANTS.AUTH.TOKEN_COOKIE_NAME, accessToken, {
      ...cookieOptions,
      maxAge: 15 * 60 * 1000, // 15 mins for access token
    });

    res.cookie(APP_CONSTANTS.AUTH.REFRESH_COOKIE_NAME, refreshToken, {
      ...cookieOptions,
      ...(rememberMe ? { maxAge: 30 * 24 * 60 * 60 * 1000 } : {}), // 30 days if rememberMe, else Session Cookie
    });
  }

  private clearCookies(res: Response) {
    res.clearCookie(APP_CONSTANTS.AUTH.TOKEN_COOKIE_NAME);
    res.clearCookie(APP_CONSTANTS.AUTH.REFRESH_COOKIE_NAME);
  }

  public register = async (req: Request, res: Response) => {
    const result = await authService.register(req.body);
    this.setCookies(res, result.accessToken, result.refreshToken, false);

    createdResponse({
      res,
      message: 'User registered successfully',
      data: { user: result.user, accessToken: result.accessToken }, // Also returning in payload for clients preferring Bearer
    });
  };

  public login = async (req: Request, res: Response) => {
    const { rememberMe, ...loginData } = req.body;
    const result = await authService.login(loginData);
    this.setCookies(res, result.accessToken, result.refreshToken, rememberMe);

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

  public refreshToken = async (req: Request, res: Response) => {
    const token = req.cookies[APP_CONSTANTS.AUTH.REFRESH_COOKIE_NAME];
    
    // Pass to service, which will verify it and check against DB for rotation
    const result = await authService.refreshToken(token);
    
    // We check if the existing token was a session cookie or a persistent one by checking if maxAge exists, 
    // but typically we can assume if they are refreshing, we want to maintain the cookie state. 
    // Wait, we don't know the original rememberMe state here natively unless we decode it or store it. 
    // For now, let's keep the refresh token as a Session Cookie if they didn't rememberMe, 
    // but the simplest way is to check the JWT iat/exp or just leave it as Session Cookie (by omitting rememberMe).
    // Better yet: if they are still within the session, omit rememberMe so it stays a session cookie.
    this.setCookies(res, result.accessToken, result.refreshToken, result.rememberMe);
    
    successResponse({
      res,
      message: 'Token refreshed successfully',
      data: { user: result.user, accessToken: result.accessToken },
    });
  };

  public getMe = async (req: Request, res: Response) => {
    const user = await authService.getMe(req.user!.id);
    successResponse({ res, message: 'User profile fetched', data: { user } });
  };
}

export const authController = new AuthController();
