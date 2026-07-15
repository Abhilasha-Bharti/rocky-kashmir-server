import { LeadRepository } from './lead.repository';
import { ILead, ILeadDocument, LeadStatus } from './lead.types';
import { CRM_CONSTANTS, CRM_STATE_MACHINE } from './lead.constants';
import { ConflictError, NotFoundError, ValidationError } from '../../../core/errors/custom.error';

export class LeadService {
  private repository: LeadRepository;

  constructor() {
    this.repository = new LeadRepository();
  }

  async createLead(
    leadData: Partial<ILead>, 
    userId?: string, 
    metadata?: Record<string, unknown>
  ): Promise<ILeadDocument> {
    // Duplicate Detection
    const duplicate = await this.repository.findDuplicateActiveLead(leadData.email, leadData.phone);
    if (duplicate) {
      throw new ConflictError('An active lead with the same email or phone already exists.');
    }

    // Auto-generate Lead Number
    const leadNumber = await this.repository.getNextLeadNumber();

    const fullName = leadData.lastName 
      ? `${leadData.firstName} ${leadData.lastName}` 
      : leadData.firstName as string;

    const newLeadData: Partial<ILead> = {
      ...leadData,
      leadNumber,
      fullName,
      status: CRM_CONSTANTS.LEAD_STATUS.NEW,
      isConverted: false,
      timeline: [],
    };

    if (userId) {
      newLeadData.createdBy = userId;
    }

    const lead = await this.repository.create(newLeadData);

    // Add Timeline Event
    await this.repository.addTimelineEntry(lead._id.toString(), {
      action: CRM_CONSTANTS.TIMELINE_ACTION.CREATED,
      description: 'Lead was created',
      performedBy: userId || lead._id.toString(), // If public, self-performed or system
      createdAt: new Date(),
      metadata,
    });

    return await this.repository.findById(lead._id.toString()) as ILeadDocument;
  }

  async getLeads(query: Record<string, unknown>) {
    return await this.repository.search(query);
  }

  async getLeadById(id: string): Promise<ILeadDocument> {
    const lead = await this.repository.findById(id);
    if (!lead) throw new NotFoundError('Lead not found');
    return lead;
  }

  async updateLead(id: string, updateData: Partial<ILead>, userId: string): Promise<ILeadDocument> {
    const lead = await this.getLeadById(id);

    // Prevent editing deleted leads
    if (lead.isDeleted) throw new ValidationError('Cannot edit a deleted lead');

    // Duplicate check on phone/email change
    if (
      (updateData.email && updateData.email !== lead.email) || 
      (updateData.phone && updateData.phone !== lead.phone)
    ) {
      const duplicate = await this.repository.findDuplicateActiveLead(
        updateData.email || lead.email, 
        updateData.phone || lead.phone
      );
      if (duplicate && duplicate._id.toString() !== id) {
        throw new ConflictError('An active lead with the same email or phone already exists.');
      }
    }

    if (updateData.firstName || updateData.lastName) {
      const fName = updateData.firstName || lead.firstName;
      const lName = updateData.lastName !== undefined ? updateData.lastName : lead.lastName;
      updateData.fullName = lName ? `${fName} ${lName}` : fName;
    }

    updateData.updatedBy = userId;
    
    const updatedLead = await this.repository.update(id, updateData);

    await this.repository.addTimelineEntry(id, {
      action: CRM_CONSTANTS.TIMELINE_ACTION.UPDATED,
      description: 'Lead details were updated',
      performedBy: userId,
      createdAt: new Date(),
    });

    return (await this.repository.findById(id)) as ILeadDocument;
  }

