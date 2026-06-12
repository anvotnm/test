// src/mailer/azure-email.provider.ts
import { Provider } from '@nestjs/common';
import { EmailClient } from '@azure/communication-email';
import { ApiConfigService } from '../../shared/services/api-config.service';

export const AZURE_EMAIL_CLIENT = 'AZURE_EMAIL_CLIENT';

export const AzureCommunicationEmailClientProvider: Provider = {
  provide: AZURE_EMAIL_CLIENT,
  useFactory: (configService: ApiConfigService) => {
    const connectionString = configService.azureEmailConfig.connectionString;
    if (!connectionString) {
      return null;
    }
    try {
      return new EmailClient(connectionString);
    } catch {
      return null;
    }
  },
  inject: [ApiConfigService],
};
