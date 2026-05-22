export type InvoiceStatus = 'PENDING' | 'PAID' | 'OVERDUE'; 

export type PaymentEventType =
| "charge.succeeded"
| "charge.failed"
| "payment_intent.payment_failed"
| "customer.subscription.deleted"; 

export interface Invoice {
  id: string;
  subscriptionId: string;
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  amount: number;
  taxBreakdown: Record<string, number>; // JSON structured tax data 
  total: number;
  lineItems: InvoiceLineItem[];
  status: InvoiceStatus;
  paidAt: string | null;
  paymentReferenceCode: string | null;
}

export interface InvoiceLineItem {
  description: string;
  quantity: number;
  unitAmount: number;
  totalAmount: number;
} 

export interface PaymentEvent {
  id: string;
  invoiceId: string;
  amount: number;
  gatewayRef: string;
  eventType: PaymentEventType;
  occurredAt: string;
}
