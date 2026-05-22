import { http, HttpResponse } from 'msw';
import { Customer, CustomerUser, Invoice, AuditLog, Product, Subscription, Plan, User, Seat, AddOnModule, SubscriptionAddOn } from 'shared-domain/admin';

const mockCustomers: Customer[] = [
  { id: '11111111-1111-1111-1111-111111111111', name: 'Acme Ltd', email: 'billing@acme.com', country: 'United States', timezone: 'UTC-5', status: 'ACTIVE' },
  { id: '22222222-2222-2222-2222-222222222222', name: 'Stark Industries', email: 'payments@stark.com', country: 'United States', timezone: 'UTC-5', status: 'PENDING_VERIFICATION' },
  { id: '33333333-3333-3333-3333-333333333333', name: 'Wayne Ent', email: 'accounts@wayne.com', country: 'United States', timezone: 'UTC-5', status: 'SUSPENDED' },
  { id: '44444444-4444-4444-4444-444444444444', name: 'Globex Corp', email: 'admin@globex.com', country: 'Germany', timezone: 'UTC+1', status: 'CLOSED' },
  { id: '55555555-5555-5555-5555-555555555555', name: 'Umbrella Corp', email: 'admin@umbrella.com', country: 'UK', timezone: 'UTC+0', status: 'ACTIVE' },
  { id: '66666666-6666-6666-6666-666666666666', name: 'Cyberdyne', email: 'ai@cyberdyne.com', country: 'Japan', timezone: 'UTC+9', status: 'ACTIVE' }
];

const mockProducts: Product[] = [
  { id: 'p1111111-1111-1111-1111-111111111111', name: 'SFI Monitor', slug: 'sfi-monitor', version: '1.0', status: 'ACTIVE', renewalStrategy: 'EXTEND_IN_PLACE', heartbeatInterval: 5, offlineGraceWindow: 24 },
  { id: 'p2222222-2222-2222-2222-222222222222', name: 'Log Analyzer', slug: 'log-analyzer', version: '1.2', status: 'DEPRECATED', renewalStrategy: 'NEW_KEY_OVERLAP', heartbeatInterval: 15, offlineGraceWindow: 48 },
  { id: 'p3333333-3333-3333-3333-333333333333', name: 'Cloud Sentinel', slug: 'cloud-sentinel', version: '2.0', status: 'ACTIVE', renewalStrategy: 'EXTEND_IN_PLACE', heartbeatInterval: 10, offlineGraceWindow: 72 },
  { id: 'p4444444-4444-4444-4444-444444444444', name: 'DB Defender', slug: 'db-defender', version: '1.1', status: 'ACTIVE', renewalStrategy: 'NEW_KEY_OVERLAP', heartbeatInterval: 30, offlineGraceWindow: 24 }
];

const mockPlans: Plan[] = [
  { id: 'pl111111-1111-1111-1111-111111111111', productId: 'p1111111-1111-1111-1111-111111111111', name: 'SFI Monitor Enterprise', tier: 'ENTERPRISE', priceAnnual: 12000, currency: 'USD', seatMin: 10, seatMax: null, activeFlag: true },
  { id: 'pl222222-2222-2222-2222-222222222222', productId: 'p2222222-2222-2222-2222-222222222222', name: 'Log Analyzer Pro', tier: 'PRO', priceAnnual: 5000, currency: 'USD', seatMin: 1, seatMax: 50, activeFlag: true },
  { id: 'pl333333-3333-3333-3333-333333333333', productId: 'p3333333-3333-3333-3333-333333333333', name: 'Cloud Sentinel Standard', tier: 'STANDARD', priceAnnual: 8000, currency: 'USD', seatMin: 5, seatMax: 100, activeFlag: true },
  { id: 'pl444444-4444-4444-4444-444444444444', productId: 'p4444444-4444-4444-4444-444444444444', name: 'DB Defender Premium', tier: 'PREMIUM', priceAnnual: 15000, currency: 'USD', seatMin: 10, seatMax: null, activeFlag: true }
];

