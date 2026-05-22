import json

mockCustomers = [
  { "id": "11111111-1111-1111-1111-111111111111", "name": "Acme Ltd", "email": "billing@acme.com", "country": "United States", "timezone": "UTC-5", "status": "ACTIVE" },
  { "id": "22222222-2222-2222-2222-222222222222", "name": "Stark Industries", "email": "payments@stark.com", "country": "United States", "timezone": "UTC-5", "status": "PENDING_VERIFICATION" },
  { "id": "33333333-3333-3333-3333-333333333333", "name": "Wayne Ent", "email": "accounts@wayne.com", "country": "United States", "timezone": "UTC-5", "status": "SUSPENDED" },
  { "id": "44444444-4444-4444-4444-444444444444", "name": "Globex Corp", "email": "admin@globex.com", "country": "Germany", "timezone": "UTC+1", "status": "CLOSED" },
  { "id": "55555555-5555-5555-5555-555555555555", "name": "Umbrella Corp", "email": "admin@umbrella.com", "country": "UK", "timezone": "UTC+0", "status": "ACTIVE" },
  { "id": "66666666-6666-6666-6666-666666666666", "name": "Cyberdyne", "email": "ai@cyberdyne.com", "country": "Japan", "timezone": "UTC+9", "status": "ACTIVE" }
]

mockProducts = [
  { "id": "p1111111-1111-1111-1111-111111111111", "name": "SFI Monitor", "slug": "sfi-monitor", "version": "1.0", "status": "ACTIVE", "renewalStrategy": "EXTEND_IN_PLACE", "heartbeatInterval": 5, "offlineGraceWindow": 24 },
  { "id": "p2222222-2222-2222-2222-222222222222", "name": "Log Analyzer", "slug": "log-analyzer", "version": "1.2", "status": "DEPRECATED", "renewalStrategy": "NEW_KEY_OVERLAP", "heartbeatInterval": 15, "offlineGraceWindow": 48 },
  { "id": "p3333333-3333-3333-3333-333333333333", "name": "Cloud Sentinel", "slug": "cloud-sentinel", "version": "2.0", "status": "ACTIVE", "renewalStrategy": "EXTEND_IN_PLACE", "heartbeatInterval": 10, "offlineGraceWindow": 72 },
  { "id": "p4444444-4444-4444-4444-444444444444", "name": "DB Defender", "slug": "db-defender", "version": "1.1", "status": "ACTIVE", "renewalStrategy": "NEW_KEY_OVERLAP", "heartbeatInterval": 30, "offlineGraceWindow": 24 }
]

mockPlans = [
  { "id": "pl111111-1111-1111-1111-111111111111", "productId": "p1111111-1111-1111-1111-111111111111", "name": "SFI Monitor Enterprise", "tier": "ENTERPRISE", "priceAnnual": 12000, "currency": "USD", "seatMin": 10, "seatMax": None, "activeFlag": True },
  { "id": "pl222222-2222-2222-2222-222222222222", "productId": "p2222222-2222-2222-2222-222222222222", "name": "Log Analyzer Pro", "tier": "PRO", "priceAnnual": 5000, "currency": "USD", "seatMin": 1, "seatMax": 50, "activeFlag": True },
  { "id": "pl333333-3333-3333-3333-333333333333", "productId": "p3333333-3333-3333-3333-333333333333", "name": "Cloud Sentinel Standard", "tier": "STANDARD", "priceAnnual": 8000, "currency": "USD", "seatMin": 5, "seatMax": 100, "activeFlag": True },
  { "id": "pl444444-4444-4444-4444-444444444444", "productId": "p4444444-4444-4444-4444-444444444444", "name": "DB Defender Premium", "tier": "PREMIUM", "priceAnnual": 15000, "currency": "USD", "seatMin": 10, "seatMax": None, "activeFlag": True }
]

def generate_id(prefix, i):
  return f"{prefix}{str(i).zfill(6)}-{str(i).zfill(4)}-0000-0000-000000000000"

