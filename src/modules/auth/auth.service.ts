import { authRepository } from './auth.repository';
import { RegisterInput, LoginInput } from './auth.validation';
import { ConflictError, AuthenticationError } from '../../core/errors/custom.error';
import { generateAccessToken, generateRefreshToken } from '../../utils/token.util';
import { SafeUser } from './auth.types';
import { APP_CONSTANTS } from '../../shared/constants';

export class AuthService {
  public async register(input: RegisterInput): Promise<{ user: SafeUser; accessToken: string; refreshToken: string }> {
    const existingUser = await authRepository.findByEmail(input.email);
    if (existingUser) {
      throw new ConflictError('User with this email already exists');
    }

    const newUser = await authRepository.createUser({
      ...input,
      role: APP_CONSTANTS.ROLES.CLIENT,
    });

    const jwtPayload = {
      id: newUser._id.toString(),
      role: newUser.role,
      email: newUser.email,
    };

    const accessToken = generateAccessToken(jwtPayload);
    const refreshToken = generateRefreshToken(jwtPayload);

    await authRepository.updateRefreshToken(newUser._id.toString(), refreshToken);

    const userObj = newUser.toObject();
    delete userObj.password;
    delete userObj.refreshToken;

    return { user: userObj as SafeUser, accessToken, refreshToken };
  }

  public async login(input: LoginInput): Promise<{ user: SafeUser; accessToken: string; refreshToken: string }> {
    const user = await authRepository.findByEmail(input.email, true);
    if (!user) {
      throw new AuthenticationError('Invalid email or password');
    }

    const isPasswordValid = await user.comparePassword(input.password);
    if (!isPasswordValid) {
      throw new AuthenticationError('Invalid email or password');
    }

    // Account Status checks
    if (user.accountStatus === 'BLOCKED' || user.accountStatus === 'SUSPENDED') {
      throw new AuthenticationError(`Account is ${user.accountStatus.toLowerCase()}`);
    }

    const jwtPayload = {
      id: user._id.toString(),
      role: user.role,
      email: user.email,
    };

    const accessToken = generateAccessToken(jwtPayload);
    const refreshToken = generateRefreshToken(jwtPayload);

    await authRepository.updateRefreshToken(user._id.toString(), refreshToken);
    await authRepository.updateLastLogin(user._id.toString());

    const userObj = user.toObject();
    delete userObj.password;
    delete userObj.refreshToken;

    return { user: userObj as SafeUser, accessToken, refreshToken };
  }

  public async logout(userId: string): Promise<void> {
    await authRepository.updateRefreshToken(userId, null);
  }

  public async getMe(userId: string): Promise<SafeUser> {
    const user = await authRepository.findById(userId);
    if (!user) {
      throw new AuthenticationError('User not found');
    }

    const userObj = user.toObject();
    delete userObj.password;
    delete userObj.refreshToken;

    return userObj as SafeUser;
  }
}

export const authService = new AuthService();
