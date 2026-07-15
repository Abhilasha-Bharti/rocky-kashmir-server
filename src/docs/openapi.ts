import { OpenAPIV3_1 } from 'openapi-types';
import { tags } from './tags';
import { components } from './components';
import { paths } from './paths';
import { env } from '../config/env.config';
import { reviewSchemas } from './schemas/review.schemas';
import { reviewPaths } from './paths/review.paths';

export const openApiSpec: OpenAPIV3_1.Document = {
  openapi: '3.1.0',
  info: {
    title: 'Rocky Kashmir API',
    description: 'Luxury Photography Platform Backend API',
    version: 'v1',
    contact: {
      name: 'API Support',
      email: 'support@rockykashmir.com',
    },
    license: {
      name: 'Proprietary',
    },
  },
  servers: [
    {
      url: `http://localhost:${env.PORT || 8000}`,
      description: 'Development Server',
    },
    {
      url: 'https://api.rockykashmir.com',
      description: 'Production Server',
    },
  ],
  tags,
  paths: {
    ...paths,
    ...reviewPaths,
  } as unknown as OpenAPIV3_1.PathsObject,
  components: {
    ...components,
    schemas: {
      ...components.schemas,
      ...reviewSchemas,
    },
  },
};
