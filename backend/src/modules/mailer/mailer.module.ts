import { Global, Module } from '@nestjs/common';

import { ApiConfigService } from '../../shared/services/api-config.service.ts';
import { AzureCommunicationEmailClientProvider } from './azure-email.provider.ts';
import { EMAIL_PROVIDER } from './interfaces/email-provider.interface.ts';
import { MailerService } from './mailer.service.ts';
import { AzureEmailProvider } from './providers/azure-email.provider.ts';
import { SmtpEmailProvider } from './providers/smtp-email.provider.ts';

@Global()
@Module({
  imports: [],
  providers: [
    AzureCommunicationEmailClientProvider,
    MailerService,
    AzureEmailProvider,
    SmtpEmailProvider,
    {
      provide: EMAIL_PROVIDER,
      useFactory: (
        configService: ApiConfigService,
        azureProvider: AzureEmailProvider,
        smtpProvider: SmtpEmailProvider,
      ) => {
        console.log('emailProvider:', configService.emailProvider);
        return configService.emailProvider?.provider === 'smtp' ? smtpProvider : azureProvider;
      },
      inject: [ApiConfigService, AzureEmailProvider, SmtpEmailProvider],
    },
  ],
  exports: [EMAIL_PROVIDER, MailerService],
})
export class MailerModule { }
