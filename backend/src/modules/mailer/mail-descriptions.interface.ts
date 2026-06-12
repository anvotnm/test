export type AdminUserInvitationMailDescription = {
  template: 'user-invitation';
  variables: {
    systemName: string;
    systemEnv: string;
    magicLink: string;
    fullName: string;
    userRole: string;
    inviteeEmail: string;
  };
};
