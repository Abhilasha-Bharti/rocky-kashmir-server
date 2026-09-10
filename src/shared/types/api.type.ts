import { RoleType } from '../constants';

export interface PaginationMeta {
  page: number;
  limit: number;
  totalDocs: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  meta?: Record<string, unknown> | PaginationMeta;
  errors?: unknown;
  code?: string;
}

export interface AuthenticatedUser {
  id: string;
  role: RoleType;
  email: string;
  permissions?: string[];
}

export interface RequestContext {
  reqId: string;
  user?: AuthenticatedUser;
}

export interface JwtPayload {
  id: string;
  role: RoleType;
  email: string;
  rememberMe?: boolean;
  permissions?: string[];
}

export interface CloudinaryUploadResult {
  url: string;
  publicId: string;
  format: string;
  bytes: number;
}