const mockSubscriptions: Subscription[] = [
  // Acme Ltd (ACTIVE) -> ACTIVE, EXPIRED, CANCELLED
  { id: 's1111111-1111-1111-1111-111111111111', customerId: '11111111-1111-1111-1111-111111111111', planId: 'pl111111-1111-1111-1111-111111111111', startsAt: '2025-01-01T00:00:00Z', expiresAt: '2026-12-31T23:59:59Z', graceUntil: null, status: 'ACTIVE', seatCount: 25 },
  { id: 's2222222-2222-2222-2222-222222222222', customerId: '11111111-1111-1111-1111-111111111111', planId: 'pl222222-2222-2222-2222-222222222222', startsAt: '2023-06-01T00:00:00Z', expiresAt: '2024-05-31T23:59:59Z', graceUntil: '2024-06-15T00:00:00Z', status: 'EXPIRED', seatCount: 10 },
  { id: 's3333333-3333-3333-3333-333333333333', customerId: '11111111-1111-1111-1111-111111111111', planId: 'pl333333-3333-3333-3333-333333333333', startsAt: '2024-01-01T00:00:00Z', expiresAt: '2024-12-31T23:59:59Z', graceUntil: null, status: 'CANCELLED', seatCount: 5 },
  
  // Umbrella Corp (ACTIVE) -> TRIAL, GRACE
  { id: 's5555555-5555-5555-5555-555555555555', customerId: '55555555-5555-5555-5555-555555555555', planId: 'pl333333-3333-3333-3333-333333333333', startsAt: '2026-05-01T00:00:00Z', expiresAt: '2026-05-15T23:59:59Z', graceUntil: null, status: 'TRIAL', seatCount: 10 },
  { id: 's6666666-6666-6666-6666-666666666666', customerId: '55555555-5555-5555-5555-555555555555', planId: 'pl444444-4444-4444-4444-444444444444', startsAt: '2025-05-01T00:00:00Z', expiresAt: '2026-04-30T23:59:59Z', graceUntil: '2026-05-15T23:59:59Z', status: 'GRACE', seatCount: 20 },

  // Cyberdyne (ACTIVE) -> PENDING_PAYMENT, SUSPENDED
  { id: 's7777777-7777-7777-7777-777777777777', customerId: '66666666-6666-6666-6666-666666666666', planId: 'pl111111-1111-1111-1111-111111111111', startsAt: '2026-05-10T00:00:00Z', expiresAt: '2027-05-09T23:59:59Z', graceUntil: null, status: 'PENDING_PAYMENT', seatCount: 50 },
  { id: 's8888888-8888-8888-8888-888888888888', customerId: '66666666-6666-6666-6666-666666666666', planId: 'pl222222-2222-2222-2222-222222222222', startsAt: '2025-10-01T00:00:00Z', expiresAt: '2026-09-30T23:59:59Z', graceUntil: null, status: 'SUSPENDED', seatCount: 15 }
];

const mockCustomerUsers: CustomerUser[] = [
  { id: 'cu111111-1111-1111-1111-111111111111', customerId: '11111111-1111-1111-1111-111111111111', email: 'alice@acme.com', name: 'Alice Freeman', status: 'ACTIVE' },
  { id: 'cu222222-2222-2222-2222-222222222222', customerId: '11111111-1111-1111-1111-111111111111', email: 'bob@acme.com', name: 'Bob Smith', status: 'ACTIVE' },
  { id: 'cu333333-3333-3333-3333-333333333333', customerId: '22222222-2222-2222-2222-222222222222', email: 'tony@stark.com', name: 'Tony Stark', status: 'ACTIVE' },
  { id: 'cu444444-4444-4444-4444-444444444444', customerId: '33333333-3333-3333-3333-333333333333', email: 'bruce@wayne.com', name: 'Bruce Wayne', status: 'ACTIVE' },
  { id: 'cu555555-5555-5555-5555-555555555555', customerId: '44444444-4444-4444-4444-444444444444', email: 'admin@globex.com', name: 'Globex Admin', status: 'ACTIVE' },
  { id: 'cu666666-6666-6666-6666-666666666666', customerId: '55555555-5555-5555-5555-555555555555', email: 'wesker@umbrella.com', name: 'Albert Wesker', status: 'ACTIVE' },
  { id: 'cu777777-7777-7777-7777-777777777777', customerId: '66666666-6666-6666-6666-666666666666', email: 't800@cyberdyne.com', name: 'T-800', status: 'ACTIVE' }
];

const mockSeats: Seat[] = [
  { id: 'st111111-1111-1111-1111-111111111111', subscriptionId: 's1111111-1111-1111-1111-111111111111', userId: 'cu111111-1111-1111-1111-111111111111', assignedAt: '2025-01-05T10:00:00Z' },
  { id: 'st222222-2222-2222-2222-222222222222', subscriptionId: 's1111111-1111-1111-1111-111111111111', userId: 'cu222222-2222-2222-2222-222222222222', assignedAt: '2025-06-10T14:30:00Z' },
  { id: 'st333333-3333-3333-3333-333333333333', subscriptionId: 's5555555-5555-5555-5555-555555555555', userId: 'cu666666-6666-6666-6666-666666666666', assignedAt: '2026-05-02T09:00:00Z' }
];

