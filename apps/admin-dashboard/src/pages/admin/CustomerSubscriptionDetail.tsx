import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { IconArrowLeft, IconCheck, IconX, IconAlertCircle, IconPackage, IconEdit, IconInfoCircle } from '@tabler/icons-react';
import { Customer, Subscription, Plan, Product, AddOnModule, SubscriptionAddOn } from 'shared-domain/admin';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "shared-ui/components/ui/dropdown-menu";
import { useAuthStore } from '../../store/useAuthStore';

export const CustomerSubscriptionDetailPage = () => {
  const { orgId, subscriptionId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [product, setProduct] = useState<Product | null>(null);
  const [addOns, setAddOns] = useState<(SubscriptionAddOn & { details?: AddOnModule })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetch(`/api/customers/${orgId}`).then(res => res.json().catch(() => null)),
      fetch(`/api/subscriptions/${subscriptionId}`).then(res => res.json().catch(() => null)),
      fetch('/api/products').then(res => res.json().catch(() => [])),
      fetch('/api/plans').then(res => res.json().catch(() => [])),
      fetch('/api/addons').then(res => res.json().catch(() => [])),
      fetch('/api/subscription-addons').then(res => res.json().catch(() => []))
    ]).then(([customerData, subData, productsData, plansData, addOnsData, subAddOnsData]) => {
      setCustomer(customerData);
      setSubscription(subData);
      
      if (subData) {
        const p = plansData.find((pl: Plan) => pl.id === subData.planId);
        setPlan(p);
        if (p) {
          const prod = productsData.find((pr: Product) => pr.id === p.productId);
          setProduct(prod);
        }

        const relatedAddOns = (subAddOnsData as SubscriptionAddOn[]).filter(sa => sa.subscriptionId === subData.id);
        const mappedAddOns = relatedAddOns.map(sa => ({
          ...sa,
          details: (addOnsData as AddOnModule[]).find(a => a.id === sa.addonId)
        }));
        setAddOns(mappedAddOns);
      }
      setLoading(false);
    });
  }, [orgId, subscriptionId]);

  if (loading) {
    return <div className="p-8">Loading subscription details...</div>;
  }

  if (!subscription || !customer) {
    return <div className="p-8">Subscription not found</div>;
  }

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      'ACTIVE': 'bg-green-100 text-green-800 border-green-200',
      'EXPIRED': 'bg-red-100 text-red-800 border-red-200',
      'GRACE': 'bg-yellow-100 text-yellow-800 border-yellow-200',
      'SUSPENDED': 'bg-gray-100 text-gray-800 border-gray-200',
      'TRIAL': 'bg-blue-100 text-blue-800 border-blue-200',
      'PENDING_PAYMENT': 'bg-purple-100 text-purple-800 border-purple-200'
    };
    return (
      <span className={`px-2.5 py-1 text-xs font-bold rounded-full border ${colors[status] || 'bg-slate-100 text-slate-800'}`}>
        {status}
      </span>
    );
  };

  const getBannerContent = () => {
    switch (subscription.status) {
      case 'TRIAL':
        return `Trial ends on ${new Date(subscription.expiresAt).toLocaleDateString()}`;
      case 'PENDING_PAYMENT':
        return "Subscription created, payment not yet confirmed. No license key issued.";
      case 'GRACE':
        return `Subscription expires without renewal on ${new Date(subscription.expiresAt).toLocaleDateString()}`;
      case 'EXPIRED':
        return "Grace period ended without payment.";
      case 'SUSPENDED':
        return "Admin manual action or payment failure exceeded dunning threshold.";
      case 'CANCELLED':
        return "Customer or admin initiated cancellation.";
      default:
        return null;
    }
  };

  const getBannerStyles = (status: string) => {
    switch (status.toUpperCase()) {
      case 'ACTIVE':
        return {
          card: 'bg-green-50 border-green-200 text-green-800',
          icon: 'text-green-600'
        };
      case 'TRIAL':
        return {
          card: 'bg-blue-50 border-blue-200 text-blue-800',
          icon: 'text-blue-600'
        };
      case 'GRACE':
        return {
          card: 'bg-amber-50 border-amber-200 text-amber-800',
          icon: 'text-amber-600'
        };
      case 'PENDING':
      case 'PENDING_PAYMENT':
        return {
          card: 'bg-purple-50 border-purple-200 text-purple-800',
          icon: 'text-purple-600'
        };
      case 'EXPIRED':
        return {
          card: 'bg-red-50 border-red-200 text-red-800',
          icon: 'text-red-600'
        };
      case 'SUSPENDED':
      case 'CANCELLED':
        return {
          card: 'bg-slate-100 border-slate-300 text-slate-800',
          icon: 'text-slate-600'
        };
      default:
        return {
          card: 'bg-slate-50 border-slate-200 text-slate-700',
          icon: 'text-slate-500'
        };
    }
  };

  const bannerText = getBannerContent();
  const totalAnnualFee = (plan?.priceAnnual || 0) + addOns.reduce((sum, a) => sum + (a.details?.priceAnnual || 0), 0);

  return (
    <div className="flex-1 overflow-auto bg-surface-base">
      <div className="max-w-6xl mx-auto p-6 md:p-8 space-y-6">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div>
            <button 
              onClick={() => navigate(`/admin/customers/${orgId}?tab=subscriptions`)}
              className="flex items-center gap-1.5 text-sm font-medium text-brand-mid hover:text-brand-primary mb-2 transition-colors"
            >
              <IconArrowLeft size={16} /> Back to Subscriptions
            </button>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight text-slate-900 flex items-center gap-3">
              {product?.name || 'Unknown Product'}
              {getStatusBadge(subscription.status)}
            </h1>
            <p className="text-slate-500 font-medium mt-1">
              Plan: <span className="text-slate-700">{plan?.name || 'Custom Plan'}</span>
            </p>
          </div>
          {user?.role === 'SUPER_ADMIN' && (
            <DropdownMenu>
              <DropdownMenuTrigger render={
                <button className="px-3.5 py-2 border border-amber-400/80 bg-amber-50/50 hover:bg-amber-100/80 text-amber-800 rounded-md text-xs font-extrabold transition-all flex items-center gap-2 shadow-sm focus:ring-2 focus:ring-amber-500/20 outline-none hover:scale-[1.02] active:scale-[0.98] cursor-pointer duration-100" />
              }>
                <IconEdit size={14} /> Change Status
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {['ACTIVE', 'TRIAL', 'PENDING_PAYMENT', 'GRACE', 'EXPIRED', 'SUSPENDED', 'CANCELLED'].map(s => (
                  <DropdownMenuItem key={s} onClick={() => setSubscription({...subscription, status: s as any})}>
                    {s}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        {bannerText && (() => {
          const styles = getBannerStyles(subscription.status);
          return (
            <div className={`flex items-center gap-3 p-4 rounded-lg border text-sm font-semibold shadow-sm ${styles.card}`}>
              <IconInfoCircle size={20} className={`flex-shrink-0 ${styles.icon}`} />
              {bannerText}
            </div>
          );
        })()}

        {/* Subscription Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-surface-card p-5 rounded-xl border border-border-default shadow-sm flex flex-col justify-between">
            <span className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Seats Allocated</span>
            <div className="flex items-end gap-2">
              <span className="text-3xl font-black text-slate-900">{subscription.seatCount}</span>
              <span className="text-sm font-medium text-slate-400 mb-1">/ {plan?.seatMax === null ? 'Unlimited' : plan?.seatMax}</span>
            </div>
          </div>
          <div className="bg-surface-card p-5 rounded-xl border border-border-default shadow-sm flex flex-col justify-between">
            <span className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Annual Fee (w/ Add-ons)</span>
            <span className="text-3xl font-black text-slate-900">${totalAnnualFee.toLocaleString()}</span>
          </div>
          <div className={`bg-surface-card p-5 rounded-xl border border-border-default shadow-sm flex flex-col justify-between ${['SUSPENDED', 'CANCELLED', 'EXPIRED'].includes(subscription.status) ? 'opacity-60 bg-slate-50' : ''}`}>
            <span className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Next Renewal Date</span>
            <span className={`text-lg font-bold ${['SUSPENDED', 'CANCELLED', 'EXPIRED'].includes(subscription.status) ? 'text-slate-400' : 'text-slate-800'}`}>
              {['SUSPENDED', 'CANCELLED', 'EXPIRED'].includes(subscription.status) ? 'N/A' : new Date(subscription.expiresAt).toLocaleDateString()}
            </span>
          </div>
          <div className="bg-surface-card p-5 rounded-xl border border-border-default shadow-sm flex flex-col justify-between">
            <span className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Tier</span>
            <div className="flex items-center justify-between">
              <span className="text-lg font-bold text-slate-800">{plan?.tier || 'Custom'}</span>
              {plan?.activeFlag ? (
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-green-100 text-green-700 uppercase tracking-wider">Active</span>
              ) : (
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600 uppercase tracking-wider">Legacy</span>
              )}
            </div>
          </div>
        </div>

        {/* Add-On Modules Section */}
        <div className="bg-surface-card rounded-xl border border-border-default shadow-sm overflow-hidden">
          <div className="p-5 border-b border-border-default bg-slate-50">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <IconPackage className="text-brand-mid" size={20} />
              Purchased Add-on Modules
            </h3>
            <p className="text-sm text-slate-500 mt-1">Additional capabilities attached to this subscription.</p>
          </div>
          <div className="p-5">
            {addOns.length === 0 ? (
              <div className="text-center py-8">
                <IconAlertCircle className="mx-auto h-8 w-8 text-slate-300 mb-3" />
                <p className="text-slate-500 font-medium">No add-ons currently active for this subscription.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {addOns.map((addon) => (
                  <div key={addon.addonId} className="flex flex-col p-4 border border-slate-200 rounded-lg hover:border-brand-mid/30 hover:shadow-sm transition-all bg-white relative overflow-hidden group">
                    <div className="absolute top-0 left-0 w-1 h-full bg-brand-primary opacity-50 group-hover:opacity-100 transition-opacity"></div>
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-bold text-slate-900">{addon.details?.name || 'Unknown Add-on'}</h4>
                      <span className="px-2 py-0.5 bg-brand-light/30 text-brand-primary text-[10px] font-bold rounded-full uppercase tracking-wider border border-brand-mid/20">
                        {addon.details?.slug}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs text-slate-500 mt-auto pt-4 border-t border-slate-100">
                      <div>
                        <span className="block font-medium">Purchased</span>
                        <span className="text-slate-700 font-semibold">{new Date(addon.purchasedAt).toLocaleDateString()}</span>
                      </div>
                      <div className="text-right">
                        <span className="block font-medium">Expires</span>
                        <span className="text-slate-700 font-semibold">{new Date(addon.expiresAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        
      </div>
    </div>
  );
};
