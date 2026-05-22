import React, { useState, useEffect } from 'react';
import {
  IconReceipt, IconSearch, IconFilter, IconDownload, IconClock, IconCheck, IconAlertCircle, IconCopy
} from '@tabler/icons-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "shared-ui/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "shared-ui/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "shared-ui/components/ui/card";
import { Input } from "shared-ui/components/ui/input";
import { StatusBadge } from '../../components/shared/StatusBadge';
import { Invoice } from 'shared-domain/admin';
import { toast } from 'sonner';
import { useAuthStore } from '../../store/useAuthStore';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { Skeleton } from "shared-ui/components/ui/skeleton";
import { Badge } from "shared-ui/components/ui/badge";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export const BillingPage = () => {
  const { user } = useAuthStore();
  const [queue, setQueue] = useState<Invoice[]>([]);
  const [allInvoices, setAllInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  if (user?.role !== 'SUPER_ADMIN' && user?.role !== 'BILLING_ADMIN') {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white border border-dashed border-border-default rounded-xl">
        <IconAlertCircle size={48} className="text-red-300 mb-4" />
        <h3 className="text-sm font-semibold text-slate-900">Unauthorized Access</h3>
        <p className="text-xs text-slate-500 mt-1">You do not have permission to view billing information.</p>
      </div>
    );
  }

  useEffect(() => {
    Promise.all([
      fetch('/api/billing/queue').then(res => res.json()),
      fetch('/api/billing/all').then(res => res.json())
    ]).then(([queueData, allData]) => {
      setQueue(queueData);
      setAllInvoices(allData);
      setLoading(false);
    });
  }, []);

  const handleMarkPaid = (inv: Invoice) => {
    toast.success(`Invoice ${inv.invoiceNumber} marked as paid. Subscription activated.`);
    setQueue(prev => {
      const newQueue = prev.filter(i => i.id !== inv.id);
      window.dispatchEvent(new CustomEvent('billing-queue-updated', { detail: newQueue.length }));
      return newQueue;
    });
    setAllInvoices(prev => prev.map(i => i.id === inv.id ? { ...i, status: 'PAID' } : i));
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Reference number copied to clipboard');
  };

  const revenueData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May'],
    datasets: [
      {
        label: 'Collected ($)',
        data: [120000, 145000, 132000, 150000, 162000],
        backgroundColor: '#3B82F6',
        borderRadius: 4,
      },
      {
        label: 'Pending ($)',
        data: [5000, 8000, 4000, 12000, 25000],
        backgroundColor: '#FCD34D',
        borderRadius: 4,
      }
    ]
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-border-default shadow-sm bg-amber-50 border-amber-100 relative overflow-hidden">
          <div className="absolute right-0 top-0 opacity-10"><IconClock size={120} className="-mt-4 -mr-4 text-amber-500" /></div>
          <CardContent className="p-6 relative z-10">
            <h3 className="text-xs font-bold text-amber-600 uppercase tracking-widest mb-2">Awaiting Confirmation</h3>
            <div className="text-3xl font-black text-slate-900">{queue.length}</div>
            <p className="text-xs font-medium text-amber-700 mt-2">Bank transfers pending manual verification</p>
          </CardContent>
        </Card>
        <Card className="border-border-default shadow-sm bg-red-50 border-red-100 relative overflow-hidden">
          <div className="absolute right-0 top-0 opacity-10"><IconAlertCircle size={120} className="-mt-4 -mr-4 text-red-500" /></div>
          <CardContent className="p-6 relative z-10">
            <h3 className="text-xs font-bold text-red-600 uppercase tracking-widest mb-2">Overdue Invoices</h3>
            <div className="text-3xl font-black text-slate-900">4</div>
            <p className="text-xs font-medium text-red-700 mt-2">Requires immediate follow-up</p>
          </CardContent>
        </Card>
        <Card className="border-border-default shadow-sm bg-blue-50 border-blue-100 relative overflow-hidden">
          <div className="absolute right-0 top-0 opacity-10"><IconCheck size={120} className="-mt-4 -mr-4 text-brand-primary" /></div>
          <CardContent className="p-6 relative z-10">
            <h3 className="text-xs font-bold text-brand-primary uppercase tracking-widest mb-2">Revenue MTD</h3>
            <div className="text-3xl font-black text-slate-900">$162,000</div>
            <p className="text-xs font-medium text-blue-700 mt-2">+12% compared to last month</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Tabs defaultValue="queue" className="w-full">
            <TabsList className="w-full justify-start border-b border-slate-200 rounded-none h-12 bg-transparent p-0 mb-6 gap-2">
              <TabsTrigger value="queue" className="rounded-t-lg border-b-2 border-transparent data-[state=active]:border-b-brand-primary data-[active]:border-b-brand-primary data-[state=active]:bg-brand-light/60 data-[active]:bg-brand-light/60 bg-transparent py-3 px-4 font-bold text-xs uppercase tracking-widest text-slate-500 hover:text-slate-800 hover:bg-slate-50 data-[state=active]:text-brand-primary data-[active]:text-brand-primary data-[state=active]:font-black data-[active]:font-black transition-all shadow-none">
                Awaiting Confirmation {queue.length > 0 && <span className="ml-2 bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full text-[10px] font-bold">{queue.length}</span>}
              </TabsTrigger>
              <TabsTrigger value="all" className="rounded-t-lg border-b-2 border-transparent data-[state=active]:border-b-brand-primary data-[active]:border-b-brand-primary data-[state=active]:bg-brand-light/60 data-[active]:bg-brand-light/60 bg-transparent py-3 px-4 font-bold text-xs uppercase tracking-widest text-slate-500 hover:text-slate-800 hover:bg-slate-50 data-[state=active]:text-brand-primary data-[active]:text-brand-primary data-[state=active]:font-black data-[active]:font-black transition-all shadow-none">
                All Invoices
              </TabsTrigger>
            </TabsList>

            <TabsContent value="queue" className="space-y-4">
              {loading ? (
                <Skeleton className="h-64 w-full" />
              ) : queue.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 bg-white border border-dashed border-border-default rounded-xl">
                  <IconCheck size={48} className="text-green-300 mb-4" />
                  <h3 className="text-sm font-semibold text-slate-900">Queue is empty</h3>
                  <p className="text-xs text-slate-500 mt-1">All bank transfers have been processed.</p>
                </div>
              ) : (
                queue.map((inv) => (
                  <Card key={inv.id} className="border-border-default shadow-sm hover:shadow-md transition-shadow">
                    <CardContent className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex items-start gap-4">
                        <div className="h-10 w-10 bg-amber-50 rounded-full flex items-center justify-center text-amber-500 shrink-0">
                          <IconClock size={20} />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-mono text-xs font-bold text-brand-mid">{inv.invoiceNumber}</span>
                          </div>
                          <h3 className="text-base font-bold text-slate-900 font-mono text-xs">Sub: {inv.subscriptionId}</h3>
                          <div className="text-xs text-slate-500 mt-1 flex items-center gap-4">
                            <span>Due: {new Date(inv.dueDate).toLocaleDateString()}</span>
                          </div>
                          <div className="mt-3 flex items-center gap-2">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Bank Reference:</span>
                            <code className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-mono font-bold">{inv.paymentReferenceCode}</code>
                            <button onClick={() => copyToClipboard(inv.paymentReferenceCode || '')} className="text-slate-400 hover:text-brand-mid"><IconCopy size={14} /></button>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-3 shrink-0">
                        <div className="text-2xl font-black text-slate-900">${inv.amount.toLocaleString()}</div>
                        <button onClick={() => handleMarkPaid(inv)} className="btn-primary w-full shadow-sm active:scale-95 text-xs">
                          Confirm Payment
                        </button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>

            <TabsContent value="all">
              <Card className="border-border-default shadow-sm overflow-hidden bg-white">
                <Table>
                  <TableHeader className="bg-slate-50 uppercase tracking-wider text-[10px] font-bold">
                    <TableRow>
                      <TableHead>Invoice #</TableHead>
                      <TableHead>Subscription ID</TableHead>
                      <TableHead>Issue Date</TableHead>
                      <TableHead>Due Date</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {allInvoices.map((inv) => (
                      <TableRow key={inv.id} className="h-12 hover:bg-slate-50/50">
                        <TableCell className="font-mono text-[11px] font-bold text-brand-mid">{inv.invoiceNumber}</TableCell>
                        <TableCell className="font-bold text-slate-900 text-xs font-mono">{inv.subscriptionId}</TableCell>
                        <TableCell className="text-[11px] text-slate-500">{new Date(inv.issueDate).toLocaleDateString()}</TableCell>
                        <TableCell className="text-[11px] text-slate-500">{new Date(inv.dueDate).toLocaleDateString()}</TableCell>
                        <TableCell className="font-bold text-slate-900 text-xs">${inv.amount.toLocaleString()}</TableCell>
                        <TableCell><StatusBadge status={inv.status} /></TableCell>
                        <TableCell className="text-right">
                          <button className="p-1.5 text-slate-400 hover:text-brand-mid rounded transition-colors"><IconDownload size={14} /></button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        <div className="space-y-6">
          <Card className="border-border-default shadow-sm">
            <CardHeader className="pb-2 border-b border-border-default bg-slate-50/50">
              <CardTitle className="text-sm font-bold text-slate-700 uppercase tracking-wider">Revenue Forecast</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="h-64 w-full">
                <Bar
                  data={revenueData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                      x: { stacked: true, grid: { display: false } },
                      y: { stacked: true, grid: { color: '#F1F5F9' } }
                    }
                  }}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border-default shadow-sm">
            <CardHeader className="pb-2 border-b border-border-default bg-slate-50/50">
              <CardTitle className="text-sm font-bold text-slate-700 uppercase tracking-wider">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-2">
              <button className="w-full text-left px-4 py-3 rounded-lg border border-border-default hover:bg-slate-50 transition-colors text-sm font-semibold text-slate-700 flex items-center justify-between group">
                Generate Ad-hoc Invoice
                <IconReceipt size={16} className="text-slate-400 group-hover:text-brand-mid" />
              </button>
              <button className="w-full text-left px-4 py-3 rounded-lg border border-border-default hover:bg-slate-50 transition-colors text-sm font-semibold text-slate-700 flex items-center justify-between group">
                Export Monthly Report
                <IconDownload size={16} className="text-slate-400 group-hover:text-brand-mid" />
              </button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

const cn = (...classes: any[]) => classes.filter(Boolean).join(' ');