const mockInvoices: Invoice[] = [
  // Acme Ltd ACTIVE Sub
  { id: 'a1111111-1111-1111-1111-111111111111', subscriptionId: 's1111111-1111-1111-1111-111111111111', invoiceNumber: 'INV-2025-00101', issueDate: '2025-01-01', dueDate: '2025-01-15', amount: 12000, taxBreakdown: { 'VAT': 500 }, total: 12500, lineItems: [{ description: 'SFI Monitor Enterprise', quantity: 1, unitAmount: 12000, totalAmount: 12000 }], status: 'PAID', paidAt: '2025-01-10T10:00:00Z', paymentReferenceCode: 'PAY-111' },
  // Umbrella Corp GRACE Sub -> OVERDUE Invoice
  { id: 'a6666666-6666-6666-6666-666666666666', subscriptionId: 's6666666-6666-6666-6666-666666666666', invoiceNumber: 'INV-2026-00044', issueDate: '2026-04-15', dueDate: '2026-04-30', amount: 15000, taxBreakdown: { 'Sales Tax': 1000 }, total: 16000, lineItems: [{ description: 'DB Defender Premium', quantity: 1, unitAmount: 15000, totalAmount: 15000 }], status: 'OVERDUE', paidAt: null, paymentReferenceCode: null },
  // Cyberdyne PENDING_PAYMENT Sub -> PENDING Invoice
  { id: 'a7777777-7777-7777-7777-777777777777', subscriptionId: 's7777777-7777-7777-7777-777777777777', invoiceNumber: 'INV-2026-00045', issueDate: '2026-05-10', dueDate: '2026-05-24', amount: 12000, taxBreakdown: { 'VAT': 500 }, total: 12500, lineItems: [{ description: 'SFI Monitor Enterprise', quantity: 1, unitAmount: 12000, totalAmount: 12000 }], status: 'PENDING', paidAt: null, paymentReferenceCode: null }
];

const mockAuditLogs: AuditLog[] = [
  { id: 'd1111111-1111-1111-1111-111111111111', createdAt: '2026-05-08T09:41:23Z', actorId: 'u1111111-1111-1111-1111-111111111111', action: 'SUBSCRIPTION_STATE_CHANGED', entityType: 'Subscription', entityId: 's1111111-1111-1111-1111-111111111111', beforeJson: { status: 'GRACE', grace_until: '2026-05-10' }, afterJson: { status: 'ACTIVE', grace_until: null } },
  { id: 'd2222222-2222-2222-2222-222222222222', createdAt: '2026-05-08T08:30:11Z', actorId: 'SYSTEM', action: 'API_KEY_ROTATED', entityType: 'Product', entityId: 'p1111111-1111-1111-1111-111111111111', beforeJson: { key_preview: '...ABCD' }, afterJson: { key_preview: '...XYZ1' } }
];

const mockAddOnModules: AddOnModule[] = [
  { id: 'ao111111-1111-1111-1111-111111111111', productId: 'p1111111-1111-1111-1111-111111111111', name: 'Advanced Reporting', slug: 'adv-reporting', priceAnnual: 1200 },
  { id: 'ao222222-2222-2222-2222-222222222222', productId: 'p1111111-1111-1111-1111-111111111111', name: 'SSO Integration', slug: 'sso-integration', priceAnnual: 2500 },
  { id: 'ao333333-3333-3333-3333-333333333333', productId: 'p2222222-2222-2222-2222-222222222222', name: 'Priority Support', slug: 'priority-support', priceAnnual: 5000 },
  { id: 'ao444444-4444-4444-4444-444444444444', productId: 'p1111111-1111-1111-1111-111111111111', name: 'Data Export API', slug: 'data-export-api', priceAnnual: 3000 },
  { id: 'ao555555-5555-5555-5555-555555555555', productId: 'p3333333-3333-3333-3333-333333333333', name: 'DDoS Protection', slug: 'ddos-protection', priceAnnual: 4000 },
  { id: 'ao666666-6666-6666-6666-666666666666', productId: 'p4444444-4444-4444-4444-444444444444', name: 'Encryption Plus', slug: 'encryption-plus', priceAnnual: 2000 }
];

const mockSubscriptionAddOns: SubscriptionAddOn[] = [
  { subscriptionId: 's1111111-1111-1111-1111-111111111111', addonId: 'ao111111-1111-1111-1111-111111111111', purchasedAt: '2025-02-01T00:00:00Z', expiresAt: '2026-12-31T23:59:59Z' },
  { subscriptionId: 's1111111-1111-1111-1111-111111111111', addonId: 'ao222222-2222-2222-2222-222222222222', purchasedAt: '2025-03-01T00:00:00Z', expiresAt: '2026-12-31T23:59:59Z' },
  { subscriptionId: 's5555555-5555-5555-5555-555555555555', addonId: 'ao555555-5555-5555-5555-555555555555', purchasedAt: '2026-05-01T00:00:00Z', expiresAt: '2026-05-15T23:59:59Z' },
  { subscriptionId: 's6666666-6666-6666-6666-666666666666', addonId: 'ao666666-6666-6666-6666-666666666666', purchasedAt: '2025-05-01T00:00:00Z', expiresAt: '2026-04-30T23:59:59Z' }
];