  async updateStatus(id: string, newStatus: string, userId: string): Promise<ILeadDocument> {
    const lead = await this.getLeadById(id);
    const currentStatus = lead.status;

    // Same status check
    if (currentStatus === newStatus) return lead;

    // State Machine Validation
    const allowedTransitions = (CRM_STATE_MACHINE.VALID_TRANSITIONS[currentStatus as keyof typeof CRM_STATE_MACHINE.VALID_TRANSITIONS] || []) as string[];
    
    if (!allowedTransitions.includes(newStatus)) {
      throw new ValidationError(`Invalid status transition from ${currentStatus} to ${newStatus}`);
    }

    const updateData: Partial<ILeadDocument> = { 
      status: newStatus as LeadStatus, 
      updatedBy: userId 
    };

    if (newStatus === CRM_CONSTANTS.LEAD_STATUS.CONTACTED || newStatus === CRM_CONSTANTS.LEAD_STATUS.FOLLOW_UP) {
      updateData.lastContactedAt = new Date();
    }

    // Auto-Conversion Trigger
    if (newStatus === CRM_CONSTANTS.LEAD_STATUS.BOOKED && !lead.isConverted) {
      updateData.isConverted = true;
      updateData.convertedAt = new Date();
    }

    const updatedLead = await this.repository.update(id, updateData);

    await this.repository.addTimelineEntry(id, {
      action: CRM_CONSTANTS.TIMELINE_ACTION.STATUS_CHANGED,
      description: `Status changed from ${currentStatus} to ${newStatus}`,
      performedBy: userId,
      createdAt: new Date(),
      metadata: { from: currentStatus, to: newStatus }
    });

    if (updateData.isConverted) {
      await this.repository.addTimelineEntry(id, {
        action: CRM_CONSTANTS.TIMELINE_ACTION.CONVERTED,
        description: 'Lead was converted to Booking',
        performedBy: userId,
        createdAt: new Date(),
      });
    }

    return (await this.repository.findById(id)) as ILeadDocument;
  }

  async assignLead(id: string, assignedTo: string | null, userId: string): Promise<ILeadDocument> {
    await this.getLeadById(id);
    
    const updatedLead = await this.repository.update(id, { 
      assignedTo: assignedTo as string | undefined,
      updatedBy: userId 
    });

    await this.repository.addTimelineEntry(id, {
      action: CRM_CONSTANTS.TIMELINE_ACTION.ASSIGNED,
      description: assignedTo ? 'Lead was assigned' : 'Lead was unassigned',
      performedBy: userId,
      createdAt: new Date(),
      metadata: { assignedTo }
    });

    return (await this.repository.findById(id)) as ILeadDocument;
  }

  async addNote(id: string, note: string, privateNote: boolean, userId: string): Promise<ILeadDocument> {
    await this.getLeadById(id); // verify exists

    const updatedLead = await this.repository.addNote(id, {
      note,
      private: privateNote,
      createdBy: userId,
      createdAt: new Date()
    });

    await this.repository.addTimelineEntry(id, {
      action: CRM_CONSTANTS.TIMELINE_ACTION.NOTE_ADDED,
      description: 'A note was added',
      performedBy: userId,
      createdAt: new Date(),
      metadata: { private: privateNote }
    });

    return (await this.repository.findById(id)) as ILeadDocument;
  }

  async convertLead(id: string, conversionData: Record<string, unknown>, userId: string): Promise<ILeadDocument> {
    const lead = await this.getLeadById(id);

    if (lead.isConverted) {
      throw new ValidationError('Lead is already converted');
    }

    const updateData: Partial<ILead> = {
      isConverted: true,
      convertedAt: new Date(),
      updatedBy: userId,
    };

    if (conversionData.bookingId) updateData.convertedBooking = conversionData.bookingId as string;
    
    const updatedLead = await this.repository.update(id, updateData);

    await this.repository.addTimelineEntry(id, {
      action: CRM_CONSTANTS.TIMELINE_ACTION.CONVERTED,
      description: 'Lead was explicitly converted',
      performedBy: userId,
      createdAt: new Date(),
      metadata: conversionData
    });

    return (await this.repository.findById(id)) as ILeadDocument;
  }

  async deleteLead(id: string, userId: string): Promise<void> {
    await this.getLeadById(id);
    await this.repository.softDelete(id, userId);
  }

  async getStatistics() {
    return await this.repository.getDashboardStatistics();
  }
}
