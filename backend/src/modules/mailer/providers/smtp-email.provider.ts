import * as fs from 'node:fs';
// eslint-disable-next-line unicorn/import-style
import * as path from 'node:path';

import { Injectable, Logger } from '@nestjs/common';
import Handlebars from 'handlebars';
import * as nodemailer from 'nodemailer';

import { ApiConfigService } from '../../../shared/services/api-config.service.ts';
import type { IEmailProvider } from '../interfaces/email-provider.interface.ts';
import type { AdminUserInvitationMailDescription } from '../mail-descriptions.interface.ts';

@Injectable()
export class SmtpEmailProvider implements IEmailProvider {
  private readonly logger = new Logger(SmtpEmailProvider.name);

  private transporter: nodemailer.Transporter;

  constructor(private readonly configService: ApiConfigService) {
    const smtpConfig = this.configService.smtpConfig;
    this.transporter = nodemailer.createTransport({
      host: smtpConfig.host,
      port: smtpConfig.port,
      auth: {
        user: smtpConfig.user,
        pass: smtpConfig.password,
      },
    });
  }

  private templateCache = new Map<string, HandlebarsTemplateDelegate>();

  private getTemplate(templateName: string): HandlebarsTemplateDelegate {
    if (this.templateCache.has(templateName)) {
      return this.templateCache.get(templateName)!;
    }

    const filePath = path.join(
      process.cwd(),
      'src/modules/mailer/templates',
      `${templateName}.hbs`,
    );
    const source = fs.readFileSync(filePath, 'utf8');
    const template = Handlebars.compile(source);
    this.templateCache.set(templateName, template);

    return template;
  }

  private resolveSubjectForMailDesc(
    mailDesc: AdminUserInvitationMailDescription,
  ): string {
    // eslint-disable-next-line sonarjs/no-small-switch
    switch (mailDesc.template) {
      // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
      case 'user-invitation': {
        return 'User invitation';
      }
    }
  }

  async sendEmailWithTemplate(
    to: string | string[],
    mailDesc: AdminUserInvitationMailDescription,
  ): Promise<void> {
    try {
      const templateFn = this.getTemplate(mailDesc.template);
      const htmlContent = templateFn(mailDesc.variables);
      const smtpConfig = this.configService.smtpConfig;

      const mailOptions: nodemailer.SendMailOptions = {
        from: smtpConfig.from,
        to: Array.isArray(to) ? to.join(', ') : to,
        subject: this.resolveSubjectForMailDesc(mailDesc),
        html: htmlContent,
      };

      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      const info = await this.transporter.sendMail(mailOptions);
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      this.logger.log(`Email sent successfully via SMTP: ${info.messageId}`);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      this.logger.error(
        'Failed to send email via SMTP:',
        error instanceof Error ? error.stack : error,
      );
    }
  }
}
