import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  IconArrowLeft, IconDownload, IconMail, IconAlertCircle, IconCheck, IconPrinter
} from '@tabler/icons-react';
import { Card, CardContent, CardHeader, CardTitle } from "shared-ui/components/ui/card";
import { StatusBadge } from '../../components/shared/StatusBadge';
import { useAuthStore } from '../../store/useAuthStore';
import { toast } from 'sonner';
import { Skeleton } from "shared-ui/components/ui/skeleton";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "shared-ui/components/ui/breadcrumb";
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export const InvoiceDetailPage = () => {
  const { invoiceId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [invoice, setInvoice] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const invoiceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // In a real app, we'd fetch by ID. Here we fetch all and find.
    fetch('/api/billing/all')
      .then(res => res.json())
      .then(data => {
        const inv = data.find((i: any) => i.id === invoiceId) || {
          id: invoiceId,
          subscriptionId: 'sub-xyz123',
          invoiceNumber: 'INV-2026-042',
          amount: 4500,
          total: 4500,
          issueDate: '2026-05-01',
          dueDate: '2026-05-15',
          status: 'PENDING',
          paymentReferenceCode: 'XJ9-882-MMP',
          taxBreakdown: { taxRate: 0, taxAmount: 0 },
          lineItems: [
            { description: 'SFI Monitor Enterprise - Annual Subscription', quantity: 1, unitAmount: 4500, totalAmount: 4500 }
          ]
        };
        // Normalize items if not present
        if (!inv.lineItems) {
          inv.lineItems = [{ description: 'SFI Monitor Enterprise - Software License', quantity: 1, unitAmount: inv.amount, totalAmount: inv.amount }];
        }
        setInvoice(inv);
        setLoading(false);
      });
  }, [invoiceId]);

  if (user?.role !== 'SUPER_ADMIN' && user?.role !== 'BILLING_ADMIN') {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white border border-dashed border-border-default rounded-xl">
         <IconAlertCircle size={48} className="text-red-300 mb-4" />
         <h3 className="text-sm font-semibold text-slate-900">Unauthorized Access</h3>
         <p className="text-xs text-slate-500 mt-1">You do not have permission to view invoice details.</p>
      </div>
    );
  }

  const handleDownloadPDF = async () => {
    if (!invoiceRef.current) return;
    toast.info('Generating PDF...', { id: 'pdf-gen' });
    try {
      const canvas = await html2canvas(invoiceRef.current, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`${invoice.invoiceNumber}.pdf`);
      toast.success('PDF downloaded successfully', { id: 'pdf-gen' });
    } catch (err) {
      toast.error('Failed to generate PDF', { id: 'pdf-gen' });
    }
  };

  if (loading) return <div className="p-8"><Skeleton className="h-8 w-64 mb-8" /><Skeleton className="h-64 w-full" /></div>;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header & Breadcrumbs */}
      <div className="space-y-4">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/admin/billing" className="flex items-center gap-1">Billing & Invoices</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{invoice.invoiceNumber}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/admin/billing')} className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 transition-colors border border-border-default bg-white">
              <IconArrowLeft size={20} />
            </button>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-slate-900">{invoice.invoiceNumber}</h1>
                <StatusBadge status={invoice.status} />
              </div>
              <p className="text-xs font-mono text-slate-400 font-bold mt-1 uppercase tracking-widest">Sub: {invoice.subscriptionId}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={handleDownloadPDF} className="px-4 py-2 border border-border-default bg-white hover:bg-slate-50 rounded-md text-sm font-semibold text-slate-700 transition-colors flex items-center gap-2 shadow-sm">
              <IconDownload size={16} /> Download
            </button>
            {invoice.status !== 'PAID' && (
              <button className="btn-primary flex items-center gap-2">
                <IconMail size={16} /> Send Reminder
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left Column: Rendered Invoice Document */}
        <div className="lg:col-span-2 flex justify-center bg-slate-100 p-8 rounded-xl border border-border-default overflow-x-auto shadow-inner">
           {/* The Document */}
           <div ref={invoiceRef} className="bg-white w-[210mm] min-h-[297mm] p-[20mm] shadow-md mx-auto text-slate-800">
              <div className="flex justify-between items-start mb-16">
                 <div>
                    <div className="text-3xl font-black tracking-tighter text-brand-primary mb-2">LES<span className="font-light text-slate-300">ADMIN</span></div>
                    <div className="text-xs text-slate-500 font-medium">Logistics Evaluation Systems Inc.</div>
                    <div className="text-xs text-slate-500">123 Tech Avenue, Suite 400</div>
                    <div className="text-xs text-slate-500">San Francisco, CA 94107</div>
                 </div>
                 <div className="text-right">
                    <div className="text-2xl font-bold text-slate-200 uppercase tracking-widest mb-2">Invoice</div>
                    <div className="text-sm font-bold text-slate-900 mb-1">{invoice.invoiceNumber}</div>
                    <div className="text-xs text-slate-500">Date: {invoice.issueDate}</div>
                    <div className="text-xs text-slate-500 font-semibold">Due Date: {invoice.dueDate}</div>
                 </div>
              </div>

              <div className="flex justify-between items-start mb-12">
                 <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">Billed To Subscription</div>
                    <div className="text-sm font-bold text-slate-900 font-mono">{invoice.subscriptionId}</div>
                 </div>
                 {invoice.paymentReferenceCode && (
                   <div className="text-right">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">Payment Reference</div>
                      <div className="text-sm font-mono font-bold bg-slate-50 p-2 border border-slate-200 rounded">{invoice.paymentReferenceCode}</div>
                   </div>
                 )}
              </div>

              <table className="w-full mb-12">
                 <thead>
                    <tr className="border-b-2 border-slate-900">
                       <th className="py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-900">Description</th>
                       <th className="py-3 text-center text-xs font-bold uppercase tracking-wider text-slate-900">Qty</th>
                       <th className="py-3 text-right text-xs font-bold uppercase tracking-wider text-slate-900">Unit Price</th>
                       <th className="py-3 text-right text-xs font-bold uppercase tracking-wider text-slate-900">Amount</th>
                    </tr>
                 </thead>
                 <tbody>
                    {invoice.lineItems.map((item: any, i: number) => (
                       <tr key={i} className="border-b border-slate-100">
                          <td className="py-4 text-sm text-slate-800 font-medium">{item.description}</td>
                          <td className="py-4 text-sm text-center text-slate-600">{item.quantity}</td>
                          <td className="py-4 text-sm text-right text-slate-600">${item.unitAmount.toLocaleString()}</td>
                          <td className="py-4 text-sm text-right text-slate-900 font-bold">${item.totalAmount.toLocaleString()}</td>
                       </tr>
                    ))}
                 </tbody>
              </table>

              <div className="flex justify-end mb-16">
                 <div className="w-64">
                    <div className="flex justify-between py-2 border-b border-slate-100">
                       <span className="text-xs font-bold text-slate-500 uppercase">Subtotal</span>
                       <span className="text-sm font-semibold text-slate-900">${invoice.amount.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-slate-100">
                       <span className="text-xs font-bold text-slate-500 uppercase">Tax</span>
                       <span className="text-sm font-semibold text-slate-900">$0.00</span>
                    </div>
                    <div className="flex justify-between py-4 border-b-2 border-slate-900">
                       <span className="text-sm font-bold text-slate-900 uppercase">Total Due</span>
                       <span className="text-lg font-black text-slate-900">${invoice.amount.toLocaleString()}</span>
                    </div>
                 </div>
              </div>

              <div className="pt-8 border-t border-slate-100 text-center">
                 <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Thank you for your business.</div>
                 <div className="text-[10px] text-slate-500">Please include the payment reference number with your bank transfer.</div>
              </div>
           </div>
        </div>

        {/* Right Column: Metadata Panel */}
        <div className="space-y-6">
           <Card className="border-border-default shadow-sm">
             <CardHeader className="pb-2 border-b border-border-default bg-slate-50/50">
               <CardTitle className="text-sm font-bold text-slate-700 uppercase tracking-wider">Invoice Details</CardTitle>
             </CardHeader>
             <CardContent className="p-6 space-y-6">
                <div className="space-y-1">
                   <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Amount</span>
                   <div className="text-3xl font-black text-slate-900">${invoice.amount.toLocaleString()}</div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Issue Date</span>
                      <div className="text-sm font-semibold text-slate-700">{invoice.issueDate}</div>
                   </div>
                   <div className="space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Due Date</span>
                      <div className="text-sm font-semibold text-slate-700">{invoice.dueDate}</div>
                   </div>
                </div>
                <div className="space-y-1">
                   <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Current Status</span>
                   <div><StatusBadge status={invoice.status} /></div>
                </div>
                {invoice.paymentReferenceCode && (
                   <div className="space-y-1 pt-4 border-t border-border-default">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Payment Reference</span>
                      <div className="text-xs font-mono font-bold bg-slate-50 p-2 rounded border border-border-default">{invoice.paymentReferenceCode}</div>
                   </div>
                )}
             </CardContent>
           </Card>
        </div>
      </div>
    </div>
  );
};
