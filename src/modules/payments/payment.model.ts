import { Schema, model } from 'mongoose';
import { IPaymentDocument } from './payment.types';
import { PAYMENT_CONSTANTS } from './payment.constants';

const paymentSchema = new Schema<IPaymentDocument>({
  booking: { type: Schema.Types.ObjectId, ref: 'Booking', required: true, index: true },
  package: { type: Schema.Types.ObjectId, ref: 'Package' },
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  
  paymentNumber: { type: String, required: true, unique: true, index: true },
  razorpayOrderId: { type: String, index: true },
  razorpayPaymentId: { type: String, index: true },
  razorpaySignature: { type: String },
  
  amount: { type: Number, required: true, min: 1 }, // Ensure > 0
  discountAmount: { type: Number, default: 0, min: 0 },
  taxAmount: { type: Number, default: 0, min: 0 },
  finalAmount: { type: Number, required: true, min: 0 }, // Ensure >= 0
  refundAmount: { type: Number, default: 0, min: 0 },
  
  currency: { 
    type: String, 
    enum: Object.values(PAYMENT_CONSTANTS.CURRENCY),
    default: PAYMENT_CONSTANTS.CURRENCY.INR 
  },
  description: { type: String },
  receipt: { type: String, required: true },
  notes: { type: Schema.Types.Mixed },
  gatewayResponse: { type: Schema.Types.Mixed }, // Dynamic response structure from Razorpay
  
  paymentMethod: { 
    type: String, 
    enum: Object.values(PAYMENT_CONSTANTS.METHOD),
    default: PAYMENT_CONSTANTS.METHOD.UNKNOWN
  },
  paymentProvider: { 
    type: String, 
    enum: Object.values(PAYMENT_CONSTANTS.PROVIDER),
    default: PAYMENT_CONSTANTS.PROVIDER.RAZORPAY
  },
  status: { 
    type: String, 
    enum: Object.values(PAYMENT_CONSTANTS.STATUS),
    default: PAYMENT_CONSTANTS.STATUS.CREATED,
    index: true 
  },
  
  paidAt: { type: Date },
  refundedAt: { type: Date },
  
  createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  deletedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  deletedAt: { type: Date },
  isDeleted: { type: Boolean, default: false }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
paymentSchema.index({ createdAt: -1 });

export const PaymentModel = model<IPaymentDocument>('Payment', paymentSchema);
