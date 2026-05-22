export type SubscriptionStatus = 
  | 'PENDING_PAYMENT' 
  | 'TRIAL' 
  | 'ACTIVE' 
  | 'GRACE' 
  | 'EXPIRED' 
  | 'SUSPENDED' 
  | 'CANCELLED';

export interface Subscription {
  id: string;
  customerId: string;
  planId: string;
  startsAt: string;
  expiresAt: string;
  graceUntil: string | null; // stored-derived, nullable 
  status: SubscriptionStatus;
  seatCount: number;
}

export interface SubscriptionAddOn {
  subscriptionId: string;
  addonId: string;
  purchasedAt: string;
  expiresAt: string;
}

export interface Seat {
  id: string;
  subscriptionId: string;
  userId: string;
  assignedAt: string;
}

export interface LicenseKey {
  id: string;
  seatId: string;
  issuedAt: string;
  revokedAt: string | null;
}

export interface EntitlementCache {
  id: string;
  seatId: string;
  featureSnapshot: Record<string, string | number | boolean>; // Parsed JSON 
  validUntil: string;
  signature: string;
}
