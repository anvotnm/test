import * as fs from 'node:fs';
// eslint-disable-next-line unicorn/import-style
import * as path from 'node:path';

import {
  EmailClient,
  type EmailMessage,
  KnownEmailSendStatus,
} from '@azure/communication-email';
import { Inject, Injectable, Logger } from '@nestjs/common';
import Handlebars from 'handlebars';

import { ApiConfigService } from '../../../shared/services/api-config.service.ts';
import { AZURE_EMAIL_CLIENT } from '../azure-email.provider.ts';
import type { IEmailProvider } from '../interfaces/email-provider.interface.ts';
import type { AdminUserInvitationMailDescription } from '../mail-descriptions.interface.ts';

@Injectable()
export class AzureEmailProvider implements IEmailProvider {
  private readonly logger = new Logger(AzureEmailProvider.name);

  private readonly sender: string;

  constructor(
    private readonly configService: ApiConfigService,
    @Inject(AZURE_EMAIL_CLIENT)
    private readonly emailClient: EmailClient | null,
  ) {
    this.sender = this.configService.azureEmailConfig.senderAddress;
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
    if (!this.configService.emailProvider.enabled || !this.emailClient) {
      this.logger.log(`Email disabled or Azure Client not configured - skipping send to: ${String(to)}`);

      return;
    }

    try {
      const templateFn = this.getTemplate(mailDesc.template);
      const htmlContent = templateFn(mailDesc.variables);

      const message: EmailMessage = {
        senderAddress: this.sender,
        content: {
          subject: this.resolveSubjectForMailDesc(mailDesc),
          plainText: ``,
          html: htmlContent,
        },
        recipients: {
          to: Array.isArray(to)
            ? to.map((email) => ({ address: email }))
            : [{ address: to }],
        },
      };

      const poller = await this.emailClient.beginSend(message);

      const result = await poller.pollUntilDone();

      // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
      if (result.status === KnownEmailSendStatus.Succeeded) {
        this.logger.log(`Email sent successfully to ${String(to)}`);
      } else {
        this.logger.warn(
          // eslint-disable-next-line @typescript-eslint/no-base-to-string
          `Email send result: ${String(result.status)} ${String(result.error)}`,
        );
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      this.logger.error(
        'Failed to send email via Azure Communication Services:',
        error instanceof Error ? error.stack : error,
      );
    }
  }
}
