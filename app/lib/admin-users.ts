export const EFOVI_MASTER_USERNAME = "EFOVIEMET";

export const membershipPlanLabels: Record<string, string> = {
  efovi: "Membresía EFOVI",
  free: "Free",
  membership_courses: "Membresía Cursos",
  membership_complete: "Membresía Completa",
};

export type AdminUserRow = {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  country: string;
  province: string;
  city: string;
  role: string;
  planCode: string;
  membershipStatus: string;
  disabled: boolean;
  createdAt: string;
  lastSignInAt: string | null;
  emailConfirmed: boolean;
};
