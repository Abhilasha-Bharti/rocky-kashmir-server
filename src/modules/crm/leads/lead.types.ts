import { Document, Types } from 'mongoose';
import { CRM_CONSTANTS } from './lead.constants';

export type InquiryType = typeof CRM_CONSTANTS.INQUIRY_TYPE[keyof typeof CRM_CONSTANTS.INQUIRY_TYPE];
export type LeadSource = typeof CRM_CONSTANTS.LEAD_SOURCE[keyof typeof CRM_CONSTANTS.LEAD_SOURCE];
export type LeadStatus = typeof CRM_CONSTANTS.LEAD_STATUS[keyof typeof CRM_CONSTANTS.LEAD_STATUS];
export type LeadPriority = typeof CRM_CONSTANTS.LEAD_PRIORITY[keyof typeof CRM_CONSTANTS.LEAD_PRIORITY];
export type TimelineAction = typeof CRM_CONSTANTS.TIMELINE_ACTION[keyof typeof CRM_CONSTANTS.TIMELINE_ACTION];

export interface ILeadNote {
  note: string;
  createdBy: Types.ObjectId | string;
  createdAt: Date;
  private: boolean;
}

export interface ILeadTimeline {
  action: TimelineAction;
  description: string;
  performedBy: Types.ObjectId | string;
  createdAt: Date;
  metadata?: Record<string, unknown>;
}

export interface ILead {
  // Identity
  leadNumber: string;

  // Customer Information
  firstName: string;
  lastName?: string;
  fullName: string;
  email?: string;
  phone: string;
  alternatePhone?: string;

  // Inquiry & Shoot Details
  inquiryType: InquiryType;
  preferredLocation?: string;
  preferredDate?: Date;
  preferredTime?: string;
  estimatedBudget?: number;
  quotationAmount?: number;
  expectedBudget?: number;
  numberOfPeople?: number;
  message?: string;

  // Metadata & Status
  source: LeadSource;
  status: LeadStatus;
  priority: LeadPriority;
  assignedTo?: Types.ObjectId | string;
  followUpDate?: Date;
  lastContactedAt?: Date;

  // Nested Arrays
  notes: ILeadNote[];
  timeline: ILeadTimeline[];
  tags: string[];

  // Conversion
  isConverted: boolean;
  convertedBooking?: Types.ObjectId | string; // maps to bookingId in Booking module
  convertedAt?: Date;

  // Request Metadata
  ipAddress?: string;
  userAgent?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  // Audit fields
  createdBy?: Types.ObjectId | string;
  updatedBy?: Types.ObjectId | string;
  deletedBy?: Types.ObjectId | string;
  isDeleted?: boolean;
  deletedAt?: Date;
}

export interface ILeadDocument extends ILead, Document {
  createdAt: Date;
  updatedAt: Date;
}

// Custom Counter Interface for leadNumber generation
export interface ICounterDocument {
  _id: string; // Will store "leadId"
  seq: number;
}
