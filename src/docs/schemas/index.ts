import { errorSchemas } from './error.schemas';
import { authSchemas } from './auth.schemas';
import { categorySchemas } from './category.schemas';
import { collectionSchemas } from './collection.schemas';
import { mediaSchemas } from './media.schemas';
import { photoSchemas } from './photo.schemas';
import { albumSchemas } from './album.schemas';
import { bookingSchemas } from './booking.schemas';
import { packageSchemas } from './package.schemas';
import { paymentSchemas } from './payment.schemas';
import { leadSchemas } from './lead.schemas';
import { reviewSchemas } from './review.schemas';
import { blogSchemas } from './blog.schemas';
import { NotificationSchemas } from './notification.schemas';
import { DashboardSchemas } from './dashboard.schemas';

export const schemas = {
  ...errorSchemas,
  ...authSchemas,
  ...categorySchemas,
  ...collectionSchemas,
  ...mediaSchemas,
  ...photoSchemas,
  ...albumSchemas,
  ...bookingSchemas,
  ...packageSchemas,
  ...paymentSchemas,
  ...leadSchemas,
  ...reviewSchemas,
  ...blogSchemas,
  ...NotificationSchemas,
  ...DashboardSchemas,
};
