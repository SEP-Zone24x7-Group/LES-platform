import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  IconSearch, IconFilter, IconChevronDown, IconChevronUp,
  IconDots, IconEye, IconSettings, IconUsers, IconAlertCircle, IconArrowRight, IconClock
} from '@tabler/icons-react';
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from "shared-ui/components/ui/table";
import { Card, CardContent } from "shared-ui/components/ui/card";
import { Input } from "shared-ui/components/ui/input";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "shared-ui/components/ui/dropdown-menu";
import { StatusBadge } from '../../components/shared/StatusBadge';
import { Customer, Subscription, Plan, Product } from 'shared-domain/admin';
import { useAuthStore } from '../../store/useAuthStore';
import { Skeleton } from "shared-ui/components/ui/skeleton";
import { cn } from '../../lib/utils';

export const CustomersPage = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [productFilter, setProductFilter] = useState('ALL');
  const [sortConfig, setSortConfig] = useState<{ key: keyof Customer, direction: 'asc' | 'desc' } | null>(null);
  const [stats, setStats] = useState<any>(null);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    Promise.all([
      fetch('/api/customers').then(res => res.json()),
      fetch('/api/stats').then(res => res.json()),
      fetch('/api/subscriptions').then(res => res.json()),
      fetch('/api/plans').then(res => res.json()),
      fetch('/api/products').then(res => res.json())
    ]).then(([custData, statsData, subsData, plansData, prodsData]) => {
      setCustomers(custData);
      setStats(statsData);
      setSubscriptions(subsData);
      setPlans(plansData);
      setProducts(prodsData);
      setLoading(false);
    });
  }, []);

  const handleSort = (key: keyof Customer) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const filteredCustomers = customers.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) || c.id.toLowerCase().includes(searchTerm.toLowerCase()) || c.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || c.status === statusFilter;
    let matchesProduct = true;
    if (productFilter !== 'ALL') {
      const custSubs = subscriptions.filter(s => s.customerId === c.id);
      const custProdIds = custSubs.map(s => {
        const plan = plans.find(p => p.id === s.planId);
        return plan?.productId;
      });
      matchesProduct = custProdIds.includes(productFilter);
    }
    return matchesSearch && matchesStatus && matchesProduct;
  });

  const actionableCustomers = customers.filter(c => ['EXPIRED', 'OVERDUE', 'GRACE'].includes(c.status));

  const renderMetrics = () => {
    if (loading) return null;
    const metrics = [
      { label: 'Total customers', value: stats.totalCustomers, trend: 'All registered', colorTheme: 'blue', icon: IconUsers },
      { label: 'Expired or suspended', value: stats.expiredSuspended, trend: 'Needs follow-up', colorTheme: 'red', icon: IconAlertCircle },
      { label: 'In grace period', value: stats.inGracePeriod, trend: 'Expire within 48h', colorTheme: 'amber', icon: IconClock },
      { label: 'New this month', value: stats.newThisMonth, trend: '↑ 12% vs last month', colorTheme: 'blue', icon: IconUsers },
    ];

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        {metrics.map((m, i) => {
          const isSlate = m.colorTheme === 'slate';
          return (
            <Card key={i} className={`border-border-default shadow-sm ${isSlate ? 'bg-slate-50 border-slate-100' : `bg-${m.colorTheme}-50 border-${m.colorTheme}-100`} relative overflow-hidden`}>
              <div className="absolute right-0 top-0 opacity-10">
                <m.icon size={120} className={`-mt-4 -mr-4 ${isSlate ? 'text-slate-500' : `text-${m.colorTheme}-500`}`} />
              </div>
              <CardContent className="p-6 relative z-10">
                <h3 className={`text-xs font-bold ${isSlate ? 'text-slate-500' : `text-${m.colorTheme}-600`} uppercase tracking-widest mb-2`}>{m.label}</h3>
                <div className="text-3xl font-black text-slate-900">{m.value}</div>
                <p className={`text-xs font-medium ${isSlate ? 'text-slate-500' : `text-${m.colorTheme}-700`} mt-2`}>{m.trend}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    );
  };

  // Column-lined table cell style
  const colBorder = "border-r border-slate-200";

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {renderMetrics()}

      {/* Attention Strip */}
      {actionableCustomers.length > 0 && (
        <div className="border border-red-300 bg-red-50 p-3 rounded-lg flex flex-col sm:flex-row items-center gap-4">
          <div className="flex items-center gap-2 text-red-700 font-semibold whitespace-nowrap">
            <IconAlertCircle size={20} /> Customers needing action:
          </div>
          <div className="flex items-center gap-2 flex-wrap flex-1">
            {actionableCustomers.slice(0, 3).map(c => (
              <button 
                key={c.id} 
                onClick={() => navigate(`/admin/customers/${c.id}`)}
                className="flex items-center gap-2 bg-white px-2 py-1 rounded shadow-sm border border-red-100 hover:border-red-300 transition-colors text-xs font-bold"
              >
                <span className="text-slate-700">{c.name}</span>
                <StatusBadge status={c.status} className="scale-90 origin-left" />
              </button>
            ))}
          </div>
          <button className="text-xs font-bold text-red-700 hover:underline flex items-center gap-1 whitespace-nowrap">
            View all {actionableCustomers.length} <IconArrowRight size={14} />
          </button>
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-[280px]">
          <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
          <Input 
            placeholder="Search by name or email" 
            className="pl-10 h-10 border-slate-400 bg-white hover:border-slate-500 focus:border-brand-mid focus:ring-2 focus:ring-brand-mid/10 transition-colors shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <select 
            className="flex h-10 items-center gap-2 px-3 bg-white border border-slate-400 hover:border-slate-500 rounded-md text-sm font-semibold text-slate-750 focus:outline-none focus:ring-2 focus:ring-brand-mid focus:border-transparent outline-none cursor-pointer transition-all shadow-sm"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">Status: All</option>
            {Array.from(new Set(customers.map(c => c.status))).map(status => (
              <option key={status} value={status}>{String(status).replace('_', ' ')}</option>
            ))}
          </select>
          <select 
            className="flex h-10 items-center gap-2 px-3 bg-white border border-slate-400 hover:border-slate-500 rounded-md text-sm font-semibold text-slate-750 focus:outline-none focus:ring-2 focus:ring-brand-mid focus:border-transparent outline-none cursor-pointer transition-all shadow-sm"
            value={productFilter}
            onChange={(e) => setProductFilter(e.target.value)}
          >
            <option value="ALL">Product: All</option>
            {products.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          {(searchTerm || statusFilter !== 'ALL' || productFilter !== 'ALL') && (
            <button onClick={() => {
              setSearchTerm('');
              setStatusFilter('ALL');
              setProductFilter('ALL');
            }} className="text-xs font-semibold text-brand-mid hover:underline ml-2">
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <Card className="border-border-default shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50 uppercase tracking-wider text-[10px] font-bold">
            <TableRow className="hover:bg-transparent">
              <TableHead className={cn("w-[250px] cursor-pointer group", colBorder)} onClick={() => handleSort('name')}>
                <div className="flex items-center gap-1">Customer {sortConfig?.key === 'name' && (sortConfig.direction === 'asc' ? <IconChevronUp size={12} /> : <IconChevronDown size={12} />)}</div>
              </TableHead>
              <TableHead className={cn("cursor-pointer", colBorder)} onClick={() => handleSort('status')}>
                Status {sortConfig?.key === 'status' && (sortConfig.direction === 'asc' ? <IconChevronUp size={12} /> : <IconChevronDown size={12} />)}
              </TableHead>
              <TableHead className={colBorder}>Subscription</TableHead>
              <TableHead>Seats</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array(5).fill(0).map((_, i) => (
                <TableRow key={i} className="h-12"><TableCell colSpan={4}><Skeleton className="h-4 w-full" /></TableCell></TableRow>
              ))
            ) : filteredCustomers.map((customer, customerIdx) => {
              const isActionable = ['OVERDUE', 'EXPIRED'].includes(customer.status);
              const custSubs = subscriptions.filter(s => s.customerId === customer.id);
              const rowCount = Math.max(custSubs.length, 1);

              // Build enriched subscription data
              const enrichedSubs = custSubs.map(sub => {
                const plan = plans.find(p => p.id === sub.planId);
                const prod = products.find(p => p.id === plan?.productId);
                return { sub, plan, prod };
              });

              return (
                <React.Fragment key={customer.id}>
                  {rowCount === 0 || custSubs.length === 0 ? (
                    // Customer with no subscriptions — single row
                    <TableRow
                      className={cn(
                        "cursor-pointer hover:bg-brand-light/20 transition-colors group",
                        isActionable && "border-l-2 border-l-red-500",
                        customerIdx % 2 === 1 ? "bg-slate-100/45" : "bg-white"
                      )}
                      onClick={() => navigate(`/admin/customers/${customer.id}`)}
                    >
                      <TableCell className={cn("font-medium py-3", colBorder)}>
                        <span className="text-slate-900 group-hover:text-brand-primary font-bold">{customer.name}</span>
                      </TableCell>
                      <TableCell className={cn("py-3", colBorder)}>
                        <StatusBadge status={customer.status} />
                      </TableCell>
                      <TableCell className={cn("py-3", colBorder)}>
                        <span className="text-xs text-slate-400">None</span>
                      </TableCell>
                      <TableCell className="py-3">
                        <span className="text-xs text-slate-400">—</span>
                      </TableCell>
                    </TableRow>
                  ) : (
                    // Customer with subscriptions — one row per subscription
                    enrichedSubs.map((item, idx) => (
                      <TableRow
                        key={`${customer.id}-${item.sub.id}`}
                        className={cn(
                          "cursor-pointer hover:bg-brand-light/20 transition-colors group",
                          isActionable && "border-l-2 border-l-red-500",
                          idx > 0 && "border-t-0",
                          customerIdx % 2 === 1 ? "bg-slate-100/45" : "bg-white"
                        )}
                        onClick={() => navigate(`/admin/customers/${customer.id}`)}
                      >
                        {idx === 0 && (
                          <>
                            <TableCell className={cn("font-medium py-3 align-middle", colBorder)} rowSpan={rowCount}>
                              <span className="text-slate-900 group-hover:text-brand-primary font-bold">{customer.name}</span>
                            </TableCell>
                            <TableCell className={cn("py-3 align-middle", colBorder)} rowSpan={rowCount}>
                              <StatusBadge status={customer.status} />
                            </TableCell>
                          </>
                        )}
                        <TableCell className={cn("py-2.5", colBorder)}>
                          <div className="flex items-center gap-2 text-xs">
                            <span className="font-semibold text-slate-700">{item.prod?.name || 'Unknown'}</span>
                            <StatusBadge status={item.sub.status} className="scale-75 origin-left" />
                          </div>
                        </TableCell>
                        <TableCell className="py-2.5">
                          <span className="text-xs font-semibold text-slate-600">{item.sub.seatCount}</span>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </React.Fragment>
              );
            })}
          </TableBody>
        </Table>
        
        {/* Pagination */}
        <div className="px-6 py-4 flex items-center justify-between bg-white border-t border-border-default">
          <span className="text-xs font-medium text-slate-500">Showing 1-{filteredCustomers.length} of {filteredCustomers.length} customers</span>
          <div className="flex items-center gap-2">
             <button className="px-3 py-1.5 border border-border-default rounded text-xs font-semibold text-slate-400 cursor-not-allowed">Previous</button>
             <button className="px-3 py-1.5 bg-brand-primary text-white rounded text-xs font-semibold shadow-sm">1</button>
             <button className="px-3 py-1.5 border border-border-default rounded text-xs font-semibold text-slate-400 cursor-not-allowed">Next</button>
          </div>
        </div>
      </Card>

      {filteredCustomers.length === 0 && !loading && (
        <div className="flex flex-col items-center justify-center py-20 bg-white border border-dashed border-border-default rounded-xl">
           <div className="h-12 w-12 bg-slate-50 rounded-full flex items-center justify-center mb-4">
              <IconUsers size={24} className="text-slate-300" />
           </div>
           <h3 className="text-sm font-semibold text-slate-900">No customers match your filters</h3>
           <button onClick={() => {
              setSearchTerm('');
              setStatusFilter('ALL');
              setProductFilter('ALL');
            }} className="mt-4 text-sm font-semibold text-brand-mid hover:underline">Clear all filters</button>
        </div>
      )}
    </div>
  );
};
