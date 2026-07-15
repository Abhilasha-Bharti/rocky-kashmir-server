import { Document, Types } from 'mongoose';
import { BOOKING_CONSTANTS } from './booking.constants';

export type BookingStatusType = typeof BOOKING_CONSTANTS.STATUS[keyof typeof BOOKING_CONSTANTS.STATUS];
export type PaymentStatusType = typeof BOOKING_CONSTANTS.PAYMENT_STATUS[keyof typeof BOOKING_CONSTANTS.PAYMENT_STATUS];
export type PaymentMethodType = typeof BOOKING_CONSTANTS.PAYMENT_METHOD[keyof typeof BOOKING_CONSTANTS.PAYMENT_METHOD];

export interface IBooking {
  bookingNumber: string;
  customerName: string;
  email: string;
  phone: string;
  country: string;
  
  packageId?: Types.ObjectId; // Optional link to actual package if it exists
  packageName: string;
  
  travelDate: Date;
  returnDate: Date;
  
  adults: number;
  children: number;
  infants: number;
  rooms: number;
  
  pickupLocation?: string;
  dropLocation?: string;
  specialRequests?: string;
  
  couponCode?: string;
  subtotal: number;
  discount: number;
  tax: number;
  totalAmount: number;
  
  paymentStatus: PaymentStatusType;
  bookingStatus: BookingStatusType;
  paymentMethod?: PaymentMethodType;
  paymentId?: string;
  
  notes?: string;
  assignedTo?: Types.ObjectId;
  source?: string;
  
  createdBy?: Types.ObjectId; // E.g., user who made it (could be public, so optional)
  updatedBy?: Types.ObjectId;
  deletedBy?: Types.ObjectId;
  
  isDeleted: boolean;
  deletedAt?: Date;
}

export interface IBookingDocument extends IBooking, Document {
  createdAt: Date;
  updatedAt: Date;
}