export const handlers = [
  http.get('/api/customers', () => {
    return HttpResponse.json(mockCustomers);
  }),
  http.get('/api/customers/:id', ({ params }) => {
    const id = params.id;
    const customer = mockCustomers.find(c => c.id === id);
    if (!customer) return new HttpResponse(null, { status: 404 });
    return HttpResponse.json(customer);
  }),
  http.get('/api/customers/:id/subscriptions', ({ params }) => {
    const id = params.id;
    const subs = mockSubscriptions.filter(s => s.customerId === id);
    return HttpResponse.json(subs);
  }),
  http.get('/api/customers/:id/seats', ({ params }) => {
    const id = params.id;
    const subs = mockSubscriptions.filter(s => s.customerId === id);
    const subIds = subs.map(s => s.id);
    const seats = mockSeats.filter(st => subIds.includes(st.subscriptionId));
    return HttpResponse.json(seats);
  }),
  http.get('/api/customers/:id/users', ({ params }) => {
    const id = params.id;
    const users = mockCustomerUsers.filter(u => u.customerId === id);
    return HttpResponse.json(users);
  }),
  http.get('/api/customers/:id/invoices', ({ params }) => {
    const id = params.id;
    const subs = mockSubscriptions.filter(s => s.customerId === id);
    const subIds = subs.map(s => s.id);
    const invoices = mockInvoices.filter(i => subIds.includes(i.subscriptionId));
    return HttpResponse.json(invoices);
  }),
  http.get('/api/customers/:id/audit-logs', ({ params }) => {
    const id = params.id;
    // Map logs to customer via various entities for realism
    const subs = mockSubscriptions.filter(s => s.customerId === id);
    const subIds = subs.map(s => s.id);
    const invs = mockInvoices.filter(i => subIds.includes(i.subscriptionId));
    const invIds = invs.map(i => i.id);
    const users = mockCustomerUsers.filter(u => u.customerId === id);
    const userIds = users.map(u => u.id);
    
    const logs = mockAuditLogs.filter(log => {
      if (log.entityType === 'Customer' && log.entityId === id) return true;
      if (log.entityType === 'Subscription' && subIds.includes(log.entityId)) return true;
      if (log.entityType === 'Invoice' && invIds.includes(log.entityId)) return true;
      if (log.entityType === 'CustomerUser' && userIds.includes(log.entityId)) return true;
      return false;
    });
    return HttpResponse.json(logs);
  }),
  http.get('/api/billing/queue', () => {
    return HttpResponse.json(mockInvoices.filter(i => i.status === 'PENDING' || i.status === 'OVERDUE'));
  }),
  http.get('/api/billing/all', () => {
    return HttpResponse.json(mockInvoices);
  }),
  http.get('/api/products', () => {
    return HttpResponse.json(mockProducts);
  }),
  http.get('/api/plans', () => {
    return HttpResponse.json(mockPlans);
  }),
  http.get('/api/addons', () => {
    return HttpResponse.json(mockAddOnModules);
  }),
  http.get('/api/subscription-addons', () => {
    return HttpResponse.json(mockSubscriptionAddOns);
  }),
  http.get('/api/subscriptions', () => {
    return HttpResponse.json(mockSubscriptions);
  }),
  http.get('/api/subscriptions/:id', ({ params }) => {
    const sub = mockSubscriptions.find(s => s.id === params.id);
    if (!sub) return new HttpResponse(null, { status: 404 });
    return HttpResponse.json(sub);
  }),
  http.get('/api/audit-logs', () => {
    return HttpResponse.json(mockAuditLogs);
  }),
  http.get('/api/stats', () => {
    return HttpResponse.json({
      totalActiveSubscriptions: 1245,
      invoicesAwaitingConfirmation: 12,
      overdueInvoices: 5,
      subscriptionsInGrace: 8,
      activeProductsCount: 8,
      totalPlans: 24,
      addOnsSold: 412,
      apiKeyRotationDue: 2,
      newSubscriptions: 42,
      renewedSubscriptions: 180,
      churnedSubscriptions: 3,
      conversionRate: 94.2,
      totalCustomers: 890,
      expiredSuspended: 14,
      inGracePeriod: 8,
      newThisMonth: 12
    });
  }),
  http.get('/api/health', () => {
    return HttpResponse.json({ status: 'Operational', lastChecked: new Date().toISOString() });
  }),
];