mockSubscriptions = []
mockCustomerUsers = []
mockSeats = []
mockLicenseKeys = []
mockInvoices = []

subCounter = 1
userCounter = 1
seatCounter = 1
keyCounter = 1
invCounter = 1

for customer in mockCustomers:
  if customer["status"] != "ACTIVE":
    mockCustomerUsers.append({ "id": generate_id('cu', userCounter), "customerId": customer["id"], "email": f"user@{customer['name'].replace(' ', '').lower()}.com", "name": f"{customer['name']} User", "status": "ACTIVE" })
    userCounter += 1
    continue
  
  subStatuses = ['ACTIVE', 'GRACE', 'EXPIRED', 'TRIAL', 'PENDING_PAYMENT', 'SUSPENDED', 'CANCELLED']
  numSubs = 3 + (userCounter % 2) # 3 or 4

  cUsers = []
  for u in range(5):
    uObj = { "id": generate_id('cu', userCounter), "customerId": customer["id"], "email": f"user{u}@{customer['name'].replace(' ', '').lower()}.com", "name": f"User {u} {customer['name']}", "status": "ACTIVE" }
    cUsers.append(uObj)
    mockCustomerUsers.append(uObj)
    userCounter += 1

  for s in range(numSubs):
    plan = mockPlans[s % len(mockPlans)]
    status = subStatuses[(subCounter + s) % len(subStatuses)]
    expiresAt = '2023-12-31T23:59:59Z' if status == 'EXPIRED' else '2026-12-31T23:59:59Z'
    sub = {
      "id": generate_id('s', subCounter),
      "customerId": customer["id"],
      "planId": plan["id"],
      "startsAt": '2023-01-01T00:00:00Z',
      "expiresAt": expiresAt,
      "graceUntil": '2026-12-31T23:59:59Z' if status == 'GRACE' else None,
      "status": status,
      "seatCount": plan["seatMin"] or 5
    }
    mockSubscriptions.append(sub)
    subCounter += 1

    invoice_status = 'PENDING' if status == 'PENDING_PAYMENT' else ('OVERDUE' if status == 'GRACE' else 'PAID')
    mockInvoices.append({
      "id": generate_id('a', invCounter),
      "subscriptionId": sub["id"],
      "invoiceNumber": f"INV-2025-{invCounter}",
      "issueDate": '2025-01-01',
      "dueDate": '2025-01-15',
      "amount": plan["priceAnnual"],
      "taxBreakdown": { 'VAT': 500 },
      "total": plan["priceAnnual"] + 500,
      "lineItems": [{ "description": plan["name"], "quantity": 1, "unitAmount": plan["priceAnnual"], "totalAmount": plan["priceAnnual"] }],
      "status": invoice_status,
      "paidAt": '2025-01-10T10:00:00Z' if invoice_status == 'PAID' else None,
      "paymentReferenceCode": 'PAY-111' if invoice_status == 'PAID' else None
    })
    invCounter += 1

    mockInvoices.append({
      "id": generate_id('a', invCounter),
      "subscriptionId": sub["id"],
      "invoiceNumber": f"INV-2024-{invCounter}",
      "issueDate": '2024-01-01',
      "dueDate": '2024-01-15',
      "amount": plan["priceAnnual"],
      "taxBreakdown": { 'VAT': 500 },
      "total": plan["priceAnnual"] + 500,
      "lineItems": [{ "description": plan["name"], "quantity": 1, "unitAmount": plan["priceAnnual"], "totalAmount": plan["priceAnnual"] }],
      "status": 'PAID',
      "paidAt": '2024-01-10T10:00:00Z',
      "paymentReferenceCode": 'PAY-110'
    })
    invCounter += 1

    for st in range(3):
      seat = {
        "id": generate_id('st', seatCounter),
        "subscriptionId": sub["id"],
        "userId": cUsers[st]["id"],
        "assignedAt": '2025-01-05T10:00:00Z'
      }
      mockSeats.append(seat)
      seatCounter += 1

      mockLicenseKeys.append({
        "id": generate_id('lk', keyCounter),
        "seatId": seat["id"],
        "issuedAt": '2025-01-06T10:00:00Z',
        "revokedAt": '2025-06-01T10:00:00Z' if (status == 'CANCELLED' or st == 2) else None
      })
      keyCounter += 1

