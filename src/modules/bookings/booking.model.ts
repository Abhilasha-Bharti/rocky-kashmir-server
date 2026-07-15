import mongoose, { Schema } from 'mongoose';
import { IBookingDocument } from './booking.types';
import { BOOKING_CONSTANTS } from './booking.constants';

const BookingSchema = new Schema<IBookingDocument>(
  {
    bookingNumber: { type: String, required: true, unique: true, index: true },
    customerName: { type: String, required: true, trim: true, maxlength: BOOKING_CONSTANTS.LIMITS.NAME_MAX_LENGTH },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: BOOKING_CONSTANTS.LIMITS.EMAIL_MAX_LENGTH },
    phone: { type: String, required: true, trim: true, maxlength: BOOKING_CONSTANTS.LIMITS.PHONE_MAX_LENGTH },
    country: { type: String, required: true, trim: true, maxlength: BOOKING_CONSTANTS.LIMITS.COUNTRY_MAX_LENGTH },
    
    packageId: { type: Schema.Types.ObjectId, ref: 'Package' }, // Soft ref to future packages
    packageName: { type: String, required: true, trim: true },
    
    travelDate: { type: Date, required: true, index: true },
    returnDate: { type: Date, required: true },
    
    adults: { type: Number, required: true, min: 1 },
    children: { type: Number, default: 0, min: 0 },
    infants: { type: Number, default: 0, min: 0 },
    rooms: { type: Number, default: 1, min: 1 },
    
    pickupLocation: { type: String, trim: true },
    dropLocation: { type: String, trim: true },
    specialRequests: { type: String, trim: true },
    
    couponCode: { type: String, trim: true },
    subtotal: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    tax: { type: Number, default: 0, min: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    
    paymentStatus: {
      type: String,
      enum: Object.values(BOOKING_CONSTANTS.PAYMENT_STATUS),
      default: BOOKING_CONSTANTS.PAYMENT_STATUS.PENDING,
      index: true,
    },
    bookingStatus: {
      type: String,
      enum: Object.values(BOOKING_CONSTANTS.STATUS),
      default: BOOKING_CONSTANTS.STATUS.PENDING,
      index: true,
    },
    paymentMethod: {
      type: String,
      enum: Object.values(BOOKING_CONSTANTS.PAYMENT_METHOD),
    },
    paymentId: { type: String, trim: true },
    
    notes: { type: String, trim: true, maxlength: BOOKING_CONSTANTS.LIMITS.NOTES_MAX_LENGTH },
    assignedTo: { type: Schema.Types.ObjectId, ref: 'User' },
    source: { type: String, trim: true },
    
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    deletedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    
    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: { type: Date },
  },
  {
    timestamps: true,
  }
);

// Indexes for common queries
BookingSchema.index({ createdAt: -1 });
BookingSchema.index({ email: 1 });
BookingSchema.index({ paymentStatus: 1, bookingStatus: 1 });

export const BookingModel = mongoose.model<IBookingDocument>('Booking', BookingSchema);
