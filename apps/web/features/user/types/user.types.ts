export type User = {
  id: string;
  email: string;
  fullName: string | null;
  activeOrgId: string | null;
  activeOrgName: string | null;
  isSuperUser: boolean;
};
