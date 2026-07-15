import { Request, Response } from 'express';
import { LeadService } from './lead.service';
import { successResponse } from '../../../core/response/response.handler';

export class LeadController {
  private service: LeadService;

  constructor() {
    this.service = new LeadService();
  }

  createLead = async (req: Request, res: Response): Promise<void> => {
    // userId is optional for public endpoint
    const userId = req.user?.id;
    const metadata = {
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      utmSource: req.query.utm_source as string,
      utmMedium: req.query.utm_medium as string,
      utmCampaign: req.query.utm_campaign as string,
    };
    
    // Merge body and metadata
    const leadData = { ...req.body, ...metadata };
    
    const lead = await this.service.createLead(leadData, userId, metadata);
    successResponse({ res, data: lead, message: 'Lead created successfully', statusCode: 201 });
  };

  getLeads = async (req: Request, res: Response): Promise<void> => {
    const result = await this.service.getLeads(req.query as Record<string, unknown>);
    successResponse({ res, data: result });
  };

  getLeadById = async (req: Request, res: Response): Promise<void> => {
    const lead = await this.service.getLeadById(req.params.id as string);
    successResponse({ res, data: lead });
  };

  updateLead = async (req: Request, res: Response): Promise<void> => {
    const userId = req.user?.id as string;
    const lead = await this.service.updateLead(req.params.id as string, req.body, userId);
    successResponse({ res, data: lead, message: 'Lead updated successfully' });
  };

  deleteLead = async (req: Request, res: Response): Promise<void> => {
    const userId = req.user?.id as string;
    await this.service.deleteLead(req.params.id as string, userId);
    successResponse({ res, message: 'Lead deleted successfully' });
  };

  updateStatus = async (req: Request, res: Response): Promise<void> => {
    const userId = req.user?.id as string;
    const lead = await this.service.updateStatus(req.params.id as string, req.body.status, userId);
    successResponse({ res, data: lead, message: 'Status updated successfully' });
  };

  assignLead = async (req: Request, res: Response): Promise<void> => {
    const userId = req.user?.id as string;
    const lead = await this.service.assignLead(req.params.id as string, req.body.assignedTo, userId);
    successResponse({ res, data: lead, message: 'Lead assigned successfully' });
  };

  addNote = async (req: Request, res: Response): Promise<void> => {
    const userId = req.user?.id as string;
    const lead = await this.service.addNote(req.params.id as string, req.body.note, req.body.private || false, userId);
    successResponse({ res, data: lead, message: 'Note added successfully' });
  };

  convertLead = async (req: Request, res: Response): Promise<void> => {
    const userId = req.user?.id as string;
    const lead = await this.service.convertLead(req.params.id as string, req.body, userId);
    successResponse({ res, data: lead, message: 'Lead converted successfully' });
  };

  getStatistics = async (req: Request, res: Response): Promise<void> => {
    const stats = await this.service.getStatistics();
    successResponse({ res, data: stats });
  };
}
