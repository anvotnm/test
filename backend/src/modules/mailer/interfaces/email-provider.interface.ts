import type { AdminUserInvitationMailDescription } from '../mail-descriptions.interface';

export const EMAIL_PROVIDER = 'IEmailProvider';

export interface IEmailProvider {
  /**
   * Send a user invitation email
   * @param to The recipient's email address(es)
   * @param mailDesc Description of the mail to send including template and variables
   */
  sendEmailWithTemplate(
    to: string | string[],
    mailDesc: AdminUserInvitationMailDescription,
  ): Promise<void>;
}