mockAddOnModules = [
  { "id": "ao111111-1111-1111-1111-111111111111", "productId": "p1111111-1111-1111-1111-111111111111", "name": "Advanced Reporting", "slug": "adv-reporting", "priceAnnual": 1200 },
  { "id": "ao222222-2222-2222-2222-222222222222", "productId": "p1111111-1111-1111-1111-111111111111", "name": "SSO Integration", "slug": "sso-integration", "priceAnnual": 2500 },
  { "id": "ao333333-3333-3333-3333-333333333333", "productId": "p2222222-2222-2222-2222-222222222222", "name": "Priority Support", "slug": "priority-support", "priceAnnual": 5000 },
  { "id": "ao444444-4444-4444-4444-444444444444", "productId": "p1111111-1111-1111-1111-111111111111", "name": "Data Export API", "slug": "data-export-api", "priceAnnual": 3000 },
  { "id": "ao555555-5555-5555-5555-555555555555", "productId": "p3333333-3333-3333-3333-333333333333", "name": "DDoS Protection", "slug": "ddos-protection", "priceAnnual": 4000 },
  { "id": "ao666666-6666-6666-6666-666666666666", "productId": "p4444444-4444-4444-4444-444444444444", "name": "Encryption Plus", "slug": "encryption-plus", "priceAnnual": 2000 }
]

mockSubscriptionAddOns = []
for s in [sub for sub in mockSubscriptions if sub["status"] == 'ACTIVE']:
  mockSubscriptionAddOns.append({
    "subscriptionId": s["id"],
    "addonId": "ao111111-1111-1111-1111-111111111111",
    "purchasedAt": "2025-02-01T00:00:00Z",
    "expiresAt": "2026-12-31T23:59:59Z"
  })

mockAuditLogs = [
  { "id": "d1111111-1111-1111-1111-111111111111", "createdAt": "2026-05-08T09:41:23Z", "actorId": "u1111111-1111-1111-1111-111111111111", "action": "SUBSCRIPTION_STATE_CHANGED", "entityType": "Subscription", "entityId": mockSubscriptions[0]["id"] if mockSubscriptions else "s1", "beforeJson": { "status": "GRACE", "grace_until": "2026-05-10" }, "afterJson": { "status": "ACTIVE", "grace_until": None } },
]

