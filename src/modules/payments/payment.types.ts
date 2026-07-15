import { Types, Document } from 'mongoose';
import { PaymentStatusType, PaymentMethodType, PaymentProviderType, PaymentCurrencyType } from './payment.constants';

export interface IPayment {
  booking: Types.ObjectId;
  package?: Types.ObjectId;
  user: Types.ObjectId;
  
  paymentNumber: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  
  amount: number;
  discountAmount?: number;
  taxAmount?: number;
  finalAmount: number;
  refundAmount?: number;
  
  currency: PaymentCurrencyType;
  description?: string;
  receipt: string;
  notes?: Record<string, string>;
  gatewayResponse?: Record<string, unknown>;
  
  paymentMethod: PaymentMethodType;
  paymentProvider: PaymentProviderType;
  status: PaymentStatusType;
  
  paidAt?: Date;
  refundedAt?: Date;
  
  createdBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
  deletedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
  isDeleted: boolean;
}

export interface IPaymentDocument extends IPayment, Document {
  _id: Types.ObjectId;
}
