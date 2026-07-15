 
import { CRM_CONSTANTS } from '../../modules/crm/leads/lead.constants';

export const leadSchemas: Record<string, unknown> = {
  LeadNote: {
    type: 'object',
    properties: {
      note: { type: 'string' },
      createdBy: { type: 'string' },
      createdAt: { type: 'string', format: 'date-time' },
      private: { type: 'boolean' }
    }
  },
  LeadTimeline: {
    type: 'object',
    properties: {
      action: { type: 'string', enum: Object.values(CRM_CONSTANTS.TIMELINE_ACTION) },
      description: { type: 'string' },
      performedBy: { type: 'string' },
      createdAt: { type: 'string', format: 'date-time' },
      metadata: { type: 'object' }
    }
  },
  Lead: {
    type: 'object',
    properties: {
      _id: { type: 'string', example: '60d0fe4f5311236168a109cb' },
      leadNumber: { type: 'string', example: 'RK-LEAD-000001' },
      firstName: { type: 'string', example: 'John' },
      lastName: { type: 'string', example: 'Doe' },
      fullName: { type: 'string', example: 'John Doe' },
      email: { type: 'string', example: 'john@example.com' },
      phone: { type: 'string', example: '+919876543210' },
      alternatePhone: { type: 'string' },
      inquiryType: { type: 'string', enum: Object.values(CRM_CONSTANTS.INQUIRY_TYPE), example: 'WEDDING' },
      preferredLocation: { type: 'string', example: 'Srinagar' },
      preferredDate: { type: 'string', format: 'date-time' },
      preferredTime: { type: 'string' },
      estimatedBudget: { type: 'number', example: 50000 },
      quotationAmount: { type: 'number' },
      expectedBudget: { type: 'number' },
      numberOfPeople: { type: 'number', example: 2 },
      message: { type: 'string', example: 'Looking for a pre-wedding shoot.' },
      source: { type: 'string', enum: Object.values(CRM_CONSTANTS.LEAD_SOURCE), example: 'WEBSITE' },
      status: { type: 'string', enum: Object.values(CRM_CONSTANTS.LEAD_STATUS), example: 'NEW' },
      priority: { type: 'string', enum: Object.values(CRM_CONSTANTS.LEAD_PRIORITY), example: 'HIGH' },
      assignedTo: { type: 'string' },
      followUpDate: { type: 'string', format: 'date-time' },
      lastContactedAt: { type: 'string', format: 'date-time' },
      notes: { type: 'array', items: { $ref: '#/components/schemas/LeadNote' } },
      timeline: { type: 'array', items: { $ref: '#/components/schemas/LeadTimeline' } },
      tags: { type: 'array', items: { type: 'string' } },
      isConverted: { type: 'boolean', example: false },
      convertedBooking: { type: 'string' },
      convertedAt: { type: 'string', format: 'date-time' },
      createdAt: { type: 'string', format: 'date-time' },
      updatedAt: { type: 'string', format: 'date-time' },
    }
  },
  CreateLeadRequest: {
    type: 'object',
    properties: {
      firstName: { type: 'string', example: 'John' },
      lastName: { type: 'string', example: 'Doe' },
      email: { type: 'string', example: 'john@example.com' },
      phone: { type: 'string', example: '+919876543210' },
      inquiryType: { type: 'string', enum: Object.values(CRM_CONSTANTS.INQUIRY_TYPE), example: 'WEDDING' },
      source: { type: 'string', enum: Object.values(CRM_CONSTANTS.LEAD_SOURCE), example: 'WEBSITE' },
      message: { type: 'string' },
    },
    required: ['firstName', 'phone', 'inquiryType', 'source']
  },
  UpdateLeadRequest: {
    type: 'object',
    properties: {
      firstName: { type: 'string' },
      lastName: { type: 'string' },
      email: { type: 'string' },
      phone: { type: 'string' },
      priority: { type: 'string', enum: Object.values(CRM_CONSTANTS.LEAD_PRIORITY) },
    }
  },
  LeadListResponse: {
    type: 'object',
    properties: {
      success: { type: 'boolean', example: true },
      data: {
        type: 'object',
        properties: {
          leads: { type: 'array', items: { $ref: '#/components/schemas/Lead' } },
          total: { type: 'number' },
          page: { type: 'number' },
          limit: { type: 'number' },
          totalPages: { type: 'number' }
        }
      }
    }
  },
  LeadStatisticsResponse: {
    type: 'object',
    properties: {
      success: { type: 'boolean', example: true },
      data: {
        type: 'object',
        properties: {
          totalLeads: { type: 'array', items: { type: 'object' } },
          todayLeads: { type: 'array', items: { type: 'object' } },
          weeklyLeads: { type: 'array', items: { type: 'object' } },
          monthlyLeads: { type: 'array', items: { type: 'object' } },
          convertedLeads: { type: 'array', items: { type: 'object' } },
          lostLeads: { type: 'array', items: { type: 'object' } },
          overdueFollowUps: { type: 'array', items: { type: 'object' } },
          byStatus: { type: 'array', items: { type: 'object' } },
          bySource: { type: 'array', items: { type: 'object' } },
          byInquiryType: { type: 'array', items: { type: 'object' } },
          byPriority: { type: 'array', items: { type: 'object' } },
        }
      }
    }
  }
};
