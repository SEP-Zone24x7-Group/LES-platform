import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  IconBox, IconPlus, IconSearch, IconChevronDown, IconChevronUp,
  IconAlertCircle, IconLayersLinked, IconCheck, IconAlertTriangle, IconArchive
} from '@tabler/icons-react';
import { Card, CardContent } from "shared-ui/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "shared-ui/components/ui/table";
import { StatusBadge } from '../../components/shared/StatusBadge';
import { Product, Plan, Subscription } from 'shared-domain/admin';
import { useAuthStore } from '../../store/useAuthStore';
import { Skeleton } from "shared-ui/components/ui/skeleton";
import { Input } from "shared-ui/components/ui/input";
import { cn } from '../../lib/utils';

export const ProductsPage = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);

  // Search, filter, sort state
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'DEPRECATED'>('ALL');
  const [sortDirection, setSortDirection] = useState<'desc' | 'asc'>('desc');

  // Restrict access
  if (user?.role === 'BILLING_ADMIN') {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white border border-dashed border-border-default rounded-xl">
        <IconAlertCircle size={48} className="text-red-300 mb-4" />
        <h3 className="text-sm font-semibold text-slate-900">Unauthorized Access</h3>
        <p className="text-xs text-slate-500 mt-1">You do not have permission to view product configurations.</p>
      </div>
    );
  }

  useEffect(() => {
    Promise.all([
      fetch('/api/products').then(res => res.json()),
      fetch('/api/plans').then(res => res.json()),
      fetch('/api/subscriptions').then(res => res.json()),
    ]).then(([prodsData, plansData, subsData]) => {
      setProducts(prodsData);
      setPlans(plansData);
      setSubscriptions(subsData);
      setLoading(false);
    });
  }, []);

  // Compute subscription counts per plan
  const subCountByPlan = useMemo(() => {
    const counts: Record<string, number> = {};
    subscriptions.forEach(s => {
      counts[s.planId] = (counts[s.planId] || 0) + 1;
    });
    return counts;
  }, [subscriptions]);

  // Compute total subscription count per product
  const totalSubsByProduct = useMemo(() => {
    const counts: Record<string, number> = {};
    products.forEach(p => {
      const prodPlans = plans.filter(pl => pl.productId === p.id);
      counts[p.id] = prodPlans.reduce((sum, pl) => sum + (subCountByPlan[pl.id] || 0), 0);
    });
    return counts;
  }, [products, plans, subCountByPlan]);

  // Filter & sort products
  const filteredProducts = useMemo(() => {
    let result = products.filter(p => {
      const matchesStatus = statusFilter === 'ALL' || p.status === statusFilter;
      const matchesSearch = searchTerm === '' ||
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        plans.some(pl => pl.productId === p.id && pl.name.toLowerCase().includes(searchTerm.toLowerCase()));
      return matchesStatus && matchesSearch;
    });

    // Sort by total subscription count
    result.sort((a, b) => {
      const diff = (totalSubsByProduct[a.id] || 0) - (totalSubsByProduct[b.id] || 0);
      return sortDirection === 'asc' ? diff : -diff;
    });

    return result;
  }, [products, plans, statusFilter, searchTerm, sortDirection, totalSubsByProduct]);

  // Metric computations
  const totalProductsCount = products.length;
  const activeCount = products.filter(p => p.status === 'ACTIVE').length;
  const deprecatedCount = products.filter(p => p.status === 'DEPRECATED').length;

  // Configured Active Products: active products that have at least 1 plan with activeFlag
  const configuredActive = products.filter(p => {
    if (p.status !== 'ACTIVE') return false;
    const prodPlans = plans.filter(pl => pl.productId === p.id);
    return prodPlans.length > 0 && prodPlans.some(pl => pl.activeFlag);
  }).length;

  // Configuration Issues: products/plans that need attention
  // e.g. active products with 0 plans, or plans with missing seat limits
  const configIssues = products.filter(p => {
    if (p.status !== 'ACTIVE') return false;
    const prodPlans = plans.filter(pl => pl.productId === p.id);
    return prodPlans.length === 0 || prodPlans.some(pl => !pl.activeFlag);
  }).length;

  // Deprecated Still In Use: deprecated products with active subscriptions
  const deprecatedInUse = products.filter(p => {
    if (p.status !== 'DEPRECATED') return false;
    const prodPlans = plans.filter(pl => pl.productId === p.id);
    const planIds = prodPlans.map(pl => pl.id);
    return subscriptions.some(s =>
      planIds.includes(s.planId) && ['ACTIVE', 'GRACE', 'TRIAL', 'PENDING_PAYMENT'].includes(s.status)
    );
  }).length;

  const colBorder = "border-r border-slate-200";

  const renderMetrics = () => {
    if (loading) return null;
    const metrics = [
      {
        label: 'Total Products',
        value: totalProductsCount,
        trend: `${activeCount} Active · ${deprecatedCount} Deprecated`,
        colorTheme: 'indigo',
        icon: IconBox
      },
      {
        label: 'Configured Active Products',
        value: configuredActive,
        trend: 'Fully ready for licensing',
        colorTheme: 'emerald',
        icon: IconCheck
      },
      {
        label: 'Configuration Issues',
        value: configIssues,
        trend: 'Needs admin attention',
        colorTheme: 'amber',
        icon: IconAlertTriangle
      },
      {
        label: 'Deprecated Still In Use',
        value: deprecatedInUse,
        trend: 'Active subscriptions remain',
        colorTheme: 'red',
        icon: IconArchive
      },
    ];

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((m, i) => (
          <Card key={i} className={`border-border-default shadow-sm bg-${m.colorTheme}-50 border-${m.colorTheme}-100 relative overflow-hidden`}>
            <div className="absolute right-0 top-0 opacity-10">
              <m.icon size={120} className={`-mt-4 -mr-4 text-${m.colorTheme}-500`} />
            </div>
            <CardContent className="p-6 relative z-10">
              <h3 className={`text-xs font-bold text-${m.colorTheme}-600 uppercase tracking-widest mb-2`}>{m.label}</h3>
              <div className="text-3xl font-black text-slate-900">{m.value}</div>
              <p className={`text-xs font-medium text-${m.colorTheme}-700 mt-2`}>{m.trend}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex justify-end items-center">
        {user?.role !== 'SUPPORT' && (
          <button onClick={() => navigate('/admin/products/new')} className="btn-primary flex items-center gap-2">
            <IconPlus size={18} /> New Product
          </button>
        )}
      </div>

      {/* Product Metrics Overview Panel */}
      {renderMetrics()}

      {/* Global Product-Plan Overview Table */}
      <div>
        <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wider mb-4 flex items-center gap-2">
          <IconLayersLinked size={16} className="text-slate-400" /> Global Product-Plan Overview
        </h2>

        {/* Search, Filter, Sort Toolbar */}
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between mb-4">
          <div className="relative w-full md:w-[300px]">
            <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
            <Input
              placeholder="Search products or plans..."
              className="pl-10 h-10 border-slate-400 bg-white hover:border-slate-500 focus:border-brand-mid focus:ring-2 focus:ring-brand-mid/10 transition-colors shadow-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 w-full md:w-auto">
            <select
              className="flex h-10 items-center gap-2 px-3 bg-white border border-slate-400 hover:border-slate-500 rounded-md text-sm font-semibold text-slate-750 focus:outline-none focus:ring-2 focus:ring-brand-mid focus:border-transparent outline-none cursor-pointer transition-all shadow-sm"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
            >
              <option value="ALL">Status: All</option>
              <option value="ACTIVE">Active</option>
              <option value="DEPRECATED">Deprecated</option>
            </select>
            <button
              onClick={() => setSortDirection(d => d === 'desc' ? 'asc' : 'desc')}
              className="flex h-10 items-center gap-2 px-3 bg-white border border-slate-400 hover:border-slate-500 rounded-md text-sm font-semibold text-slate-750 hover:bg-slate-50 transition-all cursor-pointer shadow-sm"
              title="Sort by total subscriptions"
            >
              Subscriptions
              {sortDirection === 'desc' ? <IconChevronDown size={14} /> : <IconChevronUp size={14} />}
            </button>
            {(searchTerm || statusFilter !== 'ALL') && (
              <button onClick={() => {
                setSearchTerm('');
                setStatusFilter('ALL');
              }} className="text-xs font-semibold text-brand-mid hover:underline ml-2">
                Clear filters
              </button>
            )}
          </div>
        </div>

        <Card className="border-border-default shadow-sm overflow-hidden">
          <Table>
            <TableHeader className="bg-slate-50">
              {/* Main header row */}
              <TableRow className="hover:bg-transparent border-b-2 border-slate-200">
                <TableHead className={cn("uppercase tracking-wider text-[10px] font-bold", colBorder)} rowSpan={2}>
                  Product
                </TableHead>
                <TableHead className={cn("uppercase tracking-wider text-[10px] font-bold text-center border-b border-slate-200", colBorder)} colSpan={2}>
                  Plans
                </TableHead>
                <TableHead className={cn("uppercase tracking-wider text-[10px] font-bold text-center border-b border-slate-200", colBorder)} colSpan={2}>
                  Seats
                </TableHead>
                <TableHead className="uppercase tracking-wider text-[10px] font-bold text-center" rowSpan={2}>
                  Subscriptions
                </TableHead>
              </TableRow>
              {/* Sub-header row */}
              <TableRow className="hover:bg-transparent">
                <TableHead className={cn("uppercase tracking-wider text-[10px] font-bold", colBorder)}>
                  Plan Name
                </TableHead>
                <TableHead className={cn("uppercase tracking-wider text-[10px] font-bold text-right", colBorder)}>
                  Base Price
                </TableHead>
                <TableHead className={cn("uppercase tracking-wider text-[10px] font-bold text-center", colBorder)}>
                  Min Seats
                </TableHead>
                <TableHead className={cn("uppercase tracking-wider text-[10px] font-bold text-center", colBorder)}>
                  Max Seats
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={6}><Skeleton className="h-10 w-full" /></TableCell></TableRow>
              ) : filteredProducts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-12 text-sm text-slate-400">
                    No products match your search or filters.
                  </TableCell>
                </TableRow>
              ) : (
                filteredProducts.map((product, productIdx) => {
                  const prodPlans = plans.filter(pl => pl.productId === product.id);
                  const planCount = Math.max(prodPlans.length, 1);
                  const totalSubs = totalSubsByProduct[product.id] || 0;

                  if (prodPlans.length === 0) {
                    return (
                      <TableRow
                        key={product.id}
                        className={cn(
                          "hover:bg-brand-light/20 cursor-pointer transition-colors group border-b-2 border-slate-100",
                          productIdx % 2 === 1 ? "bg-slate-100/45" : "bg-white"
                        )}
                        onClick={() => navigate(`/admin/products/${product.id}`)}
                      >
                        <TableCell className={cn("font-semibold text-slate-900 py-3", colBorder)}>
                          <div>
                            <span className="group-hover:text-brand-primary transition-colors">{product.name}</span>
                            <div className="mt-1">
                              <StatusBadge status={product.status} className="text-[10px]" />
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className={cn("text-xs text-slate-400 py-3", colBorder)}>No plans</TableCell>
                        <TableCell className={cn("text-right text-xs text-slate-400 py-3", colBorder)}>—</TableCell>
                        <TableCell className={cn("text-center text-xs text-slate-400 py-3", colBorder)}>—</TableCell>
                        <TableCell className={cn("text-center text-xs text-slate-400 py-3", colBorder)}>—</TableCell>
                        <TableCell className="text-center text-xs text-slate-400 py-3">0</TableCell>
                      </TableRow>
                    );
                  }

                  return (
                    <React.Fragment key={product.id}>
                      {prodPlans.map((plan, idx) => {
                        const planSubs = subCountByPlan[plan.id] || 0;
                        return (
                          <TableRow
                            key={plan.id}
                            className={cn(
                              "hover:bg-brand-light/20 cursor-pointer transition-colors group",
                              idx === prodPlans.length - 1 && "border-b-2 border-slate-100",
                              idx > 0 && "border-t-0",
                              productIdx % 2 === 1 ? "bg-slate-100/45" : "bg-white"
                            )}
                            onClick={() => navigate(`/admin/products/${product.id}`)}
                          >
                            {idx === 0 && (
                              <TableCell className={cn("font-semibold text-slate-900 py-3 align-top", colBorder)} rowSpan={planCount}>
                                <div>
                                  <span className="group-hover:text-brand-primary transition-colors">{product.name}</span>
                                  <div className="mt-1.5">
                                    <StatusBadge status={product.status} className="text-[10px]" />
                                  </div>
                                </div>
                              </TableCell>
                            )}
                            <TableCell className={cn("font-medium text-slate-700 text-xs py-2.5", colBorder)}>
                              {plan.name}
                            </TableCell>
                            <TableCell className={cn("text-right font-bold text-slate-900 text-xs py-2.5", colBorder)}>
                              ${plan.priceAnnual.toLocaleString()}/yr
                            </TableCell>
                            <TableCell className={cn("text-center text-slate-600 text-xs py-2.5", colBorder)}>
                              {plan.seatMin}
                            </TableCell>
                            <TableCell className={cn("text-center text-slate-600 text-xs py-2.5", colBorder)}>
                              {plan.seatMax === null ? 'Unlimited' : plan.seatMax}
                            </TableCell>
                            <TableCell className="text-center font-semibold text-slate-700 text-xs py-2.5">
                              {planSubs}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </React.Fragment>
                  );
                })
              )}
            </TableBody>
          </Table>
        </Card>
      </div>
    </div>
  );
};
