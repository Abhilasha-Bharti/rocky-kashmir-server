import { z } from 'zod';
import { DASHBOARD_CONSTANTS } from './dashboard.constants';

export const dateRangeSchema = z.object({
  filter: z.nativeEnum(DASHBOARD_CONSTANTS.DATE_FILTERS).optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  timezone: z.string().optional().default('UTC'),
}).refine((data) => {
    if (data.filter === DASHBOARD_CONSTANTS.DATE_FILTERS.CUSTOM) {
      return !!data.startDate && !!data.endDate;
    }
    return true;
  }, {
    message: "startDate and endDate are required when filter is 'custom'",
    path: ['filter']
  }).refine((data) => {
    if (data.startDate && data.endDate) {
      return new Date(data.startDate) <= new Date(data.endDate);
    }
    return true;
  }, {
    message: "startDate must be before or equal to endDate",
    path: ['startDate']
  })
// Removing the outer object to just be the inner object schema
