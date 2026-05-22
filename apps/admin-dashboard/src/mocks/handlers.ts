import { http, HttpResponse } from 'msw';
import { Customer, CustomerUser, Invoice, AuditLog, Product, Subscription, Plan, User, Seat, AddOnModule, SubscriptionAddOn, LicenseKey } from 'shared-domain/admin';

const mockCustomers: Customer[] = [
  {
    "id": "11111111-1111-1111-1111-111111111111",
    "name": "Acme Ltd",
    "email": "billing@acme.com",
    "country": "United States",
    "timezone": "UTC-5",
    "status": "ACTIVE"
  },
  {
    "id": "22222222-2222-2222-2222-222222222222",
    "name": "Stark Industries",
    "email": "payments@stark.com",
    "country": "United States",
    "timezone": "UTC-5",
    "status": "PENDING_VERIFICATION"
  },
  {
    "id": "33333333-3333-3333-3333-333333333333",
    "name": "Wayne Ent",
    "email": "accounts@wayne.com",
    "country": "United States",
    "timezone": "UTC-5",
    "status": "SUSPENDED"
  },
  {
    "id": "44444444-4444-4444-4444-444444444444",
    "name": "Globex Corp",
    "email": "admin@globex.com",
    "country": "Germany",
    "timezone": "UTC+1",
    "status": "CLOSED"
  },
  {
    "id": "55555555-5555-5555-5555-555555555555",
    "name": "Umbrella Corp",
    "email": "admin@umbrella.com",
    "country": "UK",
    "timezone": "UTC+0",
    "status": "ACTIVE"
  },
  {
    "id": "66666666-6666-6666-6666-666666666666",
    "name": "Cyberdyne",
    "email": "ai@cyberdyne.com",
    "country": "Japan",
    "timezone": "UTC+9",
    "status": "ACTIVE"
  }
];
const mockProducts: Product[] = [
  {
    "id": "p1111111-1111-1111-1111-111111111111",
    "name": "SFI Monitor",
    "slug": "sfi-monitor",
    "version": "1.0",
    "status": "ACTIVE",
    "renewalStrategy": "EXTEND_IN_PLACE",
    "heartbeatInterval": 5,
    "offlineGraceWindow": 24
  },
  {
    "id": "p2222222-2222-2222-2222-222222222222",
    "name": "Log Analyzer",
    "slug": "log-analyzer",
    "version": "1.2",
    "status": "DEPRECATED",
    "renewalStrategy": "NEW_KEY_OVERLAP",
    "heartbeatInterval": 15,
    "offlineGraceWindow": 48
  },
  {
    "id": "p3333333-3333-3333-3333-333333333333",
    "name": "Cloud Sentinel",
    "slug": "cloud-sentinel",
    "version": "2.0",
    "status": "ACTIVE",
    "renewalStrategy": "EXTEND_IN_PLACE",
    "heartbeatInterval": 10,
    "offlineGraceWindow": 72
  },
  {
    "id": "p4444444-4444-4444-4444-444444444444",
    "name": "DB Defender",
    "slug": "db-defender",
    "version": "1.1",
    "status": "ACTIVE",
    "renewalStrategy": "NEW_KEY_OVERLAP",
    "heartbeatInterval": 30,
    "offlineGraceWindow": 24
  }
];
const mockPlans: Plan[] = [
  // SFI Monitor plans
  {
    "id": "pl111111-1111-1111-1111-111111111111",
    "productId": "p1111111-1111-1111-1111-111111111111",
    "name": "SFI Monitor Enterprise",
    "tier": "ENTERPRISE",
    "priceAnnual": 12000,
    "currency": "USD",
    "seatMin": 10,
    "seatMax": null,
    "activeFlag": true
  },
  {
    "id": "pl111111-aaaa-1111-1111-111111111111",
    "productId": "p1111111-1111-1111-1111-111111111111",
    "name": "SFI Monitor Starter",
    "tier": "STARTER",
    "priceAnnual": 2400,
    "currency": "USD",
    "seatMin": 1,
    "seatMax": 5,
    "activeFlag": true
  },
  {
    "id": "pl111111-bbbb-1111-1111-111111111111",
    "productId": "p1111111-1111-1111-1111-111111111111",
    "name": "SFI Monitor Pro",
    "tier": "PRO",
    "priceAnnual": 6000,
    "currency": "USD",
    "seatMin": 5,
    "seatMax": 25,
    "activeFlag": true
  },
  // Log Analyzer plans
  {
    "id": "pl222222-2222-2222-2222-222222222222",
    "productId": "p2222222-2222-2222-2222-222222222222",
    "name": "Log Analyzer Pro",
    "tier": "PRO",
    "priceAnnual": 5000,
    "currency": "USD",
    "seatMin": 1,
    "seatMax": 50,
    "activeFlag": true
  },
  {
    "id": "pl222222-aaaa-2222-2222-222222222222",
    "productId": "p2222222-2222-2222-2222-222222222222",
    "name": "Log Analyzer Starter",
    "tier": "STARTER",
    "priceAnnual": 1800,
    "currency": "USD",
    "seatMin": 1,
    "seatMax": 10,
    "activeFlag": true
  },
  {
    "id": "pl222222-bbbb-2222-2222-222222222222",
    "productId": "p2222222-2222-2222-2222-222222222222",
    "name": "Log Analyzer Enterprise",
    "tier": "ENTERPRISE",
    "priceAnnual": 10000,
    "currency": "USD",
    "seatMin": 10,
    "seatMax": null,
    "activeFlag": true
  },
  // Cloud Sentinel plans
  {
    "id": "pl333333-3333-3333-3333-333333333333",
    "productId": "p3333333-3333-3333-3333-333333333333",
    "name": "Cloud Sentinel Standard",
    "tier": "STANDARD",
    "priceAnnual": 8000,
    "currency": "USD",
    "seatMin": 5,
    "seatMax": 100,
    "activeFlag": true
  },
  {
    "id": "pl333333-aaaa-3333-3333-333333333333",
    "productId": "p3333333-3333-3333-3333-333333333333",
    "name": "Cloud Sentinel Starter",
    "tier": "STARTER",
    "priceAnnual": 3000,
    "currency": "USD",
    "seatMin": 1,
    "seatMax": 10,
    "activeFlag": true
  },
  {
    "id": "pl333333-bbbb-3333-3333-333333333333",
    "productId": "p3333333-3333-3333-3333-333333333333",
    "name": "Cloud Sentinel Enterprise",
    "tier": "ENTERPRISE",
    "priceAnnual": 18000,
    "currency": "USD",
    "seatMin": 10,
    "seatMax": null,
    "activeFlag": true
  },
  // DB Defender plans
  {
    "id": "pl444444-4444-4444-4444-444444444444",
    "productId": "p4444444-4444-4444-4444-444444444444",
    "name": "DB Defender Premium",
    "tier": "PREMIUM",
    "priceAnnual": 15000,
    "currency": "USD",
    "seatMin": 10,
    "seatMax": null,
    "activeFlag": true
  },
  {
    "id": "pl444444-aaaa-4444-4444-444444444444",
    "productId": "p4444444-4444-4444-4444-444444444444",
    "name": "DB Defender Starter",
    "tier": "STARTER",
    "priceAnnual": 3600,
    "currency": "USD",
    "seatMin": 1,
    "seatMax": 5,
    "activeFlag": true
  },
  {
    "id": "pl444444-bbbb-4444-4444-444444444444",
    "productId": "p4444444-4444-4444-4444-444444444444",
    "name": "DB Defender Pro",
    "tier": "PRO",
    "priceAnnual": 8400,
    "currency": "USD",
    "seatMin": 5,
    "seatMax": 30,
    "activeFlag": true
  }
];
const mockSubscriptions: Subscription[] = [
  {
    "id": "s000001-0001-0000-0000-000000000000",
    "customerId": "11111111-1111-1111-1111-111111111111",
    "planId": "pl111111-1111-1111-1111-111111111111",
    "startsAt": "2023-01-01T00:00:00Z",
    "expiresAt": "2027-02-02T23:59:59Z",
    "graceUntil": "2027-02-02T23:59:59Z",
    "status": "GRACE",
    "seatCount": 10
  },
  {
    "id": "s000002-0002-0000-0000-000000000000",
    "customerId": "11111111-1111-1111-1111-111111111111",
    "planId": "pl222222-2222-2222-2222-222222222222",
    "startsAt": "2023-01-01T00:00:00Z",
    "expiresAt": "2027-03-03T23:59:59Z",
    "graceUntil": null,
    "status": "TRIAL",
    "seatCount": 1
  },
  {
    "id": "s000003-0003-0000-0000-000000000000",
    "customerId": "11111111-1111-1111-1111-111111111111",
    "planId": "pl333333-3333-3333-3333-333333333333",
    "startsAt": "2023-01-01T00:00:00Z",
    "expiresAt": "2027-04-04T23:59:59Z",
    "graceUntil": null,
    "status": "SUSPENDED",
    "seatCount": 5
  },
  {
    "id": "s000004-0004-0000-0000-000000000000",
    "customerId": "11111111-1111-1111-1111-111111111111",
    "planId": "pl444444-4444-4444-4444-444444444444",
    "startsAt": "2023-01-01T00:00:00Z",
    "expiresAt": "2027-05-05T23:59:59Z",
    "graceUntil": null,
    "status": "ACTIVE",
    "seatCount": 10
  },
  {
    "id": "s000005-0005-0000-0000-000000000000",
    "customerId": "55555555-5555-5555-5555-555555555555",
    "planId": "pl111111-1111-1111-1111-111111111111",
    "startsAt": "2023-01-01T00:00:00Z",
    "expiresAt": "2027-06-06T23:59:59Z",
    "graceUntil": null,
    "status": "SUSPENDED",
    "seatCount": 10
  },
  {
    "id": "s000006-0006-0000-0000-000000000000",
    "customerId": "55555555-5555-5555-5555-555555555555",
    "planId": "pl222222-2222-2222-2222-222222222222",
    "startsAt": "2023-01-01T00:00:00Z",
    "expiresAt": "2027-07-07T23:59:59Z",
    "graceUntil": null,
    "status": "ACTIVE",
    "seatCount": 1
  },
  {
    "id": "s000007-0007-0000-0000-000000000000",
    "customerId": "55555555-5555-5555-5555-555555555555",
    "planId": "pl333333-3333-3333-3333-333333333333",
    "startsAt": "2023-01-01T00:00:00Z",
    "expiresAt": "2023-12-31T23:59:59Z",
    "graceUntil": null,
    "status": "EXPIRED",
    "seatCount": 5
  },
  {
    "id": "s000008-0008-0000-0000-000000000000",
    "customerId": "55555555-5555-5555-5555-555555555555",
    "planId": "pl444444-4444-4444-4444-444444444444",
    "startsAt": "2023-01-01T00:00:00Z",
    "expiresAt": "2027-09-09T23:59:59Z",
    "graceUntil": null,
    "status": "PENDING_PAYMENT",
    "seatCount": 10
  },
  {
    "id": "s000009-0009-0000-0000-000000000000",
    "customerId": "66666666-6666-6666-6666-666666666666",
    "planId": "pl111111-1111-1111-1111-111111111111",
    "startsAt": "2023-01-01T00:00:00Z",
    "expiresAt": "2023-12-31T23:59:59Z",
    "graceUntil": null,
    "status": "EXPIRED",
    "seatCount": 10
  },
  {
    "id": "s000010-0010-0000-0000-000000000000",
    "customerId": "66666666-6666-6666-6666-666666666666",
    "planId": "pl222222-2222-2222-2222-222222222222",
    "startsAt": "2023-01-01T00:00:00Z",
    "expiresAt": "2027-11-11T23:59:59Z",
    "graceUntil": null,
    "status": "PENDING_PAYMENT",
    "seatCount": 1
  },
  {
    "id": "s000011-0011-0000-0000-000000000000",
    "customerId": "66666666-6666-6666-6666-666666666666",
    "planId": "pl333333-3333-3333-3333-333333333333",
    "startsAt": "2023-01-01T00:00:00Z",
    "expiresAt": "2027-12-12T23:59:59Z",
    "graceUntil": null,
    "status": "CANCELLED",
    "seatCount": 5
  },
  {
    "id": "s000012-0012-0000-0000-000000000000",
    "customerId": "22222222-2222-2222-2222-222222222222",
    "planId": "pl111111-aaaa-1111-1111-111111111111",
    "startsAt": "2024-06-01T00:00:00Z",
    "expiresAt": "2027-06-01T23:59:59Z",
    "graceUntil": null,
    "status": "ACTIVE",
    "seatCount": 3
  },
  {
    "id": "s000013-0013-0000-0000-000000000000",
    "customerId": "22222222-2222-2222-2222-222222222222",
    "planId": "pl333333-aaaa-3333-3333-333333333333",
    "startsAt": "2024-06-01T00:00:00Z",
    "expiresAt": "2027-06-01T23:59:59Z",
    "graceUntil": null,
    "status": "ACTIVE",
    "seatCount": 5
  },
  {
    "id": "s000014-0014-0000-0000-000000000000",
    "customerId": "33333333-3333-3333-3333-333333333333",
    "planId": "pl111111-bbbb-1111-1111-111111111111",
    "startsAt": "2024-03-01T00:00:00Z",
    "expiresAt": "2027-03-01T23:59:59Z",
    "graceUntil": null,
    "status": "ACTIVE",
    "seatCount": 8
  },
  {
    "id": "s000015-0015-0000-0000-000000000000",
    "customerId": "33333333-3333-3333-3333-333333333333",
    "planId": "pl444444-aaaa-4444-4444-444444444444",
    "startsAt": "2024-03-01T00:00:00Z",
    "expiresAt": "2027-03-01T23:59:59Z",
    "graceUntil": null,
    "status": "ACTIVE",
    "seatCount": 3
  },
  {
    "id": "s000016-0016-0000-0000-000000000000",
    "customerId": "44444444-4444-4444-4444-444444444444",
    "planId": "pl222222-aaaa-2222-2222-222222222222",
    "startsAt": "2024-01-01T00:00:00Z",
    "expiresAt": "2027-01-01T23:59:59Z",
    "graceUntil": null,
    "status": "ACTIVE",
    "seatCount": 5
  },
  {
    "id": "s000017-0017-0000-0000-000000000000",
    "customerId": "44444444-4444-4444-4444-444444444444",
    "planId": "pl444444-bbbb-4444-4444-444444444444",
    "startsAt": "2024-01-01T00:00:00Z",
    "expiresAt": "2027-01-01T23:59:59Z",
    "graceUntil": null,
    "status": "ACTIVE",
    "seatCount": 10
  },
  {
    "id": "s000018-0018-0000-0000-000000000000",
    "customerId": "11111111-1111-1111-1111-111111111111",
    "planId": "pl111111-aaaa-1111-1111-111111111111",
    "startsAt": "2024-05-01T00:00:00Z",
    "expiresAt": "2027-05-01T23:59:59Z",
    "graceUntil": null,
    "status": "ACTIVE",
    "seatCount": 2
  },
  {
    "id": "s000019-0019-0000-0000-000000000000",
    "customerId": "55555555-5555-5555-5555-555555555555",
    "planId": "pl333333-bbbb-3333-3333-333333333333",
    "startsAt": "2024-02-01T00:00:00Z",
    "expiresAt": "2027-02-01T23:59:59Z",
    "graceUntil": null,
    "status": "ACTIVE",
    "seatCount": 15
  },
  {
    "id": "s000020-0020-0000-0000-000000000000",
    "customerId": "66666666-6666-6666-6666-666666666666",
    "planId": "pl222222-bbbb-2222-2222-222222222222",
    "startsAt": "2024-04-01T00:00:00Z",
    "expiresAt": "2027-04-01T23:59:59Z",
    "graceUntil": null,
    "status": "ACTIVE",
    "seatCount": 12
  }
];
const mockCustomerUsers: CustomerUser[] = [
  {
    "id": "cu000001-0001-0000-0000-000000000000",
    "customerId": "11111111-1111-1111-1111-111111111111",
    "email": "user0@acmeltd.com",
    "name": "User 0 Acme Ltd",
    "status": "ACTIVE"
  },
  {
    "id": "cu000002-0002-0000-0000-000000000000",
    "customerId": "11111111-1111-1111-1111-111111111111",
    "email": "user1@acmeltd.com",
    "name": "User 1 Acme Ltd",
    "status": "ACTIVE"
  },
  {
    "id": "cu000003-0003-0000-0000-000000000000",
    "customerId": "11111111-1111-1111-1111-111111111111",
    "email": "user2@acmeltd.com",
    "name": "User 2 Acme Ltd",
    "status": "ACTIVE"
  },
  {
    "id": "cu000004-0004-0000-0000-000000000000",
    "customerId": "11111111-1111-1111-1111-111111111111",
    "email": "user3@acmeltd.com",
    "name": "User 3 Acme Ltd",
    "status": "ACTIVE"
  },
  {
    "id": "cu000005-0005-0000-0000-000000000000",
    "customerId": "11111111-1111-1111-1111-111111111111",
    "email": "user4@acmeltd.com",
    "name": "User 4 Acme Ltd",
    "status": "ACTIVE"
  },
  {
    "id": "cu000006-0006-0000-0000-000000000000",
    "customerId": "22222222-2222-2222-2222-222222222222",
    "email": "user@starkindustries.com",
    "name": "Stark Industries User",
    "status": "ACTIVE"
  },
  {
    "id": "cu000007-0007-0000-0000-000000000000",
    "customerId": "33333333-3333-3333-3333-333333333333",
    "email": "user@wayneent.com",
    "name": "Wayne Ent User",
    "status": "ACTIVE"
  },
  {
    "id": "cu000008-0008-0000-0000-000000000000",
    "customerId": "44444444-4444-4444-4444-444444444444",
    "email": "user@globexcorp.com",
    "name": "Globex Corp User",
    "status": "ACTIVE"
  },
  {
    "id": "cu000009-0009-0000-0000-000000000000",
    "customerId": "55555555-5555-5555-5555-555555555555",
    "email": "user0@umbrellacorp.com",
    "name": "User 0 Umbrella Corp",
    "status": "ACTIVE"
  },
  {
    "id": "cu000010-0010-0000-0000-000000000000",
    "customerId": "55555555-5555-5555-5555-555555555555",
    "email": "user1@umbrellacorp.com",
    "name": "User 1 Umbrella Corp",
    "status": "ACTIVE"
  },
  {
    "id": "cu000011-0011-0000-0000-000000000000",
    "customerId": "55555555-5555-5555-5555-555555555555",
    "email": "user2@umbrellacorp.com",
    "name": "User 2 Umbrella Corp",
    "status": "ACTIVE"
  },
  {
    "id": "cu000012-0012-0000-0000-000000000000",
    "customerId": "55555555-5555-5555-5555-555555555555",
    "email": "user3@umbrellacorp.com",
    "name": "User 3 Umbrella Corp",
    "status": "ACTIVE"
  },
  {
    "id": "cu000013-0013-0000-0000-000000000000",
    "customerId": "55555555-5555-5555-5555-555555555555",
    "email": "user4@umbrellacorp.com",
    "name": "User 4 Umbrella Corp",
    "status": "ACTIVE"
  },
  {
    "id": "cu000014-0014-0000-0000-000000000000",
    "customerId": "66666666-6666-6666-6666-666666666666",
    "email": "user0@cyberdyne.com",
    "name": "User 0 Cyberdyne",
    "status": "ACTIVE"
  },
  {
    "id": "cu000015-0015-0000-0000-000000000000",
    "customerId": "66666666-6666-6666-6666-666666666666",
    "email": "user1@cyberdyne.com",
    "name": "User 1 Cyberdyne",
    "status": "ACTIVE"
  },
  {
    "id": "cu000016-0016-0000-0000-000000000000",
    "customerId": "66666666-6666-6666-6666-666666666666",
    "email": "user2@cyberdyne.com",
    "name": "User 2 Cyberdyne",
    "status": "ACTIVE"
  },
  {
    "id": "cu000017-0017-0000-0000-000000000000",
    "customerId": "66666666-6666-6666-6666-666666666666",
    "email": "user3@cyberdyne.com",
    "name": "User 3 Cyberdyne",
    "status": "ACTIVE"
  },
  {
    "id": "cu000018-0018-0000-0000-000000000000",
    "customerId": "66666666-6666-6666-6666-666666666666",
    "email": "user4@cyberdyne.com",
    "name": "User 4 Cyberdyne",
    "status": "ACTIVE"
  }
];
const mockSeats: Seat[] = [
  {
    "id": "st000001-0001-0000-0000-000000000000",
    "subscriptionId": "s000001-0001-0000-0000-000000000000",
    "userId": "cu000001-0001-0000-0000-000000000000",
    "assignedAt": "2025-01-05T10:00:00Z"
  },
  {
    "id": "st000002-0002-0000-0000-000000000000",
    "subscriptionId": "s000001-0001-0000-0000-000000000000",
    "userId": "cu000002-0002-0000-0000-000000000000",
    "assignedAt": "2025-01-05T10:00:00Z"
  },
  {
    "id": "st000003-0003-0000-0000-000000000000",
    "subscriptionId": "s000001-0001-0000-0000-000000000000",
    "userId": "cu000003-0003-0000-0000-000000000000",
    "assignedAt": "2025-01-05T10:00:00Z"
  },
  {
    "id": "st000004-0004-0000-0000-000000000000",
    "subscriptionId": "s000002-0002-0000-0000-000000000000",
    "userId": "cu000001-0001-0000-0000-000000000000",
    "assignedAt": "2025-01-05T10:00:00Z"
  },
  {
    "id": "st000005-0005-0000-0000-000000000000",
    "subscriptionId": "s000002-0002-0000-0000-000000000000",
    "userId": "cu000002-0002-0000-0000-000000000000",
    "assignedAt": "2025-01-05T10:00:00Z"
  },
  {
    "id": "st000006-0006-0000-0000-000000000000",
    "subscriptionId": "s000002-0002-0000-0000-000000000000",
    "userId": "cu000003-0003-0000-0000-000000000000",
    "assignedAt": "2025-01-05T10:00:00Z"
  },
  {
    "id": "st000007-0007-0000-0000-000000000000",
    "subscriptionId": "s000003-0003-0000-0000-000000000000",
    "userId": "cu000001-0001-0000-0000-000000000000",
    "assignedAt": "2025-01-05T10:00:00Z"
  },
  {
    "id": "st000008-0008-0000-0000-000000000000",
    "subscriptionId": "s000003-0003-0000-0000-000000000000",
    "userId": "cu000002-0002-0000-0000-000000000000",
    "assignedAt": "2025-01-05T10:00:00Z"
  },
  {
    "id": "st000009-0009-0000-0000-000000000000",
    "subscriptionId": "s000003-0003-0000-0000-000000000000",
    "userId": "cu000003-0003-0000-0000-000000000000",
    "assignedAt": "2025-01-05T10:00:00Z"
  },
  {
    "id": "st000010-0010-0000-0000-000000000000",
    "subscriptionId": "s000004-0004-0000-0000-000000000000",
    "userId": "cu000001-0001-0000-0000-000000000000",
    "assignedAt": "2025-01-05T10:00:00Z"
  },
  {
    "id": "st000011-0011-0000-0000-000000000000",
    "subscriptionId": "s000004-0004-0000-0000-000000000000",
    "userId": "cu000002-0002-0000-0000-000000000000",
    "assignedAt": "2025-01-05T10:00:00Z"
  },
  {
    "id": "st000012-0012-0000-0000-000000000000",
    "subscriptionId": "s000004-0004-0000-0000-000000000000",
    "userId": "cu000003-0003-0000-0000-000000000000",
    "assignedAt": "2025-01-05T10:00:00Z"
  },
  {
    "id": "st000013-0013-0000-0000-000000000000",
    "subscriptionId": "s000005-0005-0000-0000-000000000000",
    "userId": "cu000009-0009-0000-0000-000000000000",
    "assignedAt": "2025-01-05T10:00:00Z"
  },
  {
    "id": "st000014-0014-0000-0000-000000000000",
    "subscriptionId": "s000005-0005-0000-0000-000000000000",
    "userId": "cu000010-0010-0000-0000-000000000000",
    "assignedAt": "2025-01-05T10:00:00Z"
  },
  {
    "id": "st000015-0015-0000-0000-000000000000",
    "subscriptionId": "s000005-0005-0000-0000-000000000000",
    "userId": "cu000011-0011-0000-0000-000000000000",
    "assignedAt": "2025-01-05T10:00:00Z"
  },
  {
    "id": "st000016-0016-0000-0000-000000000000",
    "subscriptionId": "s000006-0006-0000-0000-000000000000",
    "userId": "cu000009-0009-0000-0000-000000000000",
    "assignedAt": "2025-01-05T10:00:00Z"
  },
  {
    "id": "st000017-0017-0000-0000-000000000000",
    "subscriptionId": "s000006-0006-0000-0000-000000000000",
    "userId": "cu000010-0010-0000-0000-000000000000",
    "assignedAt": "2025-01-05T10:00:00Z"
  },
  {
    "id": "st000018-0018-0000-0000-000000000000",
    "subscriptionId": "s000006-0006-0000-0000-000000000000",
    "userId": "cu000011-0011-0000-0000-000000000000",
    "assignedAt": "2025-01-05T10:00:00Z"
  },
  {
    "id": "st000019-0019-0000-0000-000000000000",
    "subscriptionId": "s000007-0007-0000-0000-000000000000",
    "userId": "cu000009-0009-0000-0000-000000000000",
    "assignedAt": "2025-01-05T10:00:00Z"
  },
  {
    "id": "st000020-0020-0000-0000-000000000000",
    "subscriptionId": "s000007-0007-0000-0000-000000000000",
    "userId": "cu000010-0010-0000-0000-000000000000",
    "assignedAt": "2025-01-05T10:00:00Z"
  },
  {
    "id": "st000021-0021-0000-0000-000000000000",
    "subscriptionId": "s000007-0007-0000-0000-000000000000",
    "userId": "cu000011-0011-0000-0000-000000000000",
    "assignedAt": "2025-01-05T10:00:00Z"
  },
  {
    "id": "st000022-0022-0000-0000-000000000000",
    "subscriptionId": "s000008-0008-0000-0000-000000000000",
    "userId": "cu000009-0009-0000-0000-000000000000",
    "assignedAt": "2025-01-05T10:00:00Z"
  },
  {
    "id": "st000023-0023-0000-0000-000000000000",
    "subscriptionId": "s000008-0008-0000-0000-000000000000",
    "userId": "cu000010-0010-0000-0000-000000000000",
    "assignedAt": "2025-01-05T10:00:00Z"
  },
  {
    "id": "st000024-0024-0000-0000-000000000000",
    "subscriptionId": "s000008-0008-0000-0000-000000000000",
    "userId": "cu000011-0011-0000-0000-000000000000",
    "assignedAt": "2025-01-05T10:00:00Z"
  },
  {
    "id": "st000025-0025-0000-0000-000000000000",
    "subscriptionId": "s000009-0009-0000-0000-000000000000",
    "userId": "cu000014-0014-0000-0000-000000000000",
    "assignedAt": "2025-01-05T10:00:00Z"
  },
  {
    "id": "st000026-0026-0000-0000-000000000000",
    "subscriptionId": "s000009-0009-0000-0000-000000000000",
    "userId": "cu000015-0015-0000-0000-000000000000",
    "assignedAt": "2025-01-05T10:00:00Z"
  },
  {
    "id": "st000027-0027-0000-0000-000000000000",
    "subscriptionId": "s000009-0009-0000-0000-000000000000",
    "userId": "cu000016-0016-0000-0000-000000000000",
    "assignedAt": "2025-01-05T10:00:00Z"
  },
  {
    "id": "st000028-0028-0000-0000-000000000000",
    "subscriptionId": "s000010-0010-0000-0000-000000000000",
    "userId": "cu000014-0014-0000-0000-000000000000",
    "assignedAt": "2025-01-05T10:00:00Z"
  },
  {
    "id": "st000029-0029-0000-0000-000000000000",
    "subscriptionId": "s000010-0010-0000-0000-000000000000",
    "userId": "cu000015-0015-0000-0000-000000000000",
    "assignedAt": "2025-01-05T10:00:00Z"
  },
  {
    "id": "st000030-0030-0000-0000-000000000000",
    "subscriptionId": "s000010-0010-0000-0000-000000000000",
    "userId": "cu000016-0016-0000-0000-000000000000",
    "assignedAt": "2025-01-05T10:00:00Z"
  },
  {
    "id": "st000031-0031-0000-0000-000000000000",
    "subscriptionId": "s000011-0011-0000-0000-000000000000",
    "userId": "cu000014-0014-0000-0000-000000000000",
    "assignedAt": "2025-01-05T10:00:00Z"
  },
  {
    "id": "st000032-0032-0000-0000-000000000000",
    "subscriptionId": "s000011-0011-0000-0000-000000000000",
    "userId": "cu000015-0015-0000-0000-000000000000",
    "assignedAt": "2025-01-05T10:00:00Z"
  },
  {
    "id": "st000033-0033-0000-0000-000000000000",
    "subscriptionId": "s000011-0011-0000-0000-000000000000",
    "userId": "cu000016-0016-0000-0000-000000000000",
    "assignedAt": "2025-01-05T10:00:00Z"
  }
];
const mockLicenseKeys: LicenseKey[] = [
  {
    "id": "lk000001-0001-0000-0000-000000000000",
    "seatId": "st000001-0001-0000-0000-000000000000",
    "issuedAt": "2025-01-06T10:00:00Z",
    "revokedAt": null
  },
  {
    "id": "lk000002-0002-0000-0000-000000000000",
    "seatId": "st000002-0002-0000-0000-000000000000",
    "issuedAt": "2025-01-06T10:00:00Z",
    "revokedAt": null
  },
  {
    "id": "lk000003-0003-0000-0000-000000000000",
    "seatId": "st000003-0003-0000-0000-000000000000",
    "issuedAt": "2025-01-06T10:00:00Z",
    "revokedAt": "2025-06-01T10:00:00Z"
  },
  {
    "id": "lk000004-0004-0000-0000-000000000000",
    "seatId": "st000004-0004-0000-0000-000000000000",
    "issuedAt": "2025-01-06T10:00:00Z",
    "revokedAt": null
  },
  {
    "id": "lk000005-0005-0000-0000-000000000000",
    "seatId": "st000005-0005-0000-0000-000000000000",
    "issuedAt": "2025-01-06T10:00:00Z",
    "revokedAt": null
  },
  {
    "id": "lk000006-0006-0000-0000-000000000000",
    "seatId": "st000006-0006-0000-0000-000000000000",
    "issuedAt": "2025-01-06T10:00:00Z",
    "revokedAt": "2025-06-01T10:00:00Z"
  },
  {
    "id": "lk000007-0007-0000-0000-000000000000",
    "seatId": "st000007-0007-0000-0000-000000000000",
    "issuedAt": "2025-01-06T10:00:00Z",
    "revokedAt": null
  },
  {
    "id": "lk000008-0008-0000-0000-000000000000",
    "seatId": "st000008-0008-0000-0000-000000000000",
    "issuedAt": "2025-01-06T10:00:00Z",
    "revokedAt": null
  },
  {
    "id": "lk000009-0009-0000-0000-000000000000",
    "seatId": "st000009-0009-0000-0000-000000000000",
    "issuedAt": "2025-01-06T10:00:00Z",
    "revokedAt": "2025-06-01T10:00:00Z"
  },
  {
    "id": "lk000010-0010-0000-0000-000000000000",
    "seatId": "st000010-0010-0000-0000-000000000000",
    "issuedAt": "2025-01-06T10:00:00Z",
    "revokedAt": null
  },
  {
    "id": "lk000011-0011-0000-0000-000000000000",
    "seatId": "st000011-0011-0000-0000-000000000000",
    "issuedAt": "2025-01-06T10:00:00Z",
    "revokedAt": null
  },
  {
    "id": "lk000012-0012-0000-0000-000000000000",
    "seatId": "st000012-0012-0000-0000-000000000000",
    "issuedAt": "2025-01-06T10:00:00Z",
    "revokedAt": "2025-06-01T10:00:00Z"
  },
  {
    "id": "lk000013-0013-0000-0000-000000000000",
    "seatId": "st000013-0013-0000-0000-000000000000",
    "issuedAt": "2025-01-06T10:00:00Z",
    "revokedAt": null
  },
  {
    "id": "lk000014-0014-0000-0000-000000000000",
    "seatId": "st000014-0014-0000-0000-000000000000",
    "issuedAt": "2025-01-06T10:00:00Z",
    "revokedAt": null
  },
  {
    "id": "lk000015-0015-0000-0000-000000000000",
    "seatId": "st000015-0015-0000-0000-000000000000",
    "issuedAt": "2025-01-06T10:00:00Z",
    "revokedAt": "2025-06-01T10:00:00Z"
  },
  {
    "id": "lk000016-0016-0000-0000-000000000000",
    "seatId": "st000016-0016-0000-0000-000000000000",
    "issuedAt": "2025-01-06T10:00:00Z",
    "revokedAt": null
  },
  {
    "id": "lk000017-0017-0000-0000-000000000000",
    "seatId": "st000017-0017-0000-0000-000000000000",
    "issuedAt": "2025-01-06T10:00:00Z",
    "revokedAt": null
  },
  {
    "id": "lk000018-0018-0000-0000-000000000000",
    "seatId": "st000018-0018-0000-0000-000000000000",
    "issuedAt": "2025-01-06T10:00:00Z",
    "revokedAt": "2025-06-01T10:00:00Z"
  },
  {
    "id": "lk000019-0019-0000-0000-000000000000",
    "seatId": "st000019-0019-0000-0000-000000000000",
    "issuedAt": "2025-01-06T10:00:00Z",
    "revokedAt": null
  },
  {
    "id": "lk000020-0020-0000-0000-000000000000",
    "seatId": "st000020-0020-0000-0000-000000000000",
    "issuedAt": "2025-01-06T10:00:00Z",
    "revokedAt": null
  },
  {
    "id": "lk000021-0021-0000-0000-000000000000",
    "seatId": "st000021-0021-0000-0000-000000000000",
    "issuedAt": "2025-01-06T10:00:00Z",
    "revokedAt": "2025-06-01T10:00:00Z"
  },
  {
    "id": "lk000022-0022-0000-0000-000000000000",
    "seatId": "st000022-0022-0000-0000-000000000000",
    "issuedAt": "2025-01-06T10:00:00Z",
    "revokedAt": null
  },
  {
    "id": "lk000023-0023-0000-0000-000000000000",
    "seatId": "st000023-0023-0000-0000-000000000000",
    "issuedAt": "2025-01-06T10:00:00Z",
    "revokedAt": null
  },
  {
    "id": "lk000024-0024-0000-0000-000000000000",
    "seatId": "st000024-0024-0000-0000-000000000000",
    "issuedAt": "2025-01-06T10:00:00Z",
    "revokedAt": "2025-06-01T10:00:00Z"
  },
  {
    "id": "lk000025-0025-0000-0000-000000000000",
    "seatId": "st000025-0025-0000-0000-000000000000",
    "issuedAt": "2025-01-06T10:00:00Z",
    "revokedAt": null
  },
  {
    "id": "lk000026-0026-0000-0000-000000000000",
    "seatId": "st000026-0026-0000-0000-000000000000",
    "issuedAt": "2025-01-06T10:00:00Z",
    "revokedAt": null
  },
  {
    "id": "lk000027-0027-0000-0000-000000000000",
    "seatId": "st000027-0027-0000-0000-000000000000",
    "issuedAt": "2025-01-06T10:00:00Z",
    "revokedAt": "2025-06-01T10:00:00Z"
  },
  {
    "id": "lk000028-0028-0000-0000-000000000000",
    "seatId": "st000028-0028-0000-0000-000000000000",
    "issuedAt": "2025-01-06T10:00:00Z",
    "revokedAt": null
  },
  {
    "id": "lk000029-0029-0000-0000-000000000000",
    "seatId": "st000029-0029-0000-0000-000000000000",
    "issuedAt": "2025-01-06T10:00:00Z",
    "revokedAt": null
  },
  {
    "id": "lk000030-0030-0000-0000-000000000000",
    "seatId": "st000030-0030-0000-0000-000000000000",
    "issuedAt": "2025-01-06T10:00:00Z",
    "revokedAt": "2025-06-01T10:00:00Z"
  },
  {
    "id": "lk000031-0031-0000-0000-000000000000",
    "seatId": "st000031-0031-0000-0000-000000000000",
    "issuedAt": "2025-01-06T10:00:00Z",
    "revokedAt": "2025-06-01T10:00:00Z"
  },
  {
    "id": "lk000032-0032-0000-0000-000000000000",
    "seatId": "st000032-0032-0000-0000-000000000000",
    "issuedAt": "2025-01-06T10:00:00Z",
    "revokedAt": "2025-06-01T10:00:00Z"
  },
  {
    "id": "lk000033-0033-0000-0000-000000000000",
    "seatId": "st000033-0033-0000-0000-000000000000",
    "issuedAt": "2025-01-06T10:00:00Z",
    "revokedAt": "2025-06-01T10:00:00Z"
  }
];
const mockInvoices: Invoice[] = [
  {
    "id": "a000001-0001-0000-0000-000000000000",
    "subscriptionId": "s000001-0001-0000-0000-000000000000",
    "invoiceNumber": "INV-2025-2",
    "issueDate": "2025-01-01",
    "dueDate": "2025-01-15",
    "amount": 12000,
    "taxBreakdown": {
      "VAT": 500
    },
    "total": 12500,
    "lineItems": [
      {
        "description": "SFI Monitor Enterprise",
        "quantity": 1,
        "unitAmount": 12000,
        "totalAmount": 12000
      }
    ],
    "status": "OVERDUE",
    "paidAt": null,
    "paymentReferenceCode": null
  },
  {
    "id": "a000002-0002-0000-0000-000000000000",
    "subscriptionId": "s000001-0001-0000-0000-000000000000",
    "invoiceNumber": "INV-2024-3",
    "issueDate": "2024-01-01",
    "dueDate": "2024-01-15",
    "amount": 12000,
    "taxBreakdown": {
      "VAT": 500
    },
    "total": 12500,
    "lineItems": [
      {
        "description": "SFI Monitor Enterprise",
        "quantity": 1,
        "unitAmount": 12000,
        "totalAmount": 12000
      }
    ],
    "status": "PAID",
    "paidAt": "2024-01-10T10:00:00Z",
    "paymentReferenceCode": "PAY-110"
  },
  {
    "id": "a000003-0003-0000-0000-000000000000",
    "subscriptionId": "s000002-0002-0000-0000-000000000000",
    "invoiceNumber": "INV-2025-4",
    "issueDate": "2025-01-01",
    "dueDate": "2025-01-15",
    "amount": 5000,
    "taxBreakdown": {
      "VAT": 500
    },
    "total": 5500,
    "lineItems": [
      {
        "description": "Log Analyzer Pro",
        "quantity": 1,
        "unitAmount": 5000,
        "totalAmount": 5000
      }
    ],
    "status": "PAID",
    "paidAt": null,
    "paymentReferenceCode": null
  },
  {
    "id": "a000004-0004-0000-0000-000000000000",
    "subscriptionId": "s000002-0002-0000-0000-000000000000",
    "invoiceNumber": "INV-2024-5",
    "issueDate": "2024-01-01",
    "dueDate": "2024-01-15",
    "amount": 5000,
    "taxBreakdown": {
      "VAT": 500
    },
    "total": 5500,
    "lineItems": [
      {
        "description": "Log Analyzer Pro",
        "quantity": 1,
        "unitAmount": 5000,
        "totalAmount": 5000
      }
    ],
    "status": "PAID",
    "paidAt": "2024-01-10T10:00:00Z",
    "paymentReferenceCode": "PAY-110"
  },
  {
    "id": "a000005-0005-0000-0000-000000000000",
    "subscriptionId": "s000003-0003-0000-0000-000000000000",
    "invoiceNumber": "INV-2025-6",
    "issueDate": "2025-01-01",
    "dueDate": "2025-01-15",
    "amount": 8000,
    "taxBreakdown": {
      "VAT": 500
    },
    "total": 8500,
    "lineItems": [
      {
        "description": "Cloud Sentinel Standard",
        "quantity": 1,
        "unitAmount": 8000,
        "totalAmount": 8000
      }
    ],
    "status": "PAID",
    "paidAt": null,
    "paymentReferenceCode": null
  },
  {
    "id": "a000006-0006-0000-0000-000000000000",
    "subscriptionId": "s000003-0003-0000-0000-000000000000",
    "invoiceNumber": "INV-2024-7",
    "issueDate": "2024-01-01",
    "dueDate": "2024-01-15",
    "amount": 8000,
    "taxBreakdown": {
      "VAT": 500
    },
    "total": 8500,
    "lineItems": [
      {
        "description": "Cloud Sentinel Standard",
        "quantity": 1,
        "unitAmount": 8000,
        "totalAmount": 8000
      }
    ],
    "status": "PAID",
    "paidAt": "2024-01-10T10:00:00Z",
    "paymentReferenceCode": "PAY-110"
  },
  {
    "id": "a000007-0007-0000-0000-000000000000",
    "subscriptionId": "s000004-0004-0000-0000-000000000000",
    "invoiceNumber": "INV-2025-8",
    "issueDate": "2025-01-01",
    "dueDate": "2025-01-15",
    "amount": 15000,
    "taxBreakdown": {
      "VAT": 500
    },
    "total": 15500,
    "lineItems": [
      {
        "description": "DB Defender Premium",
        "quantity": 1,
        "unitAmount": 15000,
        "totalAmount": 15000
      }
    ],
    "status": "PAID",
    "paidAt": null,
    "paymentReferenceCode": null
  },
  {
    "id": "a000008-0008-0000-0000-000000000000",
    "subscriptionId": "s000004-0004-0000-0000-000000000000",
    "invoiceNumber": "INV-2024-9",
    "issueDate": "2024-01-01",
    "dueDate": "2024-01-15",
    "amount": 15000,
    "taxBreakdown": {
      "VAT": 500
    },
    "total": 15500,
    "lineItems": [
      {
        "description": "DB Defender Premium",
        "quantity": 1,
        "unitAmount": 15000,
        "totalAmount": 15000
      }
    ],
    "status": "PAID",
    "paidAt": "2024-01-10T10:00:00Z",
    "paymentReferenceCode": "PAY-110"
  },
  {
    "id": "a000009-0009-0000-0000-000000000000",
    "subscriptionId": "s000005-0005-0000-0000-000000000000",
    "invoiceNumber": "INV-2025-10",
    "issueDate": "2025-01-01",
    "dueDate": "2025-01-15",
    "amount": 12000,
    "taxBreakdown": {
      "VAT": 500
    },
    "total": 12500,
    "lineItems": [
      {
        "description": "SFI Monitor Enterprise",
        "quantity": 1,
        "unitAmount": 12000,
        "totalAmount": 12000
      }
    ],
    "status": "PAID",
    "paidAt": null,
    "paymentReferenceCode": null
  },
  {
    "id": "a000010-0010-0000-0000-000000000000",
    "subscriptionId": "s000005-0005-0000-0000-000000000000",
    "invoiceNumber": "INV-2024-11",
    "issueDate": "2024-01-01",
    "dueDate": "2024-01-15",
    "amount": 12000,
    "taxBreakdown": {
      "VAT": 500
    },
    "total": 12500,
    "lineItems": [
      {
        "description": "SFI Monitor Enterprise",
        "quantity": 1,
        "unitAmount": 12000,
        "totalAmount": 12000
      }
    ],
    "status": "PAID",
    "paidAt": "2024-01-10T10:00:00Z",
    "paymentReferenceCode": "PAY-110"
  },
  {
    "id": "a000011-0011-0000-0000-000000000000",
    "subscriptionId": "s000006-0006-0000-0000-000000000000",
    "invoiceNumber": "INV-2025-12",
    "issueDate": "2025-01-01",
    "dueDate": "2025-01-15",
    "amount": 5000,
    "taxBreakdown": {
      "VAT": 500
    },
    "total": 5500,
    "lineItems": [
      {
        "description": "Log Analyzer Pro",
        "quantity": 1,
        "unitAmount": 5000,
        "totalAmount": 5000
      }
    ],
    "status": "PAID",
    "paidAt": null,
    "paymentReferenceCode": null
  },
  {
    "id": "a000012-0012-0000-0000-000000000000",
    "subscriptionId": "s000006-0006-0000-0000-000000000000",
    "invoiceNumber": "INV-2024-13",
    "issueDate": "2024-01-01",
    "dueDate": "2024-01-15",
    "amount": 5000,
    "taxBreakdown": {
      "VAT": 500
    },
    "total": 5500,
    "lineItems": [
      {
        "description": "Log Analyzer Pro",
        "quantity": 1,
        "unitAmount": 5000,
        "totalAmount": 5000
      }
    ],
    "status": "PAID",
    "paidAt": "2024-01-10T10:00:00Z",
    "paymentReferenceCode": "PAY-110"
  },
  {
    "id": "a000013-0013-0000-0000-000000000000",
    "subscriptionId": "s000007-0007-0000-0000-000000000000",
    "invoiceNumber": "INV-2025-14",
    "issueDate": "2025-01-01",
    "dueDate": "2025-01-15",
    "amount": 8000,
    "taxBreakdown": {
      "VAT": 500
    },
    "total": 8500,
    "lineItems": [
      {
        "description": "Cloud Sentinel Standard",
        "quantity": 1,
        "unitAmount": 8000,
        "totalAmount": 8000
      }
    ],
    "status": "PAID",
    "paidAt": null,
    "paymentReferenceCode": null
  },
  {
    "id": "a000014-0014-0000-0000-000000000000",
    "subscriptionId": "s000007-0007-0000-0000-000000000000",
    "invoiceNumber": "INV-2024-15",
    "issueDate": "2024-01-01",
    "dueDate": "2024-01-15",
    "amount": 8000,
    "taxBreakdown": {
      "VAT": 500
    },
    "total": 8500,
    "lineItems": [
      {
        "description": "Cloud Sentinel Standard",
        "quantity": 1,
        "unitAmount": 8000,
        "totalAmount": 8000
      }
    ],
    "status": "PAID",
    "paidAt": "2024-01-10T10:00:00Z",
    "paymentReferenceCode": "PAY-110"
  },
  {
    "id": "a000015-0015-0000-0000-000000000000",
    "subscriptionId": "s000008-0008-0000-0000-000000000000",
    "invoiceNumber": "INV-2025-16",
    "issueDate": "2025-01-01",
    "dueDate": "2025-01-15",
    "amount": 15000,
    "taxBreakdown": {
      "VAT": 500
    },
    "total": 15500,
    "lineItems": [
      {
        "description": "DB Defender Premium",
        "quantity": 1,
        "unitAmount": 15000,
        "totalAmount": 15000
      }
    ],
    "status": "PENDING",
    "paidAt": null,
    "paymentReferenceCode": null
  },
  {
    "id": "a000016-0016-0000-0000-000000000000",
    "subscriptionId": "s000008-0008-0000-0000-000000000000",
    "invoiceNumber": "INV-2024-17",
    "issueDate": "2024-01-01",
    "dueDate": "2024-01-15",
    "amount": 15000,
    "taxBreakdown": {
      "VAT": 500
    },
    "total": 15500,
    "lineItems": [
      {
        "description": "DB Defender Premium",
        "quantity": 1,
        "unitAmount": 15000,
        "totalAmount": 15000
      }
    ],
    "status": "PAID",
    "paidAt": "2024-01-10T10:00:00Z",
    "paymentReferenceCode": "PAY-110"
  },
  {
    "id": "a000017-0017-0000-0000-000000000000",
    "subscriptionId": "s000009-0009-0000-0000-000000000000",
    "invoiceNumber": "INV-2025-18",
    "issueDate": "2025-01-01",
    "dueDate": "2025-01-15",
    "amount": 12000,
    "taxBreakdown": {
      "VAT": 500
    },
    "total": 12500,
    "lineItems": [
      {
        "description": "SFI Monitor Enterprise",
        "quantity": 1,
        "unitAmount": 12000,
        "totalAmount": 12000
      }
    ],
    "status": "PAID",
    "paidAt": null,
    "paymentReferenceCode": null
  },
  {
    "id": "a000018-0018-0000-0000-000000000000",
    "subscriptionId": "s000009-0009-0000-0000-000000000000",
    "invoiceNumber": "INV-2024-19",
    "issueDate": "2024-01-01",
    "dueDate": "2024-01-15",
    "amount": 12000,
    "taxBreakdown": {
      "VAT": 500
    },
    "total": 12500,
    "lineItems": [
      {
        "description": "SFI Monitor Enterprise",
        "quantity": 1,
        "unitAmount": 12000,
        "totalAmount": 12000
      }
    ],
    "status": "PAID",
    "paidAt": "2024-01-10T10:00:00Z",
    "paymentReferenceCode": "PAY-110"
  },
  {
    "id": "a000019-0019-0000-0000-000000000000",
    "subscriptionId": "s000010-0010-0000-0000-000000000000",
    "invoiceNumber": "INV-2025-20",
    "issueDate": "2025-01-01",
    "dueDate": "2025-01-15",
    "amount": 5000,
    "taxBreakdown": {
      "VAT": 500
    },
    "total": 5500,
    "lineItems": [
      {
        "description": "Log Analyzer Pro",
        "quantity": 1,
        "unitAmount": 5000,
        "totalAmount": 5000
      }
    ],
    "status": "PENDING",
    "paidAt": null,
    "paymentReferenceCode": null
  },
  {
    "id": "a000020-0020-0000-0000-000000000000",
    "subscriptionId": "s000010-0010-0000-0000-000000000000",
    "invoiceNumber": "INV-2024-21",
    "issueDate": "2024-01-01",
    "dueDate": "2024-01-15",
    "amount": 5000,
    "taxBreakdown": {
      "VAT": 500
    },
    "total": 5500,
    "lineItems": [
      {
        "description": "Log Analyzer Pro",
        "quantity": 1,
        "unitAmount": 5000,
        "totalAmount": 5000
      }
    ],
    "status": "PAID",
    "paidAt": "2024-01-10T10:00:00Z",
    "paymentReferenceCode": "PAY-110"
  },
  {
    "id": "a000021-0021-0000-0000-000000000000",
    "subscriptionId": "s000011-0011-0000-0000-000000000000",
    "invoiceNumber": "INV-2025-22",
    "issueDate": "2025-01-01",
    "dueDate": "2025-01-15",
    "amount": 8000,
    "taxBreakdown": {
      "VAT": 500
    },
    "total": 8500,
    "lineItems": [
      {
        "description": "Cloud Sentinel Standard",
        "quantity": 1,
        "unitAmount": 8000,
        "totalAmount": 8000
      }
    ],
    "status": "PAID",
    "paidAt": null,
    "paymentReferenceCode": null
  },
  {
    "id": "a000022-0022-0000-0000-000000000000",
    "subscriptionId": "s000011-0011-0000-0000-000000000000",
    "invoiceNumber": "INV-2024-23",
    "issueDate": "2024-01-01",
    "dueDate": "2024-01-15",
    "amount": 8000,
    "taxBreakdown": {
      "VAT": 500
    },
    "total": 8500,
    "lineItems": [
      {
        "description": "Cloud Sentinel Standard",
        "quantity": 1,
        "unitAmount": 8000,
        "totalAmount": 8000
      }
    ],
    "status": "PAID",
    "paidAt": "2024-01-10T10:00:00Z",
    "paymentReferenceCode": "PAY-110"
  }
];
const mockAuditLogs: AuditLog[] = [
  {
    "id": "d000001-0001-0000-0000-000000000000",
    "createdAt": "2026-05-01T10:00:00Z",
    "actorId": "admin@acme.com",
    "action": "CUSTOMER_CREATED",
    "entityType": "Customer",
    "entityId": "11111111-1111-1111-1111-111111111111",
    "beforeJson": null,
    "afterJson": {
      "status": "ACTIVE"
    }
  },
  {
    "id": "d000002-0002-0000-0000-000000000000",
    "createdAt": "2026-05-02T10:00:00Z",
    "actorId": "admin@acme.com",
    "action": "CUSTOMER_CREATED",
    "entityType": "Customer",
    "entityId": "22222222-2222-2222-2222-222222222222",
    "beforeJson": null,
    "afterJson": {
      "status": "ACTIVE"
    }
  },
  {
    "id": "d000003-0003-0000-0000-000000000000",
    "createdAt": "2026-05-03T10:00:00Z",
    "actorId": "admin@acme.com",
    "action": "CUSTOMER_CREATED",
    "entityType": "Customer",
    "entityId": "33333333-3333-3333-3333-333333333333",
    "beforeJson": null,
    "afterJson": {
      "status": "ACTIVE"
    }
  },
  {
    "id": "d000004-0004-0000-0000-000000000000",
    "createdAt": "2026-05-04T10:00:00Z",
    "actorId": "admin@acme.com",
    "action": "CUSTOMER_CREATED",
    "entityType": "Customer",
    "entityId": "44444444-4444-4444-4444-444444444444",
    "beforeJson": null,
    "afterJson": {
      "status": "ACTIVE"
    }
  },
  {
    "id": "d000005-0005-0000-0000-000000000000",
    "createdAt": "2026-05-05T10:00:00Z",
    "actorId": "admin@acme.com",
    "action": "CUSTOMER_CREATED",
    "entityType": "Customer",
    "entityId": "55555555-5555-5555-5555-555555555555",
    "beforeJson": null,
    "afterJson": {
      "status": "ACTIVE"
    }
  },
  {
    "id": "d000006-0006-0000-0000-000000000000",
    "createdAt": "2026-05-06T10:00:00Z",
    "actorId": "admin@acme.com",
    "action": "CUSTOMER_CREATED",
    "entityType": "Customer",
    "entityId": "66666666-6666-6666-6666-666666666666",
    "beforeJson": null,
    "afterJson": {
      "status": "ACTIVE"
    }
  },
  {
    "id": "d000007-0007-0000-0000-000000000000",
    "createdAt": "2026-05-11T14:30:00Z",
    "actorId": "billing_admin@acme.com",
    "action": "SUBSCRIPTION_RENEWED",
    "entityType": "Subscription",
    "entityId": "s000001-0001-0000-0000-000000000000",
    "beforeJson": {
      "expiresAt": "2026-12-31T23:59:59Z"
    },
    "afterJson": {
      "expiresAt": "2027-02-02T23:59:59Z"
    }
  },
  {
    "id": "d000008-0008-0000-0000-000000000000",
    "createdAt": "2026-05-13T14:30:00Z",
    "actorId": "billing_admin@acme.com",
    "action": "SUBSCRIPTION_RENEWED",
    "entityType": "Subscription",
    "entityId": "s000003-0003-0000-0000-000000000000",
    "beforeJson": {
      "expiresAt": "2026-12-31T23:59:59Z"
    },
    "afterJson": {
      "expiresAt": "2027-04-04T23:59:59Z"
    }
  },
  {
    "id": "d000009-0009-0000-0000-000000000000",
    "createdAt": "2026-05-15T14:30:00Z",
    "actorId": "billing_admin@acme.com",
    "action": "SUBSCRIPTION_RENEWED",
    "entityType": "Subscription",
    "entityId": "s000005-0005-0000-0000-000000000000",
    "beforeJson": {
      "expiresAt": "2026-12-31T23:59:59Z"
    },
    "afterJson": {
      "expiresAt": "2027-06-06T23:59:59Z"
    }
  },
  {
    "id": "d000010-0010-0000-0000-000000000000",
    "createdAt": "2026-05-17T14:30:00Z",
    "actorId": "billing_admin@acme.com",
    "action": "SUBSCRIPTION_RENEWED",
    "entityType": "Subscription",
    "entityId": "s000007-0007-0000-0000-000000000000",
    "beforeJson": {
      "expiresAt": "2026-12-31T23:59:59Z"
    },
    "afterJson": {
      "expiresAt": "2023-12-31T23:59:59Z"
    }
  },
  {
    "id": "d000011-0011-0000-0000-000000000000",
    "createdAt": "2026-05-19T14:30:00Z",
    "actorId": "billing_admin@acme.com",
    "action": "SUBSCRIPTION_RENEWED",
    "entityType": "Subscription",
    "entityId": "s000009-0009-0000-0000-000000000000",
    "beforeJson": {
      "expiresAt": "2026-12-31T23:59:59Z"
    },
    "afterJson": {
      "expiresAt": "2023-12-31T23:59:59Z"
    }
  },
  {
    "id": "d000012-0012-0000-0000-000000000000",
    "createdAt": "2026-05-12T14:30:00Z",
    "actorId": "billing_admin@acme.com",
    "action": "SUBSCRIPTION_RENEWED",
    "entityType": "Subscription",
    "entityId": "s000011-0011-0000-0000-000000000000",
    "beforeJson": {
      "expiresAt": "2026-12-31T23:59:59Z"
    },
    "afterJson": {
      "expiresAt": "2027-12-12T23:59:59Z"
    }
  },
  {
    "id": "d000013-0013-0000-0000-000000000000",
    "createdAt": "2024-01-10T10:00:00Z",
    "actorId": "system",
    "action": "INVOICE_PAID",
    "entityType": "Invoice",
    "entityId": "a000002-0002-0000-0000-000000000000",
    "beforeJson": {
      "status": "PENDING"
    },
    "afterJson": {
      "status": "PAID",
      "paidAt": "2024-01-10T10:00:00Z"
    }
  },
  {
    "id": "d000014-0014-0000-0000-000000000000",
    "createdAt": null,
    "actorId": "system",
    "action": "INVOICE_PAID",
    "entityType": "Invoice",
    "entityId": "a000003-0003-0000-0000-000000000000",
    "beforeJson": {
      "status": "PENDING"
    },
    "afterJson": {
      "status": "PAID",
      "paidAt": null
    }
  },
  {
    "id": "d000015-0015-0000-0000-000000000000",
    "createdAt": "2024-01-10T10:00:00Z",
    "actorId": "system",
    "action": "INVOICE_PAID",
    "entityType": "Invoice",
    "entityId": "a000004-0004-0000-0000-000000000000",
    "beforeJson": {
      "status": "PENDING"
    },
    "afterJson": {
      "status": "PAID",
      "paidAt": "2024-01-10T10:00:00Z"
    }
  },
  {
    "id": "d000016-0016-0000-0000-000000000000",
    "createdAt": null,
    "actorId": "system",
    "action": "INVOICE_PAID",
    "entityType": "Invoice",
    "entityId": "a000005-0005-0000-0000-000000000000",
    "beforeJson": {
      "status": "PENDING"
    },
    "afterJson": {
      "status": "PAID",
      "paidAt": null
    }
  },
  {
    "id": "d000017-0017-0000-0000-000000000000",
    "createdAt": "2024-01-10T10:00:00Z",
    "actorId": "system",
    "action": "INVOICE_PAID",
    "entityType": "Invoice",
    "entityId": "a000006-0006-0000-0000-000000000000",
    "beforeJson": {
      "status": "PENDING"
    },
    "afterJson": {
      "status": "PAID",
      "paidAt": "2024-01-10T10:00:00Z"
    }
  },
  {
    "id": "d000018-0018-0000-0000-000000000000",
    "createdAt": null,
    "actorId": "system",
    "action": "INVOICE_PAID",
    "entityType": "Invoice",
    "entityId": "a000007-0007-0000-0000-000000000000",
    "beforeJson": {
      "status": "PENDING"
    },
    "afterJson": {
      "status": "PAID",
      "paidAt": null
    }
  },
  {
    "id": "d000019-0019-0000-0000-000000000000",
    "createdAt": "2024-01-10T10:00:00Z",
    "actorId": "system",
    "action": "INVOICE_PAID",
    "entityType": "Invoice",
    "entityId": "a000008-0008-0000-0000-000000000000",
    "beforeJson": {
      "status": "PENDING"
    },
    "afterJson": {
      "status": "PAID",
      "paidAt": "2024-01-10T10:00:00Z"
    }
  },
  {
    "id": "d000020-0020-0000-0000-000000000000",
    "createdAt": null,
    "actorId": "system",
    "action": "INVOICE_PAID",
    "entityType": "Invoice",
    "entityId": "a000009-0009-0000-0000-000000000000",
    "beforeJson": {
      "status": "PENDING"
    },
    "afterJson": {
      "status": "PAID",
      "paidAt": null
    }
  },
  {
    "id": "d000021-0021-0000-0000-000000000000",
    "createdAt": "2024-01-10T10:00:00Z",
    "actorId": "system",
    "action": "INVOICE_PAID",
    "entityType": "Invoice",
    "entityId": "a000010-0010-0000-0000-000000000000",
    "beforeJson": {
      "status": "PENDING"
    },
    "afterJson": {
      "status": "PAID",
      "paidAt": "2024-01-10T10:00:00Z"
    }
  },
  {
    "id": "d000022-0022-0000-0000-000000000000",
    "createdAt": null,
    "actorId": "system",
    "action": "INVOICE_PAID",
    "entityType": "Invoice",
    "entityId": "a000011-0011-0000-0000-000000000000",
    "beforeJson": {
      "status": "PENDING"
    },
    "afterJson": {
      "status": "PAID",
      "paidAt": null
    }
  },
  {
    "id": "d000023-0023-0000-0000-000000000000",
    "createdAt": "2024-01-10T10:00:00Z",
    "actorId": "system",
    "action": "INVOICE_PAID",
    "entityType": "Invoice",
    "entityId": "a000012-0012-0000-0000-000000000000",
    "beforeJson": {
      "status": "PENDING"
    },
    "afterJson": {
      "status": "PAID",
      "paidAt": "2024-01-10T10:00:00Z"
    }
  },
  {
    "id": "d000024-0024-0000-0000-000000000000",
    "createdAt": null,
    "actorId": "system",
    "action": "INVOICE_PAID",
    "entityType": "Invoice",
    "entityId": "a000013-0013-0000-0000-000000000000",
    "beforeJson": {
      "status": "PENDING"
    },
    "afterJson": {
      "status": "PAID",
      "paidAt": null
    }
  },
  {
    "id": "d000025-0025-0000-0000-000000000000",
    "createdAt": "2024-01-10T10:00:00Z",
    "actorId": "system",
    "action": "INVOICE_PAID",
    "entityType": "Invoice",
    "entityId": "a000014-0014-0000-0000-000000000000",
    "beforeJson": {
      "status": "PENDING"
    },
    "afterJson": {
      "status": "PAID",
      "paidAt": "2024-01-10T10:00:00Z"
    }
  },
  {
    "id": "d000026-0026-0000-0000-000000000000",
    "createdAt": "2024-01-10T10:00:00Z",
    "actorId": "system",
    "action": "INVOICE_PAID",
    "entityType": "Invoice",
    "entityId": "a000016-0016-0000-0000-000000000000",
    "beforeJson": {
      "status": "PENDING"
    },
    "afterJson": {
      "status": "PAID",
      "paidAt": "2024-01-10T10:00:00Z"
    }
  },
  {
    "id": "d000027-0027-0000-0000-000000000000",
    "createdAt": null,
    "actorId": "system",
    "action": "INVOICE_PAID",
    "entityType": "Invoice",
    "entityId": "a000017-0017-0000-0000-000000000000",
    "beforeJson": {
      "status": "PENDING"
    },
    "afterJson": {
      "status": "PAID",
      "paidAt": null
    }
  },
  {
    "id": "d000028-0028-0000-0000-000000000000",
    "createdAt": "2024-01-10T10:00:00Z",
    "actorId": "system",
    "action": "INVOICE_PAID",
    "entityType": "Invoice",
    "entityId": "a000018-0018-0000-0000-000000000000",
    "beforeJson": {
      "status": "PENDING"
    },
    "afterJson": {
      "status": "PAID",
      "paidAt": "2024-01-10T10:00:00Z"
    }
  },
  {
    "id": "d000029-0029-0000-0000-000000000000",
    "createdAt": "2024-01-10T10:00:00Z",
    "actorId": "system",
    "action": "INVOICE_PAID",
    "entityType": "Invoice",
    "entityId": "a000020-0020-0000-0000-000000000000",
    "beforeJson": {
      "status": "PENDING"
    },
    "afterJson": {
      "status": "PAID",
      "paidAt": "2024-01-10T10:00:00Z"
    }
  },
  {
    "id": "d000030-0030-0000-0000-000000000000",
    "createdAt": null,
    "actorId": "system",
    "action": "INVOICE_PAID",
    "entityType": "Invoice",
    "entityId": "a000021-0021-0000-0000-000000000000",
    "beforeJson": {
      "status": "PENDING"
    },
    "afterJson": {
      "status": "PAID",
      "paidAt": null
    }
  },
  {
    "id": "d000031-0031-0000-0000-000000000000",
    "createdAt": "2024-01-10T10:00:00Z",
    "actorId": "system",
    "action": "INVOICE_PAID",
    "entityType": "Invoice",
    "entityId": "a000022-0022-0000-0000-000000000000",
    "beforeJson": {
      "status": "PENDING"
    },
    "afterJson": {
      "status": "PAID",
      "paidAt": "2024-01-10T10:00:00Z"
    }
  },
  {
    "id": "d000032-0032-0000-0000-000000000000",
    "createdAt": "2025-06-01T10:00:00Z",
    "actorId": "super_admin@acme.com",
    "action": "LICENSE_KEY_REVOKED",
    "entityType": "LicenseKey",
    "entityId": "lk000003-0003-0000-0000-000000000000",
    "beforeJson": {
      "revokedAt": null
    },
    "afterJson": {
      "revokedAt": "2025-06-01T10:00:00Z"
    }
  },
  {
    "id": "d000033-0033-0000-0000-000000000000",
    "createdAt": "2025-06-01T10:00:00Z",
    "actorId": "super_admin@acme.com",
    "action": "LICENSE_KEY_REVOKED",
    "entityType": "LicenseKey",
    "entityId": "lk000006-0006-0000-0000-000000000000",
    "beforeJson": {
      "revokedAt": null
    },
    "afterJson": {
      "revokedAt": "2025-06-01T10:00:00Z"
    }
  },
  {
    "id": "d000034-0034-0000-0000-000000000000",
    "createdAt": "2025-06-01T10:00:00Z",
    "actorId": "super_admin@acme.com",
    "action": "LICENSE_KEY_REVOKED",
    "entityType": "LicenseKey",
    "entityId": "lk000009-0009-0000-0000-000000000000",
    "beforeJson": {
      "revokedAt": null
    },
    "afterJson": {
      "revokedAt": "2025-06-01T10:00:00Z"
    }
  },
  {
    "id": "d000035-0035-0000-0000-000000000000",
    "createdAt": "2025-06-01T10:00:00Z",
    "actorId": "super_admin@acme.com",
    "action": "LICENSE_KEY_REVOKED",
    "entityType": "LicenseKey",
    "entityId": "lk000012-0012-0000-0000-000000000000",
    "beforeJson": {
      "revokedAt": null
    },
    "afterJson": {
      "revokedAt": "2025-06-01T10:00:00Z"
    }
  },
  {
    "id": "d000036-0036-0000-0000-000000000000",
    "createdAt": "2025-06-01T10:00:00Z",
    "actorId": "super_admin@acme.com",
    "action": "LICENSE_KEY_REVOKED",
    "entityType": "LicenseKey",
    "entityId": "lk000015-0015-0000-0000-000000000000",
    "beforeJson": {
      "revokedAt": null
    },
    "afterJson": {
      "revokedAt": "2025-06-01T10:00:00Z"
    }
  },
  {
    "id": "d000037-0037-0000-0000-000000000000",
    "createdAt": "2025-06-01T10:00:00Z",
    "actorId": "super_admin@acme.com",
    "action": "LICENSE_KEY_REVOKED",
    "entityType": "LicenseKey",
    "entityId": "lk000018-0018-0000-0000-000000000000",
    "beforeJson": {
      "revokedAt": null
    },
    "afterJson": {
      "revokedAt": "2025-06-01T10:00:00Z"
    }
  },
  {
    "id": "d000038-0038-0000-0000-000000000000",
    "createdAt": "2025-06-01T10:00:00Z",
    "actorId": "super_admin@acme.com",
    "action": "LICENSE_KEY_REVOKED",
    "entityType": "LicenseKey",
    "entityId": "lk000021-0021-0000-0000-000000000000",
    "beforeJson": {
      "revokedAt": null
    },
    "afterJson": {
      "revokedAt": "2025-06-01T10:00:00Z"
    }
  },
  {
    "id": "d000039-0039-0000-0000-000000000000",
    "createdAt": "2025-06-01T10:00:00Z",
    "actorId": "super_admin@acme.com",
    "action": "LICENSE_KEY_REVOKED",
    "entityType": "LicenseKey",
    "entityId": "lk000024-0024-0000-0000-000000000000",
    "beforeJson": {
      "revokedAt": null
    },
    "afterJson": {
      "revokedAt": "2025-06-01T10:00:00Z"
    }
  },
  {
    "id": "d000040-0040-0000-0000-000000000000",
    "createdAt": "2025-06-01T10:00:00Z",
    "actorId": "super_admin@acme.com",
    "action": "LICENSE_KEY_REVOKED",
    "entityType": "LicenseKey",
    "entityId": "lk000027-0027-0000-0000-000000000000",
    "beforeJson": {
      "revokedAt": null
    },
    "afterJson": {
      "revokedAt": "2025-06-01T10:00:00Z"
    }
  },
  {
    "id": "d000041-0041-0000-0000-000000000000",
    "createdAt": "2025-06-01T10:00:00Z",
    "actorId": "super_admin@acme.com",
    "action": "LICENSE_KEY_REVOKED",
    "entityType": "LicenseKey",
    "entityId": "lk000030-0030-0000-0000-000000000000",
    "beforeJson": {
      "revokedAt": null
    },
    "afterJson": {
      "revokedAt": "2025-06-01T10:00:00Z"
    }
  },
  {
    "id": "d000042-0042-0000-0000-000000000000",
    "createdAt": "2025-06-01T10:00:00Z",
    "actorId": "super_admin@acme.com",
    "action": "LICENSE_KEY_REVOKED",
    "entityType": "LicenseKey",
    "entityId": "lk000031-0031-0000-0000-000000000000",
    "beforeJson": {
      "revokedAt": null
    },
    "afterJson": {
      "revokedAt": "2025-06-01T10:00:00Z"
    }
  },
  {
    "id": "d000043-0043-0000-0000-000000000000",
    "createdAt": "2025-06-01T10:00:00Z",
    "actorId": "super_admin@acme.com",
    "action": "LICENSE_KEY_REVOKED",
    "entityType": "LicenseKey",
    "entityId": "lk000032-0032-0000-0000-000000000000",
    "beforeJson": {
      "revokedAt": null
    },
    "afterJson": {
      "revokedAt": "2025-06-01T10:00:00Z"
    }
  },
  {
    "id": "d000044-0044-0000-0000-000000000000",
    "createdAt": "2025-06-01T10:00:00Z",
    "actorId": "super_admin@acme.com",
    "action": "LICENSE_KEY_REVOKED",
    "entityType": "LicenseKey",
    "entityId": "lk000033-0033-0000-0000-000000000000",
    "beforeJson": {
      "revokedAt": null
    },
    "afterJson": {
      "revokedAt": "2025-06-01T10:00:00Z"
    }
  }
];
const mockAddOnModules: AddOnModule[] = [
  {
    "id": "ao111111-1111-1111-1111-111111111111",
    "productId": "p1111111-1111-1111-1111-111111111111",
    "name": "Advanced Reporting",
    "slug": "adv-reporting",
    "priceAnnual": 1200
  },
  {
    "id": "ao222222-2222-2222-2222-222222222222",
    "productId": "p1111111-1111-1111-1111-111111111111",
    "name": "SSO Integration",
    "slug": "sso-integration",
    "priceAnnual": 2500
  },
  {
    "id": "ao333333-3333-3333-3333-333333333333",
    "productId": "p2222222-2222-2222-2222-222222222222",
    "name": "Priority Support",
    "slug": "priority-support",
    "priceAnnual": 5000
  },
  {
    "id": "ao444444-4444-4444-4444-444444444444",
    "productId": "p1111111-1111-1111-1111-111111111111",
    "name": "Data Export API",
    "slug": "data-export-api",
    "priceAnnual": 3000
  },
  {
    "id": "ao555555-5555-5555-5555-555555555555",
    "productId": "p3333333-3333-3333-3333-333333333333",
    "name": "DDoS Protection",
    "slug": "ddos-protection",
    "priceAnnual": 4000
  },
  {
    "id": "ao666666-6666-6666-6666-666666666666",
    "productId": "p4444444-4444-4444-4444-444444444444",
    "name": "Encryption Plus",
    "slug": "encryption-plus",
    "priceAnnual": 2000
  }
];
const mockSubscriptionAddOns: SubscriptionAddOn[] = [
  {
    "subscriptionId": "s000004-0004-0000-0000-000000000000",
    "addonId": "ao111111-1111-1111-1111-111111111111",
    "purchasedAt": "2025-02-01T00:00:00Z",
    "expiresAt": "2026-12-31T23:59:59Z"
  },
  {
    "subscriptionId": "s000006-0006-0000-0000-000000000000",
    "addonId": "ao111111-1111-1111-1111-111111111111",
    "purchasedAt": "2025-02-01T00:00:00Z",
    "expiresAt": "2026-12-31T23:59:59Z"
  }
];

