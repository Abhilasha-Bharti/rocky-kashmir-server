import mongoose, { Schema } from 'mongoose';
import { APP_CONSTANTS } from '../../shared/constants';
import { ACCOUNT_STATUS } from './auth.constants';
import { IUser } from './auth.types';
import { hashPassword, comparePassword } from '../../utils/password.util';

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    phone: { type: String, trim: true },
    password: { type: String, select: false },
    role: {
      type: String,
      enum: Object.values(APP_CONSTANTS.ROLES),
      default: APP_CONSTANTS.ROLES.CLIENT,
    },
    permissions: [{ type: String }],
    profileImage: { type: String },
    emailVerified: { type: Boolean, default: false },
    accountStatus: {
      type: String,
      enum: Object.values(ACCOUNT_STATUS),
      default: ACCOUNT_STATUS.PENDING_VERIFICATION,
    },
    lastLogin: { type: Date },

    // Token Architecture
    refreshToken: { type: String, select: false },
    passwordResetToken: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
    emailVerificationToken: { type: String, select: false },
    emailVerificationExpires: { type: Date, select: false },

    // Audit Fields
    createdBy: { type: String },
    updatedBy: { type: String },
    deletedAt: { type: Date, index: true },
  },
  {
    timestamps: true,
  }
);

// Hash password before saving
UserSchema.pre<IUser>('save', async function () {
  if (!this.isModified('password') || !this.password) return;
  this.password = await hashPassword(this.password);
});

// Compare password method
UserSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
  if (!this.password) return false;
  return await comparePassword(candidatePassword, this.password);
};

export const User = mongoose.model<IUser>('User', UserSchema);
