import { schemas } from '../schemas';
import { responses } from '../responses';
import { securitySchemes } from '../security';
import { OpenAPIV3_1 } from 'openapi-types';

export const components: OpenAPIV3_1.ComponentsObject = {
  schemas: schemas as unknown as Record<string, OpenAPIV3_1.SchemaObject>,
  responses,
  securitySchemes,
};
