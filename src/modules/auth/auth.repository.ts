import { User } from './auth.model';
import { CreateUserInput, IUser } from './auth.types';

export class AuthRepository {
  public async findByEmail(email: string, includePassword = false): Promise<IUser | null> {
    const query = User.findOne({ email, deletedAt: null });
    if (includePassword) {
      query.select('+password');
    }
    return await query.exec();
  }

  public async findById(id: string): Promise<IUser | null> {
    return await User.findOne({ _id: id, deletedAt: null }).exec();
  }

  public async createUser(data: CreateUserInput): Promise<IUser> {
    const user = new User(data);
    return await user.save();
  }

  public async updateLastLogin(id: string): Promise<void> {
    await User.updateOne({ _id: id }, { lastLogin: new Date() }).exec();
  }

  public async updateRefreshToken(id: string, token: string | null): Promise<void> {
    await User.updateOne({ _id: id }, { refreshToken: token }).exec();
  }
}

export const authRepository = new AuthRepository();
