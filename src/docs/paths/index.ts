import { authPaths } from './auth.paths';
import { categoryPaths } from './category.paths';
import { collectionPaths } from './collection.paths';
import { mediaPaths } from './media.paths';
import { photoPaths } from './photo.paths';
import { albumPaths } from './album.paths';
import { bookingPaths } from './booking.paths';
import { packagePaths } from './package.paths';
import { paymentPaths } from './payment.paths';
import { leadPaths } from './lead.paths';
import { reviewPaths } from './review.paths';
import { blogPaths } from './blog.paths';
import { NotificationPaths } from './notification.paths';
import { DashboardPaths } from './dashboard.paths';
import { OpenAPIV3_1 } from 'openapi-types';

export const paths = {
  ...authPaths,
  ...categoryPaths,
  ...collectionPaths,
  ...mediaPaths,
  ...photoPaths,
  ...albumPaths,
  ...bookingPaths,
  ...packagePaths,
  ...paymentPaths,
  ...leadPaths,
  ...reviewPaths,
  ...blogPaths,
  ...NotificationPaths,
  ...DashboardPaths,
} as unknown as OpenAPIV3_1.PathsObject;
