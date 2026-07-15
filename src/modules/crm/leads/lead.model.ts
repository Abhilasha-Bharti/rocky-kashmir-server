import mongoose, { Schema } from 'mongoose';
import { ILeadDocument, ICounterDocument, ILeadNote, ILeadTimeline } from './lead.types';
import { CRM_CONSTANTS } from './lead.constants';

const LeadNoteSchema = new Schema<ILeadNote>({
  note: { type: String, required: true },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt: { type: Date, default: Date.now },
  private: { type: Boolean, default: false },
}, { _id: false });

const LeadTimelineSchema = new Schema<ILeadTimeline>({
  action: { type: String, enum: Object.values(CRM_CONSTANTS.TIMELINE_ACTION), required: true },
  description: { type: String, required: true },
  performedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt: { type: Date, default: Date.now },
  metadata: { type: Schema.Types.Mixed },
}, { _id: false });

const LeadSchema = new Schema<ILeadDocument>({
  // Identity
  leadNumber: { type: String, required: true, unique: true, index: true },

  // Customer Information
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, trim: true },
  fullName: { type: String, required: true, trim: true },
  email: { type: String, trim: true, lowercase: true, index: true },
  phone: { type: String, required: true, trim: true, index: true },
  alternatePhone: { type: String, trim: true },

  // Inquiry & Shoot Details
  inquiryType: { type: String, enum: Object.values(CRM_CONSTANTS.INQUIRY_TYPE), required: true },
  preferredLocation: { type: String, trim: true },
  preferredDate: { type: Date, index: true },
  preferredTime: { type: String, trim: true },
  estimatedBudget: { type: Number },
  quotationAmount: { type: Number },
  expectedBudget: { type: Number },
  numberOfPeople: { type: Number },
  message: { type: String },

  // Metadata & Status
  source: { type: String, enum: Object.values(CRM_CONSTANTS.LEAD_SOURCE), required: true, index: true },
  status: { type: String, enum: Object.values(CRM_CONSTANTS.LEAD_STATUS), default: CRM_CONSTANTS.LEAD_STATUS.NEW, index: true },
  priority: { type: String, enum: Object.values(CRM_CONSTANTS.LEAD_PRIORITY), default: CRM_CONSTANTS.LEAD_PRIORITY.MEDIUM, index: true },
  assignedTo: { type: Schema.Types.ObjectId, ref: 'User', index: true },
  followUpDate: { type: Date, index: true },
  lastContactedAt: { type: Date },

  // Nested Arrays
  notes: [LeadNoteSchema],
  timeline: [LeadTimelineSchema],
  tags: [{ type: String }],

  // Conversion
  isConverted: { type: Boolean, default: false },
  convertedBooking: { type: Schema.Types.ObjectId, ref: 'Booking' },
  convertedAt: { type: Date },

  // Request Metadata
  ipAddress: { type: String },
  userAgent: { type: String },
  utmSource: { type: String },
  utmMedium: { type: String },
  utmCampaign: { type: String },

  // Audit Fields
  createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  deletedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  isDeleted: { type: Boolean, default: false },
  deletedAt: { type: Date },
}, {
  timestamps: true,
});

// Compound Indexes for Search & Filtering
LeadSchema.index({ status: 1, assignedTo: 1 });
LeadSchema.index({ status: 1, priority: 1 });
LeadSchema.index({ source: 1, createdAt: -1 });

// Counter Schema for generating sequential IDs safely
const CounterSchema = new Schema<ICounterDocument>({
  _id: { type: String, required: true },
  seq: { type: Number, default: 0 },
});

export const CounterModel = mongoose.model<ICounterDocument>('Counter', CounterSchema);
export const LeadModel = mongoose.model<ILeadDocument>('Lead', LeadSchema);
