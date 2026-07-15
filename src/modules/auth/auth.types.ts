import { Document } from 'mongoose';
import { RoleType } from '../../shared/constants';
import { AccountStatusType } from './auth.constants';

export interface IUser extends Document {
  name: string;
  email: string;
  phone?: string;
  password?: string;
  role: RoleType;
  permissions: string[];
  profileImage?: string;
  emailVerified: boolean;
  accountStatus: AccountStatusType;
  lastLogin?: Date;
  
  // Future-ready Token Architecture
  refreshToken?: string;
  passwordResetToken?: string;
  passwordResetExpires?: Date;
  emailVerificationToken?: string;
  emailVerificationExpires?: Date;

  // Audit Fields
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string;
  updatedBy?: string;
  deletedAt?: Date;

  // Methods
  comparePassword(candidatePassword: string): Promise<boolean>;
}

export type CreateUserInput = Pick<IUser, 'name' | 'email' | 'password' | 'phone' | 'role'>;
export type SafeUser = Omit<IUser, 'password' | 'comparePassword' | 'refreshToken' | 'passwordResetToken' | 'passwordResetExpires' | 'emailVerificationToken' | 'emailVerificationExpires'>;
