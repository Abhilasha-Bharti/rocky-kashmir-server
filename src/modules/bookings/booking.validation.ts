import { z } from 'zod';
import { BOOKING_CONSTANTS } from './booking.constants';

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ObjectId');

const bookingStatusSchema = z.enum([
  BOOKING_CONSTANTS.STATUS.PENDING,
  BOOKING_CONSTANTS.STATUS.CONFIRMED,
  BOOKING_CONSTANTS.STATUS.PROCESSING,
  BOOKING_CONSTANTS.STATUS.COMPLETED,
  BOOKING_CONSTANTS.STATUS.CANCELLED,
  BOOKING_CONSTANTS.STATUS.REFUNDED,
]);

const paymentStatusSchema = z.enum([
  BOOKING_CONSTANTS.PAYMENT_STATUS.PENDING,
  BOOKING_CONSTANTS.PAYMENT_STATUS.PAID,
  BOOKING_CONSTANTS.PAYMENT_STATUS.FAILED,
  BOOKING_CONSTANTS.PAYMENT_STATUS.REFUNDED,
  BOOKING_CONSTANTS.PAYMENT_STATUS.PARTIAL,
]);

const paymentMethodSchema = z.enum([
  BOOKING_CONSTANTS.PAYMENT_METHOD.ONLINE,
  BOOKING_CONSTANTS.PAYMENT_METHOD.CASH,
  BOOKING_CONSTANTS.PAYMENT_METHOD.BANK_TRANSFER,
  BOOKING_CONSTANTS.PAYMENT_METHOD.UPI,
]);

export const createBookingSchema = {
  body: z.object({
    customerName: z.string().trim().min(1).max(BOOKING_CONSTANTS.LIMITS.NAME_MAX_LENGTH),
    email: z.string().trim().email().max(BOOKING_CONSTANTS.LIMITS.EMAIL_MAX_LENGTH),
    phone: z.string().trim().min(5).max(BOOKING_CONSTANTS.LIMITS.PHONE_MAX_LENGTH),
    country: z.string().trim().min(2).max(BOOKING_CONSTANTS.LIMITS.COUNTRY_MAX_LENGTH),
    
    packageId: objectIdSchema.optional(),
    packageName: z.string().trim().min(1),
    
    travelDate: z.string().datetime(),
    returnDate: z.string().datetime(),
    
    adults: z.number().int().min(1),
    children: z.number().int().min(0).optional().default(0),
    infants: z.number().int().min(0).optional().default(0),
    rooms: z.number().int().min(1).optional().default(1),
    
    pickupLocation: z.string().trim().optional(),
    dropLocation: z.string().trim().optional(),
    specialRequests: z.string().trim().max(BOOKING_CONSTANTS.LIMITS.NOTES_MAX_LENGTH).optional(),
    
    couponCode: z.string().trim().optional(),
    subtotal: z.number().min(0),
    discount: z.number().min(0).optional().default(0),
    tax: z.number().min(0).optional().default(0),
    totalAmount: z.number().min(0),
    
    paymentMethod: paymentMethodSchema.optional(),
    source: z.string().trim().optional(),
  }).refine((data) => {
    const travel = new Date(data.travelDate);
    const ret = new Date(data.returnDate);
    return ret >= travel;
  }, {
    message: "Return date cannot be earlier than travel date",
    path: ["returnDate"]
  }),
};

export const updateBookingSchema = {
  params: z.object({
    id: objectIdSchema,
  }),
  body: z.object({
    customerName: z.string().trim().max(BOOKING_CONSTANTS.LIMITS.NAME_MAX_LENGTH).optional(),
    email: z.string().trim().email().max(BOOKING_CONSTANTS.LIMITS.EMAIL_MAX_LENGTH).optional(),
    phone: z.string().trim().max(BOOKING_CONSTANTS.LIMITS.PHONE_MAX_LENGTH).optional(),
    country: z.string().trim().max(BOOKING_CONSTANTS.LIMITS.COUNTRY_MAX_LENGTH).optional(),
    
    packageName: z.string().trim().optional(),
    
    travelDate: z.string().datetime().optional(),
    returnDate: z.string().datetime().optional(),
    
    adults: z.number().int().min(1).optional(),
    children: z.number().int().min(0).optional(),
    infants: z.number().int().min(0).optional(),
    rooms: z.number().int().min(1).optional(),
    
    pickupLocation: z.string().trim().optional(),
    dropLocation: z.string().trim().optional(),
    specialRequests: z.string().trim().max(BOOKING_CONSTANTS.LIMITS.NOTES_MAX_LENGTH).optional(),
    
    subtotal: z.number().min(0).optional(),
    discount: z.number().min(0).optional(),
    tax: z.number().min(0).optional(),
    totalAmount: z.number().min(0).optional(),
    
    notes: z.string().trim().max(BOOKING_CONSTANTS.LIMITS.NOTES_MAX_LENGTH).optional(),
    assignedTo: objectIdSchema.optional(),
  }),
};

export const updateBookingStatusSchema = {
  params: z.object({
    id: objectIdSchema,
  }),
  body: z.object({
    bookingStatus: bookingStatusSchema,
  }),
};

export const updatePaymentStatusSchema = {
  params: z.object({
    id: objectIdSchema,
  }),
  body: z.object({
    paymentStatus: paymentStatusSchema,
    paymentMethod: paymentMethodSchema.optional(),
    paymentId: z.string().trim().optional(),
  }),
};