ts_code = f"""import {{ http, HttpResponse }} from 'msw';
import {{ Customer, CustomerUser, Invoice, AuditLog, Product, Subscription, Plan, User, Seat, AddOnModule, SubscriptionAddOn, LicenseKey }} from 'shared-domain/admin';

const mockCustomers: Customer[] = {json.dumps(mockCustomers, indent=2)};
const mockProducts: Product[] = {json.dumps(mockProducts, indent=2)};
const mockPlans: Plan[] = {json.dumps(mockPlans, indent=2)};
const mockSubscriptions: Subscription[] = {json.dumps(mockSubscriptions, indent=2)};
const mockCustomerUsers: CustomerUser[] = {json.dumps(mockCustomerUsers, indent=2)};
const mockSeats: Seat[] = {json.dumps(mockSeats, indent=2)};
const mockLicenseKeys: LicenseKey[] = {json.dumps(mockLicenseKeys, indent=2)};
const mockInvoices: Invoice[] = {json.dumps(mockInvoices, indent=2)};
const mockAuditLogs: AuditLog[] = {json.dumps(mockAuditLogs, indent=2)};
const mockAddOnModules: AddOnModule[] = {json.dumps(mockAddOnModules, indent=2)};
const mockSubscriptionAddOns: SubscriptionAddOn[] = {json.dumps(mockSubscriptionAddOns, indent=2)};

export const handlers = [
  http.get('/api/customers', () => HttpResponse.json(mockCustomers)),
  http.get('/api/customers/:id', ({{ params }}) => {{
    const customer = mockCustomers.find(c => c.id === params.id);
    return customer ? HttpResponse.json(customer) : new HttpResponse(null, {{ status: 404 }});
  }}),
  http.get('/api/customers/:id/subscriptions', ({{ params }}) => HttpResponse.json(mockSubscriptions.filter(s => s.customerId === params.id))),
  http.get('/api/customers/:id/seats', ({{ params }}) => {{
    const subIds = mockSubscriptions.filter(s => s.customerId === params.id).map(s => s.id);
    return HttpResponse.json(mockSeats.filter(st => subIds.includes(st.subscriptionId)));
  }}),
  http.get('/api/customers/:id/users', ({{ params }}) => HttpResponse.json(mockCustomerUsers.filter(u => u.customerId === params.id))),
  http.get('/api/customers/:id/invoices', ({{ params }}) => {{
    const subIds = mockSubscriptions.filter(s => s.customerId === params.id).map(s => s.id);
    return HttpResponse.json(mockInvoices.filter(i => subIds.includes(i.subscriptionId)));
  }}),
  http.get('/api/customers/:id/audit-logs', ({{ params }}) => {{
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
  }}),
  http.get('/api/billing/queue', () => HttpResponse.json(mockInvoices.filter(i => i.status === 'PENDING' || i.status === 'OVERDUE'))),
  http.get('/api/billing/all', () => HttpResponse.json(mockInvoices)),
  http.get('/api/products', () => HttpResponse.json(mockProducts)),
  http.get('/api/plans', () => HttpResponse.json(mockPlans)),
  http.get('/api/addons', () => HttpResponse.json(mockAddOnModules)),
  http.get('/api/subscription-addons', () => HttpResponse.json(mockSubscriptionAddOns)),
  http.get('/api/subscriptions', () => HttpResponse.json(mockSubscriptions)),
  http.get('/api/subscriptions/:id', ({{ params }}) => {{
    const sub = mockSubscriptions.find(s => s.id === params.id);
    return sub ? HttpResponse.json(sub) : new HttpResponse(null, {{ status: 404 }});
  }}),
  http.get('/api/license-keys', () => HttpResponse.json(mockLicenseKeys)),
  http.get('/api/audit-logs', () => HttpResponse.json(mockAuditLogs)),
  http.get('/api/stats', () => {{
    return HttpResponse.json({{
      totalActiveSubscriptions: mockSubscriptions.filter(s => s.status === 'ACTIVE').length,
      invoicesAwaitingConfirmation: mockInvoices.filter(i => i.status === 'PENDING').length,
      overdueInvoices: mockInvoices.filter(i => i.status === 'OVERDUE').length,
      subscriptionsInGrace: mockSubscriptions.filter(s => s.status === 'GRACE').length,
      activeProductsCount: mockProducts.filter(p => p.status === 'ACTIVE').length,
      totalPlans: mockPlans.length,
      addOnsSold: mockSubscriptionAddOns.length,
      apiKeyRotationDue: 2, 
      newSubscriptions: 12,
      renewedSubscriptions: 180,
      churnedSubscriptions: mockSubscriptions.filter(s => s.status === 'CANCELLED' || s.status === 'EXPIRED').length,
      conversionRate: 94.2,
      totalCustomers: mockCustomers.length,
      expiredSuspended: mockCustomers.filter(c => c.status === 'SUSPENDED' || c.status === 'CLOSED').length,
      inGracePeriod: mockSubscriptions.filter(s => s.status === 'GRACE').length,
      newThisMonth: 3
    }});
  }}),
  http.get('/api/health', () => HttpResponse.json({{ status: 'Operational', lastChecked: new Date().toISOString() }})),
];
"""

with open('src/mocks/handlers.ts', 'w') as f:
  f.write(ts_code)
