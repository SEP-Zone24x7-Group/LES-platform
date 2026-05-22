export type UserRole =
  | "SUPER_ADMIN"
  | "BILLING_ADMIN"
  | "PRODUCT_ADMIN"
  | "SUPPORT";

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  role: UserRole;
  mfaEnabled: boolean;
}
