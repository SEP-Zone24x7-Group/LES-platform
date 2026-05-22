export type CustomerStatus = 'PENDING_VERIFICATION' | 'ACTIVE' | 'SUSPENDED' | 'CLOSED';

export interface Customer {
  id: string;
  name: string;
  email: string;
  country: string;
  timezone: string;
  status: CustomerStatus;
}

export type CustomerUserStatus = 'INVITED' | 'ACTIVE' | 'DEACTIVATED';

export interface CustomerUser {
  id: string;
  customerId: string;
  email: string;
  name: string;
  status: CustomerUserStatus;
}
