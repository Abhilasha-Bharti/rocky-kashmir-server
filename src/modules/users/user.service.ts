import { User } from '../auth/auth.model';
import { CreateUserBody, UpdateUserBody } from './user.validation';
import { NotFoundError, ConflictError } from '../../core/errors/custom.error';

import { ACCOUNT_STATUS } from '../auth/auth.constants';
import { SafeUser } from '../auth/auth.types';

export class UserService {
  public async getUsers(query: Record<string, unknown>): Promise<{ users: SafeUser[]; total: number; pages: number }> {
    const page = parseInt(query.page as string) || 1;
    const limit = parseInt(query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const filter: Record<string, unknown> = { accountStatus: { $ne: ACCOUNT_STATUS.DELETED } };

    if (query.role) {
      filter.role = query.role;
    }
    if (query.status) {
      filter.accountStatus = query.status;
    }
    if (query.includeDeleted === 'true') {
      delete filter.accountStatus;
    }
    if (query.search) {
      filter.$or = [
        { name: { $regex: query.search, $options: 'i' } },
        { email: { $regex: query.search, $options: 'i' } },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .select('-password -refreshToken -passwordResetToken -emailVerificationToken')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(filter),
    ]);

    return {
      users: users as unknown as SafeUser[],
      total,
      pages: Math.ceil(total / limit),
    };
  }

  public async getUserById(id: string): Promise<SafeUser> {
    const user = await User.findById(id).select('-password -refreshToken').lean();
    if (!user) {
      throw new NotFoundError('User not found');
    }
    return user as unknown as SafeUser;
  }

  public async createUser(data: CreateUserBody, creatorId: string): Promise<SafeUser> {
    const existingUser = await User.findOne({ email: data.email });
    if (existingUser) {
      throw new ConflictError('User with this email already exists');
    }

    const newUser = new User({
      ...data,
      createdBy: creatorId,
    });

    // Mongoose pre-save hook handles password hashing

    await newUser.save();
    
    const userObj = newUser.toObject();
    delete userObj.password;
    delete userObj.refreshToken;
    return userObj as SafeUser;
  }

  public async updateUser(id: string, data: UpdateUserBody, updaterId: string): Promise<SafeUser> {
    const user = await User.findById(id);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    if (data.email && data.email !== user.email) {
      const existingUser = await User.findOne({ email: data.email });
      if (existingUser) {
        throw new ConflictError('User with this email already exists');
      }
    }

    Object.assign(user, data);
    user.updatedBy = updaterId;

    // Mongoose pre-save hook handles password hashing

    await user.save();
    
    const userObj = user.toObject();
    delete userObj.password;
    delete userObj.refreshToken;
    return userObj as SafeUser;
  }

  public async deleteUser(id: string, updaterId: string): Promise<void> {
    const user = await User.findById(id);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    user.accountStatus = ACCOUNT_STATUS.DELETED;
    user.deletedAt = new Date();
    user.updatedBy = updaterId;
    user.refreshToken = undefined; // Force logout

    await user.save();
  }
}

export const userService = new UserService();
