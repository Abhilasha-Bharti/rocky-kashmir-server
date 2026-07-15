import { z } from 'zod';
import { CRM_CONSTANTS } from './lead.constants';
import { Types } from 'mongoose';

const objectIdSchema = z.string().refine((val) => Types.ObjectId.isValid(val), {
  message: 'Invalid ObjectId format',
});

// Enums
const InquiryTypeEnum = z.enum(Object.values(CRM_CONSTANTS.INQUIRY_TYPE) as [string, ...string[]]);
const LeadSourceEnum = z.enum(Object.values(CRM_CONSTANTS.LEAD_SOURCE) as [string, ...string[]]);
const LeadStatusEnum = z.enum(Object.values(CRM_CONSTANTS.LEAD_STATUS) as [string, ...string[]]);
const LeadPriorityEnum = z.enum(Object.values(CRM_CONSTANTS.LEAD_PRIORITY) as [string, ...string[]]);

export const createLeadSchema = z.object({
  firstName: z.string().min(1, 'First name is required').trim(),
  lastName: z.string().trim().optional(),
  email: z.string().email('Invalid email address').trim().optional().or(z.literal('')),
  phone: z.string().min(5, 'Phone number is required').trim(),
  alternatePhone: z.string().trim().optional(),
  
  inquiryType: InquiryTypeEnum,
  preferredLocation: z.string().trim().optional(),
  preferredDate: z.string().datetime().optional().or(z.date().optional()),
  preferredTime: z.string().trim().optional(),
  estimatedBudget: z.number().min(0).optional(),
  numberOfPeople: z.number().min(1).optional(),
  message: z.string().trim().optional(),
  
  source: LeadSourceEnum,
  priority: LeadPriorityEnum.optional(),
  assignedTo: objectIdSchema.optional(),
  tags: z.array(z.string()).optional(),
});

export const updateLeadSchema = createLeadSchema.partial();

export const updateStatusSchema = z.object({
  status: LeadStatusEnum,
});

export const updateFollowUpSchema = z.object({
  followUpDate: z.string().datetime().refine((val) => new Date(val) > new Date(), {
    message: 'Follow-up date must be in the future',
  }),
});

export const assignLeadSchema = z.object({
  assignedTo: objectIdSchema.nullable(), // Can be null to unassign
});

export const addNoteSchema = z.object({
  note: z.string().min(1, 'Note content is required'),
  private: z.boolean().optional(),
});

export const convertLeadSchema = z.object({
  bookingId: objectIdSchema.optional(),
  packageId: objectIdSchema.optional(),
  paymentId: objectIdSchema.optional(),
});

export const querySchema = z.object({
  page: z.string().regex(/^\d+$/).transform(Number).optional(),
  limit: z.string().regex(/^\d+$/).transform(Number).optional(),
  sort: z.string().optional(),
  order: z.enum(['asc', 'desc']).optional(),
  
  keyword: z.string().optional(),
  status: LeadStatusEnum.optional(),
  priority: LeadPriorityEnum.optional(),
  source: LeadSourceEnum.optional(),
  assignedTo: objectIdSchema.optional(),
  
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
});
