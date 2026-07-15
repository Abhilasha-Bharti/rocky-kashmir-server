import { Schema, model } from 'mongoose';
import { IPackageDocument, IItineraryDay } from './package.types';
import { PACKAGE_CONSTANTS } from './package.constants';

const itineraryDaySchema = new Schema<IItineraryDay>({
  day: { type: Number, required: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  meals: [{ type: String, trim: true }],
  accommodation: { type: String, trim: true },
  activities: [{ type: String, trim: true }],
  transfers: [{ type: String, trim: true }],
}, { _id: false });

const packageSchema = new Schema<IPackageDocument>({
  packageCode: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, index: true },
  shortDescription: { type: String, required: true },
  description: { type: String, required: true },
  
  // Pricing
  basePrice: { type: Number, required: true, min: 0 },
  discountPrice: { type: Number, min: 0 },
  currency: { type: String, default: 'INR' },
  priceType: { 
    type: String, 
    enum: Object.values(PACKAGE_CONSTANTS.PRICE_TYPE),
    default: PACKAGE_CONSTANTS.PRICE_TYPE.PER_PERSON 
  },
  
  // Trip
  duration: { type: Number, required: true, min: 1 }, // in days/hours based on business logic, here days
  days: { type: Number, required: true, min: 1 },
  nights: { type: Number, required: true, min: 0 },
  
  // Guests
  minGuests: { type: Number, required: true, min: 1 },
  maxGuests: { type: Number, required: true, min: 1 },
  
  // Media
  coverImage: { type: Schema.Types.ObjectId, ref: 'Media' },
  bannerImage: { type: Schema.Types.ObjectId, ref: 'Media' },
  gallery: [{ type: Schema.Types.ObjectId, ref: 'Media' }],
  
  // Destination
  location: { type: String, required: true, index: true },
  pickupPoint: { type: String, required: true },
  dropPoint: { type: String, required: true },
  
  // Arrays
  inclusions: [{ type: String }],
  exclusions: [{ type: String }],
  highlights: [{ type: String }],
  tags: [{ type: String }],
  
  // Itinerary
  itinerary: [itineraryDaySchema],
  
  // SEO
  seoTitle: { type: String },
  seoDescription: { type: String },
  
  // Enums
  status: { 
    type: String, 
    enum: Object.values(PACKAGE_CONSTANTS.STATUS),
    default: PACKAGE_CONSTANTS.STATUS.DRAFT,
    index: true 
  },
  difficulty: {
    type: String,
    enum: Object.values(PACKAGE_CONSTANTS.DIFFICULTY),
    required: true
  },
  availability: {
    type: String,
    enum: Object.values(PACKAGE_CONSTANTS.AVAILABILITY),
    default: PACKAGE_CONSTANTS.AVAILABILITY.AVAILABLE
  },
  season: {
    type: String,
    enum: Object.values(PACKAGE_CONSTANTS.SEASON),
    required: true
  },
  
  // Flags
  featured: { type: Boolean, default: false, index: true },
  popular: { type: Boolean, default: false, index: true },
  bookingOpen: { type: Boolean, default: true },
  seatsAvailable: { type: Number },
  
  // Audit
  createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  deletedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  deletedAt: { type: Date },
  isDeleted: { type: Boolean, default: false, index: true }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
packageSchema.index({ createdAt: -1 });

export const PackageModel = model<IPackageDocument>('Package', packageSchema);
