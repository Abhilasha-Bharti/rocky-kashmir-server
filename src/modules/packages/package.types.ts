import { Types, Document } from 'mongoose';
import { PackageStatusType, PackageDifficultyType, PackageAvailabilityType, PackageSeasonType, PackagePriceType } from './package.constants';

export interface IItineraryDay {
  day: number;
  title: string;
  description: string;
  meals?: string[];
  accommodation?: string;
  activities?: string[];
  transfers?: string[];
}

export interface IPackage {
  packageCode: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  
  // Pricing
  basePrice: number;
  discountPrice?: number;
  currency: string;
  priceType: PackagePriceType;
  
  // Trip
  duration: number;
  days: number;
  nights: number;
  
  // Guests
  minGuests: number;
  maxGuests: number;
  
  // Media
  coverImage?: Types.ObjectId;
  bannerImage?: Types.ObjectId;
  gallery: Types.ObjectId[];
  
  // Destination
  location: string;
  pickupPoint: string;
  dropPoint: string;
  
  // Arrays
  inclusions: string[];
  exclusions: string[];
  highlights: string[];
  tags: string[];
  
  // Itinerary
  itinerary: IItineraryDay[];
  
  // SEO
  seoTitle?: string;
  seoDescription?: string;
  
  // Enums
  status: PackageStatusType;
  difficulty: PackageDifficultyType;
  availability: PackageAvailabilityType;
  season: PackageSeasonType;
  
  // Flags
  featured: boolean;
  popular: boolean;
  bookingOpen: boolean;
  seatsAvailable?: number;
  
  // Audit
  createdBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
  deletedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
  isDeleted: boolean;
}

export interface IPackageDocument extends IPackage, Document {
  _id: Types.ObjectId;
}
