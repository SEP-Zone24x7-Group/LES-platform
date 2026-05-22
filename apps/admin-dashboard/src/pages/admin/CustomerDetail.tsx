import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  IconArrowLeft, IconUsers, IconLayoutDashboard,
  IconEdit, IconAlertCircle, IconSettings, IconDownload,
  IconPackage, IconUserMinus, IconSearch, IconChevronDown, IconRotate
} from '@tabler/icons-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "shared-ui/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "shared-ui/components/ui/card";
import { StatusBadge } from '../../components/shared/StatusBadge';
import { cn } from '../../lib/utils';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "shared-ui/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "shared-ui/components/ui/dropdown-menu";
import { useAuthStore } from '../../store/useAuthStore';
import { Skeleton } from "shared-ui/components/ui/skeleton";
import { Customer, Invoice, AuditLog, Subscription, Plan, Product, Seat, CustomerUser, AddOnModule, SubscriptionAddOn } from 'shared-domain/admin';

export const CustomerDetailPage = () => {
  const { orgId } = useParams();
  const id = orgId || '';
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [seats, setSeats] = useState<Seat[]>([]);
  const [customerUsers, setCustomerUsers] = useState<CustomerUser[]>([]);
  const [addOns, setAddOns] = useState<AddOnModule[]>([]);
  const [subscriptionAddOns, setSubscriptionAddOns] = useState<SubscriptionAddOn[]>([]);
  const [licenseKeys, setLicenseKeys] = useState<any[]>([]);
  
  const [subSearch, setSubSearch] = useState('');
  const [subStatusFilter, setSubStatusFilter] = useState('ALL');
  const [subSortOrder, setSubSortOrder] = useState<'ASC' | 'DESC'>('ASC');
  const [seatSearch, setSeatSearch] = useState('');
  const [invoiceSearch, setInvoiceSearch] = useState('');
  const [auditSearch, setAuditSearch] = useState('');

  const [loading, setLoading] = useState(true);

  // Drawer state
  const [isOverrideOpen, setIsOverrideOpen] = useState(false);
  
  // Seat expansion state
  const [expandedSeatId, setExpandedSeatId] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      fetch(`/api/customers/${id}`).then(res => res.json().catch(() => null)),
      fetch(`/api/customers/${id}/invoices`).then(res => res.json()),
      fetch(`/api/customers/${id}/audit-logs`).then(res => res.json()),
      fetch(`/api/customers/${id}/subscriptions`).then(res => res.json()),
      fetch(`/api/customers/${id}/seats`).then(res => res.json()),
      fetch(`/api/customers/${id}/users`).then(res => res.json()),
      fetch('/api/products').then(res => res.json().catch(() => [])),
      fetch('/api/plans').then(res => res.json().catch(() => [])),
      fetch('/api/addons').then(res => res.json().catch(() => [])),
      fetch('/api/subscription-addons').then(res => res.json().catch(() => [])),
      fetch('/api/license-keys').then(res => res.json().catch(() => []))
    ]).then(([customerData, invoicesData, auditData, subsData, seatsData, usersData, productsData, plansData, addOnsData, subAddOnsData, lkData]) => {
      setCustomer(customerData || {
        id: id || '11111111-1111-1111-1111-111111111111',
        name: 'Acme Ltd',
        email: 'billing@acme.com',
        country: 'United States',
        timezone: 'UTC-5',
        status: 'ACTIVE'
      });
      setInvoices(invoicesData);
      setAuditLogs(auditData);
      setSubscriptions(subsData);
      setSeats(seatsData);
      setCustomerUsers(usersData);
      setProducts(productsData);
      setPlans(plansData);
      setAddOns(addOnsData);
      setSubscriptionAddOns(subAddOnsData);
      setLicenseKeys(lkData || []);
      setLoading(false);
    });
  }, [id]);

  const handleToggleRevoke = (e: React.MouseEvent, seatId: string, currentStatus: string) => {
    e.stopPropagation();
    setLicenseKeys(prev => prev.map(lk => {
      if (lk.seatId === seatId) {
        if (currentStatus === 'REVOKED') {
          return { ...lk, revokedAt: null };
        } else {
          return { ...lk, revokedAt: new Date().toISOString() };
        }
      }
      return lk;
    }));
  };

  const filteredSubscriptions = subscriptions.filter(sub => {
    const plan = plans.find(p => p.id === sub.planId);
    const product = products.find(p => p.id === plan?.productId);
    const matchesSearch = product?.name.toLowerCase().includes(subSearch.toLowerCase()) || plan?.name.toLowerCase().includes(subSearch.toLowerCase());
    const matchesStatus = subStatusFilter === 'ALL' || sub.status === subStatusFilter;
    return matchesSearch && matchesStatus;
  }).sort((a, b) => {
    const timeA = new Date(a.expiresAt).getTime();
    const timeB = new Date(b.expiresAt).getTime();
    return subSortOrder === 'ASC' ? timeA - timeB : timeB - timeA;
  });
  
  const filteredSeats = seats.filter(seat => {
    const user = customerUsers.find(u => u.id === seat.userId);
    return user?.name.toLowerCase().includes(seatSearch.toLowerCase()) || user?.email.toLowerCase().includes(seatSearch.toLowerCase()) || seat.id.toLowerCase().includes(seatSearch.toLowerCase());
  });

  const filteredInvoices = invoices.filter(inv => {
    return inv.invoiceNumber.toLowerCase().includes(invoiceSearch.toLowerCase());
  });

  const filteredAuditLogs = auditLogs.filter(log => {
    return log.action.toLowerCase().includes(auditSearch.toLowerCase()) || log.entityType.toLowerCase().includes(auditSearch.toLowerCase());
  });

  if (loading || !customer) return <div className="p-8"><Skeleton className="h-8 w-64 mb-8" /><Skeleton className="h-64 w-full" /></div>;

  return (
    <div className="space-y-6 animate-in fade-in duration-500 relative">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/admin/customers')} className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 transition-colors border border-border-default bg-white">
              <IconArrowLeft size={20} />
            </button>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-slate-900">{customer.name}</h1>
                <StatusBadge status={customer.status} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Tabs */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="w-full justify-start border-b border-slate-200 rounded-none h-12 bg-transparent p-0 mb-6 gap-2">
          <TabsTrigger value="overview" className="rounded-t-lg border-b-2 border-transparent data-[state=active]:border-b-brand-primary data-[active]:border-b-brand-primary data-[state=active]:bg-brand-light/60 data-[active]:bg-brand-light/60 bg-transparent py-3 px-4 font-bold text-xs uppercase tracking-widest text-slate-500 hover:text-slate-800 hover:bg-slate-50 data-[state=active]:text-brand-primary data-[active]:text-brand-primary data-[state=active]:font-black data-[active]:font-black transition-all shadow-none">Overview</TabsTrigger>
          <TabsTrigger value="subscriptions" className="rounded-t-lg border-b-2 border-transparent data-[state=active]:border-b-brand-primary data-[active]:border-b-brand-primary data-[state=active]:bg-brand-light/60 data-[active]:bg-brand-light/60 bg-transparent py-3 px-4 font-bold text-xs uppercase tracking-widest text-slate-500 hover:text-slate-800 hover:bg-slate-50 data-[state=active]:text-brand-primary data-[active]:text-brand-primary data-[state=active]:font-black data-[active]:font-black transition-all shadow-none">Subscriptions</TabsTrigger>
          <TabsTrigger value="seats" className="rounded-t-lg border-b-2 border-transparent data-[state=active]:border-b-brand-primary data-[active]:border-b-brand-primary data-[state=active]:bg-brand-light/60 data-[active]:bg-brand-light/60 bg-transparent py-3 px-4 font-bold text-xs uppercase tracking-widest text-slate-500 hover:text-slate-800 hover:bg-slate-50 data-[state=active]:text-brand-primary data-[active]:text-brand-primary data-[state=active]:font-black data-[active]:font-black transition-all shadow-none">Seats & Users</TabsTrigger>
          
          {(user?.role === 'SUPER_ADMIN' || user?.role === 'BILLING_ADMIN') && (
              <TabsTrigger value="invoices" className="rounded-t-lg border-b-2 border-transparent data-[state=active]:border-b-brand-primary data-[active]:border-b-brand-primary data-[state=active]:bg-brand-light/60 data-[active]:bg-brand-light/60 bg-transparent py-3 px-4 font-bold text-xs uppercase tracking-widest text-slate-500 hover:text-slate-800 hover:bg-slate-50 data-[state=active]:text-brand-primary data-[active]:text-brand-primary data-[state=active]:font-black data-[active]:font-black transition-all shadow-none">Invoices</TabsTrigger>
          )}
          {user?.role === 'SUPER_ADMIN' && (
              <TabsTrigger value="audit" className="rounded-t-lg border-b-2 border-transparent data-[state=active]:border-b-brand-primary data-[active]:border-b-brand-primary data-[state=active]:bg-brand-light/60 data-[active]:bg-brand-light/60 bg-transparent py-3 px-4 font-bold text-xs uppercase tracking-widest text-slate-500 hover:text-slate-800 hover:bg-slate-50 data-[state=active]:text-brand-primary data-[active]:text-brand-primary data-[state=active]:font-black data-[active]:font-black transition-all shadow-none">Audit History</TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="overview" className="pt-6 space-y-6">
          <Card className="border-border-default shadow-sm">
             <CardHeader className="border-b border-border-default bg-slate-50/50 flex flex-row items-center justify-between py-4">
               <CardTitle className="text-sm font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                 <IconLayoutDashboard size={16} /> Customer Profile
               </CardTitle>
               {user?.role === 'SUPER_ADMIN' && (
                  <DropdownMenu>
                    <DropdownMenuTrigger render={
                      <button className="px-3.5 py-2 border border-amber-400/80 bg-amber-50/50 hover:bg-amber-100/80 text-amber-800 rounded-md text-xs font-extrabold transition-all flex items-center gap-2 shadow-sm focus:ring-2 focus:ring-amber-500/20 outline-none hover:scale-[1.02] active:scale-[0.98] cursor-pointer duration-100" />
                    }>
                      <IconEdit size={14} /> Change Status
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {['ACTIVE', 'PENDING_VERIFICATION', 'SUSPENDED', 'CLOSED'].map(s => (
                        <DropdownMenuItem key={s} onClick={() => setCustomer({...customer, status: s as any})}>
                          {s}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
               )}
             </CardHeader>
             <CardContent className="p-6">
               <div className="grid grid-cols-2 gap-y-8 gap-x-12">
                 <InfoField label="Legal name" value={customer.name} />
                 <InfoField label="Customer ID" value={customer.id} isMono />
                 <InfoField label="Email" value={customer.email} />
                 <InfoField label="Country" value={customer.country} />
                 <InfoField label="Timezone" value={customer.timezone} />
                 <InfoField label="Account Status" value={<StatusBadge status={customer.status} />} />
               </div>
             </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="subscriptions" className="pt-6 space-y-4">
           <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
             <div className="relative w-full sm:w-72">
               <IconSearch size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
               <input 
                 type="text" 
                 placeholder="Search subscriptions..."
                 value={subSearch}
                 onChange={(e) => setSubSearch(e.target.value)}
                 className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary"
               />
             </div>
             <div className="flex items-center gap-3 w-full sm:w-auto">
               <select
                 value={subStatusFilter}
                 onChange={(e) => setSubStatusFilter(e.target.value)}
                 className="h-9 px-3 border border-slate-200 rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
               >
                 <option value="ALL">All Statuses</option>
                 <option value="ACTIVE">Active</option>
                 <option value="GRACE">Grace</option>
                 <option value="EXPIRED">Expired</option>
                 <option value="SUSPENDED">Suspended</option>
                 <option value="CANCELLED">Cancelled</option>
                 <option value="TRIAL">Trial</option>
                 <option value="PENDING_PAYMENT">Pending Payment</option>
               </select>
               <button
                 onClick={() => setSubSortOrder(subSortOrder === 'ASC' ? 'DESC' : 'ASC')}
                 className="h-9 px-3 border border-slate-200 rounded-md text-sm bg-white hover:bg-slate-50 flex items-center gap-2 transition-colors whitespace-nowrap"
               >
                 Sort: Expires {subSortOrder === 'ASC' ? '▲' : '▼'}
               </button>
             </div>
           </div>
           <Card className="border-border-default shadow-sm">
             <Table>
               <TableHeader className="bg-slate-50 uppercase tracking-wider text-[10px] font-bold">
                 <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Plan</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Seats</TableHead>
                    <TableHead>Expires</TableHead>
                    <TableHead>Add-on Modules</TableHead>
                 </TableRow>
               </TableHeader>
               <TableBody>
                 {filteredSubscriptions.map((sub) => {
                   const plan = plans.find(p => p.id === sub.planId);
                   const product = products.find(p => p.id === plan?.productId);
                   const subAddOns = subscriptionAddOns.filter(sa => sa.subscriptionId === sub.id);
                   
                   return (
                     <TableRow 
                       key={sub.id} 
                       className="cursor-pointer hover:bg-slate-50 transition-colors"
                       onClick={() => navigate(`/admin/customers/${id}/subscriptions/${sub.id}`)}
                     >
                       <TableCell className="font-semibold text-slate-900">{product?.name || 'Unknown'}</TableCell>
                       <TableCell className="text-sm text-slate-600">
                         {plan?.name} <span className="text-xs text-slate-400 font-mono ml-2">({plan?.tier})</span>
                       </TableCell>
                       <TableCell><StatusBadge status={sub.status} /></TableCell>
                       <TableCell className="font-bold text-slate-700">{sub.seatCount}</TableCell>
                       <TableCell className="text-sm text-slate-600">{new Date(sub.expiresAt).toLocaleDateString()}</TableCell>
                       <TableCell>
                         {subAddOns.length > 0 ? (
                           <div className="flex flex-wrap gap-1">
                             {subAddOns.map(sa => {
                               const addon = addOns.find(a => a.id === sa.addonId);
                               return addon ? (
                                 <span key={sa.addonId} className="px-1.5 py-0.5 bg-brand-light/20 text-brand-primary border border-brand-mid/20 text-[10px] font-bold rounded">
                                   {addon.name}
                                 </span>
                               ) : null;
                             })}
                           </div>
                         ) : (
                           <span className="text-xs text-slate-400 italic">None</span>
                         )}
                       </TableCell>
                     </TableRow>
                   )
                 })}
                 {filteredSubscriptions.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-slate-500 text-sm">
                        No subscriptions found.
                      </TableCell>
                    </TableRow>
                 )}
               </TableBody>
             </Table>
           </Card>
        </TabsContent>

        <TabsContent value="seats" className="pt-6 space-y-4">
           <div className="flex items-center justify-between">
             <div className="relative w-72">
               <IconSearch size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
               <input 
                 type="text" 
                 placeholder="Search seats & users..."
                 value={seatSearch}
                 onChange={(e) => setSeatSearch(e.target.value)}
                 className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary"
               />
             </div>
           </div>
           <Card className="border-border-default shadow-sm">
             <Table>
               <TableHeader className="bg-slate-50 uppercase tracking-wider text-[10px] font-bold">
                 <TableRow>
                    <TableHead>Seat ID</TableHead>
                    <TableHead>Product</TableHead>
                    <TableHead>Assigned User</TableHead>
                    <TableHead>Assigned At</TableHead>
                    {user?.role === 'SUPER_ADMIN' && <TableHead className="text-right">Actions</TableHead>}
                 </TableRow>
               </TableHeader>
               <TableBody>
                 {filteredSeats.map((seat) => {
                   const sub = subscriptions.find(s => s.id === seat.subscriptionId);
                   const plan = plans.find(p => p.id === sub?.planId);
                   const product = products.find(p => p.id === plan?.productId);
                   const customerUser = customerUsers.find(u => u.id === seat.userId);
                   const licenseKey = licenseKeys.find(lk => lk.seatId === seat.id);

                   let lkStatus = 'UNKNOWN';
                   if (licenseKey) {
                     if (licenseKey.revokedAt) lkStatus = 'REVOKED';
                     else if (sub?.status === 'EXPIRED') lkStatus = 'EXPIRED';
                     else if (sub?.status === 'SUSPENDED') lkStatus = 'SUSPENDED';
                     else lkStatus = 'ACTIVE';
                   }
                   
                   return (
                     <React.Fragment key={seat.id}>
                       <TableRow className="cursor-pointer hover:bg-slate-50 transition-colors" onClick={() => setExpandedSeatId(expandedSeatId === seat.id ? null : seat.id)}>
                         <TableCell className="font-mono text-xs text-slate-500">{seat.id.substring(0, 8)}...</TableCell>
                         <TableCell className="font-semibold text-slate-700">{product?.name || 'Unknown'}</TableCell>
                         <TableCell>
                           <div className="flex flex-col">
                             <span className="text-sm font-semibold text-slate-900">{customerUser?.name || 'Unassigned'}</span>
                             {customerUser?.email && <span className="text-xs text-slate-500">{customerUser.email}</span>}
                           </div>
                         </TableCell>
                         <TableCell className="text-xs text-slate-500">{new Date(seat.assignedAt).toLocaleString()}</TableCell>
                         {user?.role === 'SUPER_ADMIN' && (
                           <TableCell className="text-right">
                             {lkStatus === 'REVOKED' ? (
                               <button className="px-3 py-1 border border-green-200 text-green-600 hover:bg-green-50 rounded text-xs font-semibold transition-colors flex items-center gap-1 justify-end ml-auto" onClick={(e) => handleToggleRevoke(e, seat.id, lkStatus)}>
                                 <IconRotate size={14} /> Restore
                               </button>
                             ) : (
                               <button className="px-3 py-1 border border-red-200 text-red-600 hover:bg-red-50 rounded text-xs font-semibold transition-colors flex items-center gap-1 justify-end ml-auto" onClick={(e) => handleToggleRevoke(e, seat.id, lkStatus)}>
                                 <IconUserMinus size={14} /> Revoke
                               </button>
                             )}
                           </TableCell>
                         )}
                       </TableRow>
                       {expandedSeatId === seat.id && (
                         <TableRow className="bg-slate-50 hover:bg-slate-50">
                           <TableCell colSpan={user?.role === 'SUPER_ADMIN' ? 5 : 4} className="p-0 border-b">
                             <div className="p-4 bg-slate-50 border-t border-slate-100 flex flex-col gap-3 animate-in slide-in-from-top-2 fade-in duration-300">
                               <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                                 License Key Information
                               </h4>
                               {licenseKey ? (
                                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                   <div className="space-y-1">
                                     <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Key Status</span>
                                     <div><StatusBadge status={lkStatus} /></div>
                                   </div>
                                   <div className="space-y-1">
                                     <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Issued At</span>
                                     <div className="text-sm font-semibold text-slate-700">{new Date(licenseKey.issuedAt).toLocaleString()}</div>
                                   </div>
                                   {licenseKey.revokedAt && (
                                     <div className="space-y-1">
                                       <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Revoked At</span>
                                       <div className="text-sm font-semibold text-slate-700">{new Date(licenseKey.revokedAt).toLocaleString()}</div>
                                     </div>
                                   )}
                                   <div className="space-y-1 md:col-span-3">
                                     <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">License ID</span>
                                     <div className="text-xs font-mono text-slate-500 bg-white border border-slate-200 p-2 rounded w-fit">{licenseKey.id}</div>
                                   </div>
                                 </div>
                               ) : (
                                 <div className="text-sm text-slate-500 italic">No license key associated with this seat.</div>
                               )}
                             </div>
                           </TableCell>
                         </TableRow>
                       )}
                     </React.Fragment>
                   )
                 })}
                 {filteredSeats.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-slate-500 text-sm">
                        No seats found.
                      </TableCell>
                    </TableRow>
                 )}
               </TableBody>
             </Table>
           </Card>
        </TabsContent>

        {user?.role !== 'SUPPORT' && (
          <>
            <TabsContent value="invoices" className="pt-6 space-y-4">
               <div className="flex items-center justify-between">
                 <div className="relative w-72">
                   <IconSearch size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                   <input 
                     type="text" 
                     placeholder="Search invoices..."
                     value={invoiceSearch}
                     onChange={(e) => setInvoiceSearch(e.target.value)}
                     className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary"
                   />
                 </div>
               </div>
               <Card className="border-border-default shadow-sm">
                 <Table>
                   <TableHeader className="bg-slate-50 uppercase tracking-wider text-[10px] font-bold">
                     <TableRow>
                        <TableHead>Invoice #</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Due</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                     </TableRow>
                   </TableHeader>
                   <TableBody>
                     {filteredInvoices.map((inv) => (
                       <TableRow key={inv.id}>
                         <TableCell className="font-mono text-xs font-bold text-slate-700">{inv.invoiceNumber}</TableCell>
                         <TableCell><StatusBadge status={inv.status} /></TableCell>
                         <TableCell className="text-slate-500 text-sm">{inv.issueDate}</TableCell>
                         <TableCell className="text-slate-500 text-sm">{inv.dueDate}</TableCell>
                         <TableCell className="text-right font-bold text-slate-900">${inv.amount.toLocaleString()}</TableCell>
                         <TableCell className="text-right">
                           <div className="flex justify-end gap-2">
                             <button className="p-1.5 hover:bg-slate-100 rounded text-slate-500 transition-colors" title="Download PDF">
                               <IconDownload size={16} />
                             </button>
                             <button onClick={() => navigate(`/admin/billing/${inv.id}`)} className="text-xs font-bold text-brand-mid hover:underline px-2">View</button>
                           </div>
                         </TableCell>
                       </TableRow>
                     ))}
                     {filteredInvoices.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8 text-slate-500 text-sm">
                            No invoices found.
                          </TableCell>
                        </TableRow>
                     )}
                   </TableBody>
                 </Table>
               </Card>
            </TabsContent>

            <TabsContent value="audit" className="pt-6 space-y-4">
               <div className="flex items-center justify-between">
                 <div className="relative w-72">
                   <IconSearch size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                   <input 
                     type="text" 
                     placeholder="Search audit history..."
                     value={auditSearch}
                     onChange={(e) => setAuditSearch(e.target.value)}
                     className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary"
                   />
                 </div>
               </div>
               <Card className="border-border-default shadow-sm">
                 <Table>
                   <TableHeader className="bg-slate-50 uppercase tracking-wider text-[10px] font-bold">
                     <TableRow>
                        <TableHead>Timestamp</TableHead>
                        <TableHead>Actor</TableHead>
                        <TableHead>Action</TableHead>
                        <TableHead>Entity</TableHead>
                        <TableHead className="text-right">Details</TableHead>
                     </TableRow>
                   </TableHeader>
                   <TableBody>
                     {filteredAuditLogs.map((log) => (
                       <TableRow key={log.id}>
                         <TableCell className="text-xs text-slate-500 whitespace-nowrap">{new Date(log.createdAt).toLocaleString()}</TableCell>
                         <TableCell className="font-semibold text-slate-700">{log.actorId}</TableCell>
                         <TableCell>
                           <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 text-slate-600">{log.action}</span>
                         </TableCell>
                         <TableCell className="text-sm text-slate-600">{log.entityType} ({log.entityId})</TableCell>
                         <TableCell className="text-right">
                           <button className="text-xs font-bold text-brand-mid hover:underline">View JSON</button>
                         </TableCell>
                       </TableRow>
                     ))}
                     {auditLogs.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-8 text-slate-500 text-sm">
                            No audit logs found for this customer.
                          </TableCell>
                        </TableRow>
                     )}
                   </TableBody>
                 </Table>
               </Card>
            </TabsContent>
          </>
        )}
      </Tabs>

      {/* Edit Drawer Overlay */}
      {isOverrideOpen && (
        <>
          <div className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-40 transition-opacity" onClick={() => setIsOverrideOpen(false)} />
          <div className="fixed inset-y-0 right-0 w-full max-w-md bg-white shadow-2xl z-50 flex flex-col animate-in slide-in-from-right duration-300">
            <div className="p-6 border-b border-border-default bg-brand-50/50 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-brand-900 flex items-center gap-2">
                  <IconEdit size={20} className="text-brand-500" /> Edit Customer
                </h2>
                <p className="text-xs text-brand-700/70 mt-1">Update customer overview details or override status.</p>
              </div>
            </div>
            <div className="p-6 flex-1 overflow-y-auto space-y-6">
              <div className="space-y-3">
                <label className="text-sm font-semibold text-slate-700">New Status</label>
                <select className="w-full h-10 border-border-default rounded-md px-3 text-sm focus:ring-brand-500 focus:border-brand-500">
                  <option value="ACTIVE">Active (Restore access)</option>
                  <option value="SUSPENDED">Suspended (Revoke access)</option>
                  <option value="CLOSED">Closed (Request erasure)</option>
                </select>
              </div>
              <div className="space-y-3">
                <label className="text-sm font-semibold text-slate-700">Reason for override</label>
                <textarea 
                  className="w-full h-32 border-border-default rounded-md p-3 text-sm focus:ring-brand-500 focus:border-brand-500" 
                  placeholder="Enter justification. This will be recorded in the audit log."
                />
              </div>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-md">
                <div className="text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wider">Audit Trail Note</div>
                <p className="text-xs text-slate-600">Your action will be logged under your identity (<span className="font-bold">{user?.name}</span>). Unjustified overrides may be reviewed by compliance.</p>
              </div>
            </div>
            <div className="p-6 border-t border-border-default bg-slate-50 flex justify-end gap-3">
              <button onClick={() => setIsOverrideOpen(false)} className="px-4 py-2 border border-border-default rounded-md text-sm font-semibold text-slate-700 hover:bg-slate-100">Cancel</button>
              <button onClick={() => setIsOverrideOpen(false)} className="px-4 py-2 bg-brand-mid hover:bg-brand-primary text-white rounded-md text-sm font-bold shadow-sm">Save Changes</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

const InfoField = ({ label, value, isMono }: any) => (
  <div className="space-y-1">
    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{label}</span>
    <div className={cn(
      "text-sm font-semibold text-slate-700",
      isMono && "font-mono text-xs text-brand-mid tracking-tight"
    )}>{value}</div>
  </div>
);
