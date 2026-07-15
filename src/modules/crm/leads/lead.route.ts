import { Router } from 'express';
import { LeadController } from './lead.controller';
import { asyncHandler } from '../../../core/handlers/async.handler';
import { validate } from '../../../middlewares/validation.middleware';
import { authenticate } from '../../../middlewares/auth.middleware';
import { authorize } from '../../../middlewares/authorization.middleware';
import { 
  createLeadSchema, 
  updateLeadSchema, 
  updateStatusSchema, 
  assignLeadSchema, 
  addNoteSchema, 
  querySchema,
  convertLeadSchema
} from './lead.validation';

const router = Router();
const controller = new LeadController();

// Public route for website inquiry submissions
router.post(
  '/',
  validate({ body: createLeadSchema }),
  asyncHandler(controller.createLead)
);

// ALL CRM Routes are protected for internal staff
router.use(authenticate);
router.use(authorize(['ADMIN', 'CRM', 'MARKETING', 'OPERATIONS']));

// Dashboard Statistics (Must be before /:id routes)
router.get(
  '/statistics',
  asyncHandler(controller.getStatistics)
);

// Lead Management
router.get(
  '/',
  validate({ query: querySchema }),
  asyncHandler(controller.getLeads)
);

router.get(
  '/:id',
  asyncHandler(controller.getLeadById)
);

router.patch(
  '/:id',
  validate({ body: updateLeadSchema }),
  asyncHandler(controller.updateLead)
);

router.delete(
  '/:id',
  asyncHandler(controller.deleteLead)
);

// Specialized Operations
router.patch(
  '/:id/status',
  validate({ body: updateStatusSchema }),
  asyncHandler(controller.updateStatus)
);

router.patch(
  '/:id/assign',
  validate({ body: assignLeadSchema }),
  asyncHandler(controller.assignLead)
);

router.post(
  '/:id/notes',
  validate({ body: addNoteSchema }),
  asyncHandler(controller.addNote)
);

router.post(
  '/:id/convert',
  validate({ body: convertLeadSchema }),
  asyncHandler(controller.convertLead)
);

export const leadRoutes = router;
