import { OpenAPIV3_1 } from 'openapi-types';

export const tags: OpenAPIV3_1.TagObject[] = [
  {
    name: 'Authentication',
    description: 'Endpoints for managing user authentication and authorization',
  },
  {
    name: 'Media',
    description: 'Media upload and optimization endpoints',
  },
  {
    name: 'CRM',
    description: 'Manage CRM leads and inquiries',
  },
  {
    name: 'Albums',
    description: 'Album and private gallery endpoints',
  },
  {
    name: 'Packages',
    description: 'Travel packages catalog management',
  },
  {
    name: 'Payments',
    description: 'Payment gateway integration and webhook processing',
  },
  {
    name: 'Users',
    description: 'Endpoints for managing user accounts and profiles',
  },
  {
    name: 'Gallery Categories',
    description: 'Endpoints for managing gallery categories (admin/photographer) and retrieving them (public)',
  },
  {
    name: 'Gallery Collections',
    description: 'Endpoints for managing gallery collections/albums',
  },
  {
    name: 'Gallery Albums',
    description: 'Endpoints for managing primary gallery containers and their access controls',
  },
  {
    name: 'Gallery Photos',
    description: 'Endpoints for managing individual photos within collections',
  },
  {
    name: 'Bookings',
    description: 'Endpoints for managing trip and package bookings',
  },
  {
    name: 'Media Infrastructure',
    description: 'Endpoints for managing global media uploads and processing',
  },
];
