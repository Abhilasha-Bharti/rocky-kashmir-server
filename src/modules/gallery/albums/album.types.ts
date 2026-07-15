import { Document, Types } from 'mongoose';
import { ALBUM_CONSTANTS } from './album.constants';

export type AlbumVisibilityType = typeof ALBUM_CONSTANTS.VISIBILITY[keyof typeof ALBUM_CONSTANTS.VISIBILITY];
export type AlbumStatusType = typeof ALBUM_CONSTANTS.STATUS[keyof typeof ALBUM_CONSTANTS.STATUS];

export interface IAlbum {
  name: string;
  slug: string;
  title?: string;
  description?: string;
  
  coverPhoto?: Types.ObjectId;
  collections: Types.ObjectId[];
  photos: Types.ObjectId[];
  
  visibility: AlbumVisibilityType;
  passwordHash?: string;
  accessToken?: string;
  expiresAt?: Date;
  status: AlbumStatusType;
  
  featured: boolean;
  allowDownload: boolean;
  allowComments: boolean;
  allowShare: boolean;
  allowFavorites: boolean;
  
  viewCount: number;
  downloadCount: number;
  sortOrder: number;
  
  seoTitle?: string;
  seoDescription?: string;
  
  createdBy: Types.ObjectId;
  updatedBy: Types.ObjectId;
  deletedBy?: Types.ObjectId;
  
  isDeleted: boolean;
  deletedAt?: Date;
}

export interface IAlbumDocument extends IAlbum, Document {
  createdAt: Date;
  updatedAt: Date;
}