export const handlers = [
  http.get('/api/customers', () => HttpResponse.json(mockCustomers)),
  http.get('/api/customers/:id', ({ params }) => {
    const customer = mockCustomers.find(c => c.id === params.id);
    return customer ? HttpResponse.json(customer) : new HttpResponse(null, { status: 404 });
  }),
  http.get('/api/customers/:id/subscriptions', ({ params }) => HttpResponse.json(mockSubscriptions.filter(s => s.customerId === params.id))),
  http.get('/api/customers/:id/seats', ({ params }) => {
    const subIds = mockSubscriptions.filter(s => s.customerId === params.id).map(s => s.id);
    return HttpResponse.json(mockSeats.filter(st => subIds.includes(st.subscriptionId)));
  }),
  http.get('/api/customers/:id/users', ({ params }) => HttpResponse.json(mockCustomerUsers.filter(u => u.customerId === params.id))),
  http.get('/api/customers/:id/invoices', ({ params }) => {
    const subIds = mockSubscriptions.filter(s => s.customerId === params.id).map(s => s.id);
    return HttpResponse.json(mockInvoices.filter(i => subIds.includes(i.subscriptionId)));
  }),
  http.get('/api/customers/:id/audit-logs', ({ params }) => {
    const subIds = mockSubscriptions.filter(s => s.customerId === params.id).map(s => s.id);
    const invIds = mockInvoices.filter(i => subIds.includes(i.subscriptionId)).map(i => i.id);
    const userIds = mockCustomerUsers.filter(u => u.customerId === params.id).map(u => u.id);
    const logs = mockAuditLogs.filter(log => 
      (log.entityType === 'Customer' && log.entityId === params.id) ||
      (log.entityType === 'Subscription' && subIds.includes(log.entityId)) ||
      (log.entityType === 'Invoice' && invIds.includes(log.entityId)) ||
      (log.entityType === 'CustomerUser' && userIds.includes(log.entityId))
    );
    return HttpResponse.json(logs);
  }),
  http.get('/api/billing/queue', () => HttpResponse.json(mockInvoices.filter(i => i.status === 'PENDING' || i.status === 'OVERDUE'))),
  http.get('/api/billing/all', () => HttpResponse.json(mockInvoices)),
  http.get('/api/products', () => HttpResponse.json(mockProducts)),
  http.get('/api/plans', () => HttpResponse.json(mockPlans)),
  http.get('/api/addons', () => HttpResponse.json(mockAddOnModules)),
  http.get('/api/subscription-addons', () => HttpResponse.json(mockSubscriptionAddOns)),
  http.get('/api/subscriptions', () => HttpResponse.json(mockSubscriptions)),
  http.get('/api/subscriptions/:id', ({ params }) => {
    const sub = mockSubscriptions.find(s => s.id === params.id);
    return sub ? HttpResponse.json(sub) : new HttpResponse(null, { status: 404 });
  }),
  http.get('/api/license-keys', () => HttpResponse.json(mockLicenseKeys)),
  http.get('/api/audit-logs', () => HttpResponse.json(mockAuditLogs)),
  http.get('/api/stats', () => {
    return HttpResponse.json({
      totalActiveSubscriptions: mockSubscriptions.filter(s => s.status === 'ACTIVE').length,
      invoicesAwaitingConfirmation: mockInvoices.filter(i => i.status === 'PENDING').length,
      overdueInvoices: mockInvoices.filter(i => i.status === 'OVERDUE').length,
      subscriptionsInGrace: mockSubscriptions.filter(s => s.status === 'GRACE').length,
      activeProductsCount: mockProducts.filter(p => p.status === 'ACTIVE').length,
      totalPlans: mockPlans.length,
      addOnsSold: mockSubscriptionAddOns.length,
      apiKeyRotationDue: 2, // Hardcoded or calculated
      newSubscriptions: 12,
      renewedSubscriptions: 180,
      churnedSubscriptions: mockSubscriptions.filter(s => s.status === 'CANCELLED' || s.status === 'EXPIRED').length,
      conversionRate: 94.2,
      totalCustomers: mockCustomers.length,
      expiredSuspended: mockCustomers.filter(c => c.status === 'SUSPENDED' || c.status === 'CLOSED').length,
      inGracePeriod: mockSubscriptions.filter(s => s.status === 'GRACE').length,
      newThisMonth: 3
    });
  }),
  http.get('/api/health', () => HttpResponse.json({ status: 'Operational', lastChecked: new Date().toISOString() })),
];
