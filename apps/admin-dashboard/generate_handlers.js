import fs from 'fs';

const generateData = () => {
  const mockCustomers = [
    { id: '11111111-1111-1111-1111-111111111111', name: 'Acme Ltd', email: 'billing@acme.com', country: 'United States', timezone: 'UTC-5', status: 'ACTIVE' },
    { id: '22222222-2222-2222-2222-222222222222', name: 'Stark Industries', email: 'payments@stark.com', country: 'United States', timezone: 'UTC-5', status: 'PENDING_VERIFICATION' },
    { id: '33333333-3333-3333-3333-333333333333', name: 'Wayne Ent', email: 'accounts@wayne.com', country: 'United States', timezone: 'UTC-5', status: 'SUSPENDED' },
    { id: '44444444-4444-4444-4444-444444444444', name: 'Globex Corp', email: 'admin@globex.com', country: 'Germany', timezone: 'UTC+1', status: 'CLOSED' },
    { id: '55555555-5555-5555-5555-555555555555', name: 'Umbrella Corp', email: 'admin@umbrella.com', country: 'UK', timezone: 'UTC+0', status: 'ACTIVE' },
    { id: '66666666-6666-6666-6666-666666666666', name: 'Cyberdyne', email: 'ai@cyberdyne.com', country: 'Japan', timezone: 'UTC+9', status: 'ACTIVE' }
  ];

  const mockProducts = [
    { id: 'p1111111-1111-1111-1111-111111111111', name: 'SFI Monitor', slug: 'sfi-monitor', version: '1.0', status: 'ACTIVE', renewalStrategy: 'EXTEND_IN_PLACE', heartbeatInterval: 5, offlineGraceWindow: 24 },
    { id: 'p2222222-2222-2222-2222-222222222222', name: 'Log Analyzer', slug: 'log-analyzer', version: '1.2', status: 'DEPRECATED', renewalStrategy: 'NEW_KEY_OVERLAP', heartbeatInterval: 15, offlineGraceWindow: 48 },
    { id: 'p3333333-3333-3333-3333-333333333333', name: 'Cloud Sentinel', slug: 'cloud-sentinel', version: '2.0', status: 'ACTIVE', renewalStrategy: 'EXTEND_IN_PLACE', heartbeatInterval: 10, offlineGraceWindow: 72 },
    { id: 'p4444444-4444-4444-4444-444444444444', name: 'DB Defender', slug: 'db-defender', version: '1.1', status: 'ACTIVE', renewalStrategy: 'NEW_KEY_OVERLAP', heartbeatInterval: 30, offlineGraceWindow: 24 }
  ];

  const mockPlans = [
    { id: 'pl111111-1111-1111-1111-111111111111', productId: 'p1111111-1111-1111-1111-111111111111', name: 'SFI Monitor Enterprise', tier: 'ENTERPRISE', priceAnnual: 12000, currency: 'USD', seatMin: 10, seatMax: null, activeFlag: true },
    { id: 'pl222222-2222-2222-2222-222222222222', productId: 'p2222222-2222-2222-2222-222222222222', name: 'Log Analyzer Pro', tier: 'PRO', priceAnnual: 5000, currency: 'USD', seatMin: 1, seatMax: 50, activeFlag: true },
    { id: 'pl333333-3333-3333-3333-333333333333', productId: 'p3333333-3333-3333-3333-333333333333', name: 'Cloud Sentinel Standard', tier: 'STANDARD', priceAnnual: 8000, currency: 'USD', seatMin: 5, seatMax: 100, activeFlag: true },
    { id: 'pl444444-4444-4444-4444-444444444444', productId: 'p4444444-4444-4444-4444-444444444444', name: 'DB Defender Premium', tier: 'PREMIUM', priceAnnual: 15000, currency: 'USD', seatMin: 10, seatMax: null, activeFlag: true }
  ];

  const generateId = (prefix, i) => `${prefix}${i.toString().padStart(6, '0')}-${i.toString().padStart(4, '0')}-0000-0000-000000000000`;

  const mockSubscriptions = [];
  const mockCustomerUsers = [];
  const mockSeats = [];
  const mockLicenseKeys = [];
  const mockInvoices = [];

  let subCounter = 1;
  let userCounter = 1;
  let seatCounter = 1;
  let keyCounter = 1;
  let invCounter = 1;

  mockCustomers.forEach((customer) => {
    if (customer.status !== 'ACTIVE') {
      // Add a couple of users just so they have some data
      mockCustomerUsers.push({ id: generateId('cu', userCounter++), customerId: customer.id, email: `user@${customer.name.replace(' ', '').toLowerCase()}.com`, name: `${customer.name} User`, status: 'ACTIVE' });
      return;
    }

    // ACTIVE customers get 3 to 4 subscriptions
    const subStatuses = ['ACTIVE', 'GRACE', 'EXPIRED', 'TRIAL', 'PENDING_PAYMENT', 'SUSPENDED', 'CANCELLED'];
    const numSubs = 3 + (userCounter % 2); // 3 or 4
    
    const cUsers = [];
    for (let u = 0; u < 5; u++) {
      const uObj = { id: generateId('cu', userCounter++), customerId: customer.id, email: `user${u}@${customer.name.replace(' ', '').toLowerCase()}.com`, name: `User ${u} ${customer.name}`, status: 'ACTIVE' };
      cUsers.push(uObj);
      mockCustomerUsers.push(uObj);
    }

    for (let s = 0; s < numSubs; s++) {
      const plan = mockPlans[s % mockPlans.length];
      const status = subStatuses[(subCounter + s) % subStatuses.length];
      
      const month = String((subCounter % 12) + 1).padStart(2, '0');
      const day = String((subCounter % 28) + 1).padStart(2, '0');
      const expiresAt = status === 'EXPIRED' ? '2023-12-31T23:59:59Z' : `2027-${month}-${day}T23:59:59Z`;
      
      const sub = {
        id: generateId('s', subCounter++),
        customerId: customer.id,
        planId: plan.id,
        startsAt: '2023-01-01T00:00:00Z',
        expiresAt: expiresAt,
        graceUntil: status === 'GRACE' ? `2027-${month}-${day}T23:59:59Z` : null,
        status: status,
        seatCount: plan.seatMin || 5
      };
      mockSubscriptions.push(sub);

      // Invoices
      mockInvoices.push({
        id: generateId('a', invCounter++),
        subscriptionId: sub.id,
        invoiceNumber: `INV-2025-${invCounter}`,
        issueDate: '2025-01-01',
        dueDate: '2025-01-15',
        amount: plan.priceAnnual,
        taxBreakdown: { 'VAT': 500 },
        total: plan.priceAnnual + 500,
        lineItems: [{ description: plan.name, quantity: 1, unitAmount: plan.priceAnnual, totalAmount: plan.priceAnnual }],
        status: status === 'PENDING_PAYMENT' ? 'PENDING' : (status === 'GRACE' ? 'OVERDUE' : 'PAID'),
        paidAt: status === 'PAID' ? '2025-01-10T10:00:00Z' : null,
        paymentReferenceCode: status === 'PAID' ? 'PAY-111' : null
      });
      // Add a couple historical invoices
      mockInvoices.push({
        id: generateId('a', invCounter++),
        subscriptionId: sub.id,
        invoiceNumber: `INV-2024-${invCounter}`,
        issueDate: '2024-01-01',
        dueDate: '2024-01-15',
        amount: plan.priceAnnual,
        taxBreakdown: { 'VAT': 500 },
        total: plan.priceAnnual + 500,
        lineItems: [{ description: plan.name, quantity: 1, unitAmount: plan.priceAnnual, totalAmount: plan.priceAnnual }],
        status: 'PAID',
        paidAt: '2024-01-10T10:00:00Z',
        paymentReferenceCode: 'PAY-110'
      });

      // Seats and License Keys
      for (let st = 0; st < 3; st++) {
        const seat = {
          id: generateId('st', seatCounter++),
          subscriptionId: sub.id,
          userId: cUsers[st].id,
          assignedAt: '2025-01-05T10:00:00Z'
        };
        mockSeats.push(seat);

        mockLicenseKeys.push({
          id: generateId('lk', keyCounter++),
          seatId: seat.id,
          issuedAt: '2025-01-06T10:00:00Z',
          revokedAt: (status === 'CANCELLED' || st === 2) ? '2025-06-01T10:00:00Z' : null 
        });
      }
    }
  });

  const mockAddOnModules = [
    { id: 'ao111111-1111-1111-1111-111111111111', productId: 'p1111111-1111-1111-1111-111111111111', name: 'Advanced Reporting', slug: 'adv-reporting', priceAnnual: 1200 },
    { id: 'ao222222-2222-2222-2222-222222222222', productId: 'p1111111-1111-1111-1111-111111111111', name: 'SSO Integration', slug: 'sso-integration', priceAnnual: 2500 },
    { id: 'ao333333-3333-3333-3333-333333333333', productId: 'p2222222-2222-2222-2222-222222222222', name: 'Priority Support', slug: 'priority-support', priceAnnual: 5000 },
    { id: 'ao444444-4444-4444-4444-444444444444', productId: 'p1111111-1111-1111-1111-111111111111', name: 'Data Export API', slug: 'data-export-api', priceAnnual: 3000 },
    { id: 'ao555555-5555-5555-5555-555555555555', productId: 'p3333333-3333-3333-3333-333333333333', name: 'DDoS Protection', slug: 'ddos-protection', priceAnnual: 4000 },
    { id: 'ao666666-6666-6666-6666-666666666666', productId: 'p4444444-4444-4444-4444-444444444444', name: 'Encryption Plus', slug: 'encryption-plus', priceAnnual: 2000 }
  ];

  const mockSubscriptionAddOns = [];
  mockSubscriptions.filter(s => s.status === 'ACTIVE').forEach(s => {
    mockSubscriptionAddOns.push({
      subscriptionId: s.id,
      addonId: 'ao111111-1111-1111-1111-111111111111',
      purchasedAt: '2025-02-01T00:00:00Z',
      expiresAt: '2026-12-31T23:59:59Z'
    });
  });

  const mockAuditLogs = [];
  let auditCounter = 1;

  // Generate some realistic audit logs based on the subscriptions and customers
  mockCustomers.forEach((customer, i) => {
    mockAuditLogs.push({
      id: generateId('d', auditCounter++),
      createdAt: `2026-05-0${(i % 9) + 1}T10:00:00Z`,
      actorId: 'admin@acme.com',
      action: 'CUSTOMER_CREATED',
      entityType: 'Customer',
      entityId: customer.id,
      beforeJson: null,
      afterJson: { status: 'ACTIVE' }
    });
  });

  mockSubscriptions.forEach((sub, i) => {
    if (i % 2 === 0) {
      mockAuditLogs.push({
        id: generateId('d', auditCounter++),
        createdAt: `2026-05-1${(i % 9) + 1}T14:30:00Z`,
        actorId: 'billing_admin@acme.com',
        action: 'SUBSCRIPTION_RENEWED',
        entityType: 'Subscription',
        entityId: sub.id,
        beforeJson: { expiresAt: '2026-12-31T23:59:59Z' },
        afterJson: { expiresAt: sub.expiresAt }
      });
    }
  });

  mockInvoices.forEach((inv, i) => {
    if (inv.status === 'PAID') {
      mockAuditLogs.push({
        id: generateId('d', auditCounter++),
        createdAt: inv.paidAt,
        actorId: 'system',
        action: 'INVOICE_PAID',
        entityType: 'Invoice',
        entityId: inv.id,
        beforeJson: { status: 'PENDING' },
        afterJson: { status: 'PAID', paidAt: inv.paidAt }
      });
    }
  });

  mockLicenseKeys.forEach((lk, i) => {
    if (lk.revokedAt) {
      mockAuditLogs.push({
        id: generateId('d', auditCounter++),
        createdAt: lk.revokedAt,
        actorId: 'super_admin@acme.com',
        action: 'LICENSE_KEY_REVOKED',
        entityType: 'LicenseKey',
        entityId: lk.id,
        beforeJson: { revokedAt: null },
        afterJson: { revokedAt: lk.revokedAt }
      });
    }
  });

  const fileContent = `import { http, HttpResponse } from 'msw';
import { Customer, CustomerUser, Invoice, AuditLog, Product, Subscription, Plan, User, Seat, AddOnModule, SubscriptionAddOn, LicenseKey } from 'shared-domain/admin';

const mockCustomers: Customer[] = ${JSON.stringify(mockCustomers, null, 2)};
const mockProducts: Product[] = ${JSON.stringify(mockProducts, null, 2)};
const mockPlans: Plan[] = ${JSON.stringify(mockPlans, null, 2)};
const mockSubscriptions: Subscription[] = ${JSON.stringify(mockSubscriptions, null, 2)};
const mockCustomerUsers: CustomerUser[] = ${JSON.stringify(mockCustomerUsers, null, 2)};
const mockSeats: Seat[] = ${JSON.stringify(mockSeats, null, 2)};
const mockLicenseKeys: LicenseKey[] = ${JSON.stringify(mockLicenseKeys, null, 2)};
const mockInvoices: Invoice[] = ${JSON.stringify(mockInvoices, null, 2)};
const mockAuditLogs: AuditLog[] = ${JSON.stringify(mockAuditLogs, null, 2)};
const mockAddOnModules: AddOnModule[] = ${JSON.stringify(mockAddOnModules, null, 2)};
const mockSubscriptionAddOns: SubscriptionAddOn[] = ${JSON.stringify(mockSubscriptionAddOns, null, 2)};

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
`;

  fs.writeFileSync('src/mocks/handlers.ts', fileContent);
};

generateData();
