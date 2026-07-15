import { Types, PipelineStage } from 'mongoose';
import { ILeadDocument, ILead } from './lead.types';
import { LeadModel, CounterModel } from './lead.model';
import { ConflictError, NotFoundError } from '../../../core/errors/custom.error';
import { CRM_CONSTANTS } from './lead.constants';

export class LeadRepository {
  /**
   * Concurrency-safe Sequence Generator for Lead Numbers
   */
  async getNextLeadNumber(): Promise<string> {
    const sequenceDocument = await CounterModel.findByIdAndUpdate(
      'leadId',
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );
    // RK-LEAD-000001 format
    const sequenceString = sequenceDocument.seq.toString().padStart(6, '0');
    return `RK-LEAD-${sequenceString}`;
  }

  async create(leadData: Partial<ILead>): Promise<ILeadDocument> {
    try {
      const lead = new LeadModel(leadData);
      return await lead.save();
    } catch (error: unknown) {
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictError('A Lead with the same unique identifier (Email/Phone) already exists.');
      }
      throw error;
    }
  }

  async findDuplicateActiveLead(email?: string, phone?: string): Promise<ILeadDocument | null> {
    const filter: Record<string, unknown> = {
      isDeleted: false,
      status: { $nin: [CRM_CONSTANTS.LEAD_STATUS.CLOSED, CRM_CONSTANTS.LEAD_STATUS.COMPLETED] }
    };
    
    const conditions = [];
    if (email) conditions.push({ email: email.toLowerCase() });
    if (phone) conditions.push({ phone });

    if (conditions.length === 0) return null;
    
    filter.$or = conditions;
    
    return await LeadModel.findOne(filter);
  }

  async findById(id: string, includeDeleted = false): Promise<ILeadDocument | null> {
    const filter: Record<string, unknown> = { _id: new Types.ObjectId(id) };
    if (!includeDeleted) {
      filter.isDeleted = false;
    }
    return await LeadModel.findOne(filter)
      .populate('assignedTo', 'firstName lastName email')
      .populate('timeline.performedBy', 'firstName lastName email')
      .populate('notes.createdBy', 'firstName lastName email');
  }

  async findByLeadNumber(leadNumber: string, includeDeleted = false): Promise<ILeadDocument | null> {
    const filter: Record<string, unknown> = { leadNumber };
    if (!includeDeleted) {
      filter.isDeleted = false;
    }
    return await LeadModel.findOne(filter)
      .populate('assignedTo', 'firstName lastName email')
      .populate('timeline.performedBy', 'firstName lastName email');
  }

  async update(id: string, updateData: Partial<ILeadDocument>): Promise<ILeadDocument | null> {
    try {
      return await LeadModel.findOneAndUpdate(
        { _id: new Types.ObjectId(id), isDeleted: false },
        { $set: updateData },
        { new: true, runValidators: true }
      ).populate('assignedTo', 'firstName lastName email');
    } catch (error: unknown) {
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictError('A Lead with the same unique identifier already exists.');
      }
      throw error;
    }
  }

  async addNote(id: string, note: Record<string, unknown>): Promise<ILeadDocument | null> {
    return await LeadModel.findOneAndUpdate(
      { _id: new Types.ObjectId(id), isDeleted: false },
      { $push: { notes: note } },
      { new: true }
    );
  }

  async addTimelineEntry(id: string, entry: Record<string, unknown>): Promise<ILeadDocument | null> {
    return await LeadModel.findOneAndUpdate(
      { _id: new Types.ObjectId(id), isDeleted: false },
      { $push: { timeline: entry } },
      { new: true }
    );
  }

  async softDelete(id: string, userId: string): Promise<ILeadDocument | null> {
    return await LeadModel.findOneAndUpdate(
      { _id: new Types.ObjectId(id), isDeleted: false },
      { 
        $set: { 
          isDeleted: true, 
          deletedAt: new Date(), 
          deletedBy: new Types.ObjectId(userId) 
        } 
      },
      { new: true }
    );
  }

  async search(params: {
    keyword?: string;
    status?: string;
    priority?: string;
    assignedTo?: string;
    source?: string;
    startDate?: string;
    endDate?: string;
    page?: number;
    limit?: number;
    sort?: string;
    order?: 'asc' | 'desc';
  }) {
    const { 
      keyword, status, priority, assignedTo, source, startDate, endDate, 
      page = 1, limit = 10, sort = 'createdAt', order = 'desc' 
    } = params;

    const filter: Record<string, unknown> = { isDeleted: false };

    if (keyword) {
      filter.$or = [
        { leadNumber: { $regex: keyword, $options: 'i' } },
        { customerName: { $regex: keyword, $options: 'i' } },
        { fullName: { $regex: keyword, $options: 'i' } },
        { email: { $regex: keyword, $options: 'i' } },
        { phone: { $regex: keyword, $options: 'i' } },
        { location: { $regex: keyword, $options: 'i' } },
      ];
    }

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (source) filter.source = source;
    if (assignedTo) filter.assignedTo = new Types.ObjectId(assignedTo);

    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) (filter.createdAt as Record<string, unknown>).$gte = new Date(startDate);
      if (endDate) (filter.createdAt as Record<string, unknown>).$lte = new Date(endDate);
    }

    const sortObject: Record<string, 1 | -1> = {};
    sortObject[sort] = order === 'asc' ? 1 : -1;

    const skip = (page - 1) * limit;

    const [leads, total] = await Promise.all([
      LeadModel.find(filter)
        .sort(sortObject)
        .skip(skip)
        .limit(limit)
        .populate('assignedTo', 'firstName lastName email'),
      LeadModel.countDocuments(filter)
    ]);

    return {
      leads,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }

  async getDashboardStatistics() {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay());
    weekStart.setHours(0, 0, 0, 0);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const matchStage: PipelineStage.Match = {
      $match: { isDeleted: false }
    };

    const facetStage: PipelineStage.Facet = {
      $facet: {
        totalLeads: [{ $count: "count" }],
        todayLeads: [
          { $match: { createdAt: { $gte: today } } },
          { $count: "count" }
        ],
        weeklyLeads: [
          { $match: { createdAt: { $gte: weekStart } } },
          { $count: "count" }
        ],
        monthlyLeads: [
          { $match: { createdAt: { $gte: monthStart } } },
          { $count: "count" }
        ],
        convertedLeads: [
          { $match: { isConverted: true } },
          { $count: "count" }
        ],
        lostLeads: [
          { $match: { status: CRM_CONSTANTS.LEAD_STATUS.LOST } },
          { $count: "count" }
        ],
        overdueFollowUps: [
          { $match: { 
            followUpDate: { $lt: now },
            status: { $in: [CRM_CONSTANTS.LEAD_STATUS.CONTACTED, CRM_CONSTANTS.LEAD_STATUS.FOLLOW_UP, CRM_CONSTANTS.LEAD_STATUS.QUOTATION_SENT] }
          } },
          { $count: "count" }
        ],
        byStatus: [
          { $group: { _id: "$status", count: { $sum: 1 } } }
        ],
        bySource: [
          { $group: { _id: "$source", count: { $sum: 1 } } }
        ],
        byInquiryType: [
          { $group: { _id: "$inquiryType", count: { $sum: 1 } } }
        ],
        byPriority: [
          { $group: { _id: "$priority", count: { $sum: 1 } } }
        ]
      }
    };

    const results = await LeadModel.aggregate([matchStage, facetStage]);
    return results[0];
  }
}
