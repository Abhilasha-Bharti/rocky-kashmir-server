import fs from 'fs';
import path from 'path';
import handlebars from 'handlebars';
import logger from '../../config/logger.config';
import { InternalServerError } from '../../core/errors/custom.error';

export class TemplateProvider {
  private templatesCache: Map<string, handlebars.TemplateDelegate> = new Map();
  private templatesDir: string;

  constructor() {
    this.templatesDir = path.resolve(__dirname, '../../modules/notifications/templates');
  }

  async renderTemplate(templateName: string, data: Record<string, unknown>): Promise<string> {
    try {
      let compiledTemplate = this.templatesCache.get(templateName);

      if (!compiledTemplate) {
        const templatePath = path.join(this.templatesDir, `${templateName}.hbs`);
        
        if (!fs.existsSync(templatePath)) {
          throw new InternalServerError(`Template ${templateName} not found at ${templatePath}`);
        }

        const templateSource = await fs.promises.readFile(templatePath, 'utf-8');
        compiledTemplate = handlebars.compile(templateSource);
        this.templatesCache.set(templateName, compiledTemplate);
      }

      return compiledTemplate(data);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      logger.error({ err: error, templateName }, 'Template rendering failed');
      throw new InternalServerError(`Failed to render template ${templateName}: ${error.message}`);
    }
  }
}
