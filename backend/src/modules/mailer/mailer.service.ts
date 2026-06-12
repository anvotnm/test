import { Inject, Injectable } from '@nestjs/common';

import type { IEmailProvider } from './interfaces/email-provider.interface.ts';
import { EMAIL_PROVIDER } from './interfaces/email-provider.interface.ts';
import type { AdminUserInvitationMailDescription } from './mail-descriptions.interface.ts';

@Injectable()
export class MailerService {
  constructor(
    @Inject(EMAIL_PROVIDER)
    private readonly emailProvider: IEmailProvider,
  ) { }

  async sendUserInvitationEmail(
    to: string | string[],
    mailDesc: AdminUserInvitationMailDescription,
  ): Promise<void> {
    return this.emailProvider.sendEmailWithTemplate(to, mailDesc);
  }
}
