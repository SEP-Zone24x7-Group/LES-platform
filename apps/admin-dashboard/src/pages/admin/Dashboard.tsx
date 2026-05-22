import React, { useEffect, useState } from 'react';
import { 
  IconUsers, IconClock, IconAlertCircle, IconReceipt, IconArrowRight, IconCheck, IconBox, IconKey
} from '@tabler/icons-react';
import { useAuthStore } from '../../store/useAuthStore';
import { Card, CardContent } from "shared-ui/components/ui/card";
import { Skeleton } from "shared-ui/components/ui/skeleton";
import { cn } from '../../lib/utils';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export const DashboardPage = () => {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/stats')
      .then(res => res.json())
      .then(data => {
        setStats(data);
        setLoading(false);
      });
  }, []);

  const renderMetrics = () => {
    if (loading) {
      return Array(4).fill(0).map((_, i) => (
        <Card key={i} className="border-border-default h-32">
          <CardContent className="p-6">
            <Skeleton className="h-4 w-24 mb-4" />
            <Skeleton className="h-8 w-16 mb-2" />
            <Skeleton className="h-3 w-32" />
          </CardContent>
        </Card>
      ));
    }

    const metrics = [];
    if (user?.role === 'SUPER_ADMIN' || user?.role === 'BILLING_ADMIN') {
      metrics.push(
        { label: 'Total active subscriptions', value: stats.totalActiveSubscriptions, trend: `↑ ${stats.newSubscriptions} this month`, icon: IconUsers, colorTheme: 'blue' },
        { label: 'Awaiting bank transfer', value: stats.invoicesAwaitingConfirmation, trend: '$94,200 total', icon: IconReceipt, colorTheme: 'amber' },
        { label: 'Overdue invoices', value: stats.overdueInvoices, trend: 'Oldest: 14 days', icon: IconAlertCircle, colorTheme: stats.overdueInvoices > 0 ? 'red' : 'slate' },
        { label: 'Subscriptions in grace', value: stats.subscriptionsInGrace, trend: '3 expire within 48h', icon: IconClock, colorTheme: stats.subscriptionsInGrace > 0 ? 'amber' : 'slate' }
      );
    } else if (user?.role === 'PRODUCT_ADMIN') {
      metrics.push(
        { label: 'Active products', value: stats.activeProductsCount, trend: 'All healthy', icon: IconBox, colorTheme: 'blue' },
        { label: 'Total plans', value: stats.totalPlans, trend: 'Across all products', icon: IconBox, colorTheme: 'slate' },
        { label: 'Add-ons sold', value: stats.addOnsSold, trend: 'Active modules', icon: IconBox, colorTheme: 'slate' },
        { label: 'API key rotation due', value: stats.apiKeyRotationDue, trend: 'SFI Monitor within 14d', icon: IconKey, colorTheme: stats.apiKeyRotationDue > 0 ? 'amber' : 'slate' }
      );
    } else {
       metrics.push(
        { label: 'Total active subscriptions', value: stats.totalActiveSubscriptions, trend: 'Global view', icon: IconUsers, colorTheme: 'blue' },
        { label: 'Grace or Expired', value: stats.expiredSuspended + stats.inGracePeriod, trend: 'Support needed', icon: IconClock, colorTheme: 'red' }
      );
    }

    return metrics.map((m, i) => {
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
    });
  };

  const trendData = {
    labels: ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May'],
    datasets: [
      {
        label: 'Subscriptions',
        data: [950, 1020, 1100, 1180, 1210, 1245],
        backgroundColor: ['#BFDBFE', '#BFDBFE', '#BFDBFE', '#BFDBFE', '#BFDBFE', '#3B82F6'],
        borderRadius: 4,
      }
    ]
  };

  const planAdoptionData = {
    labels: ['Starter', 'Pro', 'Enterprise'],
    datasets: [
      {
        label: 'Subscribers',
        data: [420, 310, 160],
        backgroundColor: ['#BFDBFE', '#60A5FA', '#1E40AF'],
        borderRadius: 4,
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      y: { beginAtZero: true, grid: { color: '#F1F5F9' } },
      x: { grid: { display: false } }
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {renderMetrics()}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Priority Action Queue */}
          {(user?.role === 'SUPER_ADMIN' || user?.role === 'BILLING_ADMIN') && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">Needs your attention</h2>
                <a href="/admin/billing" className="text-xs font-medium text-brand-mid hover:underline flex items-center gap-1">
                  View all <IconArrowRight size={14} />
                </a>
              </div>
              <Card className="border-border-default">
                <CardContent className="p-0">
                  <div className="divide-y divide-border-default">
                    <ActionItem title="Subscription expired" desc="Globex Corp (ORG-004)" time="Today, 09:12 AM" type="expired" />
                    <ActionItem title="Bank transfer awaiting confirmation" desc="Acme Ltd (INV-2026-00045) - $12,500.00" time="Received 2h ago" type="billing" />
                    <ActionItem title="Grace period expiring" desc="Wayne Ent (ORG-003) - 48h remaining" time="Due May 12, 2026" type="warning" />
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Subscription Trend / Plan Adoption */}
          {(user?.role === 'SUPER_ADMIN' || user?.role === 'BILLING_ADMIN' || user?.role === 'PRODUCT_ADMIN') && (
            <div className="space-y-4">
              <h2 className="text-base font-semibold text-slate-900">
                {user?.role === 'PRODUCT_ADMIN' ? 'Plan adoption' : 'Subscription health — last 6 months'}
              </h2>
              <Card className="border-border-default">
                <CardContent className="p-6">
                  {(user?.role === 'SUPER_ADMIN' || user?.role === 'BILLING_ADMIN') && (
                    <div className="grid grid-cols-4 gap-4 mb-6">
                      <div><div className="text-xs text-slate-500 mb-1">New</div><div className="font-semibold text-lg">{stats?.newSubscriptions || 0}</div></div>
                      <div><div className="text-xs text-slate-500 mb-1">Renewed</div><div className="font-semibold text-lg">{stats?.renewedSubscriptions || 0}</div></div>
                      <div><div className="text-xs text-slate-500 mb-1">Churned</div><div className="font-semibold text-lg text-red-500">{stats?.churnedSubscriptions || 0}</div></div>
                      <div><div className="text-xs text-slate-500 mb-1">Conversion</div><div className="font-semibold text-lg">{stats?.conversionRate || 0}%</div></div>
                    </div>
                  )}
                  <div className="h-64 w-full">
                    <Bar data={user?.role === 'PRODUCT_ADMIN' ? planAdoptionData : trendData} options={chartOptions} />
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

        </div>

        {/* Right Column */}
        <div className="space-y-8">
          {/* Upcoming Renewals */}
          {(user?.role === 'SUPER_ADMIN' || user?.role === 'BILLING_ADMIN') && (
            <div className="space-y-4">
               <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">Renewals in next 30 days</h2>
                <a href="/admin/customers" className="text-xs font-medium text-brand-mid hover:underline">View all →</a>
              </div>
              <Card className="border-border-default">
                <CardContent className="p-0">
                  <div className="divide-y divide-border-default">
                     <RenewalItem org="Acme Ltd" expiry="May 15" days={5} amount="$12,500" urgent={true} />
                     <RenewalItem org="Stark Industries" expiry="May 22" days={12} amount="$4,200" urgent={false} />
                     <RenewalItem org="Wayne Ent" expiry="May 28" days={18} amount="$8,500" urgent={false} />
                  </div>
                  <div className="p-4 bg-slate-50 border-t border-border-default flex justify-between items-center rounded-b-lg">
                    <span className="text-xs font-semibold text-slate-600">Total renewal value</span>
                    <span className="text-sm font-bold text-slate-900">$25,200</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Recent Activity Feed */}
          {user?.role !== 'SUPPORT' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">Recent activity</h2>
              </div>
              <Card className="border-border-default">
                <CardContent className="p-6">
                  <div className="space-y-6">
                    <ActivityItem actor="Admin User" action="Approved payment for INV-2026-00044" time="3 mins ago" color="bg-brand-mid" />
                    <ActivityItem actor="System" action="Rotated API key for SFI Monitor" time="22 mins ago" color="bg-amber-500" />
                    <ActivityItem actor="Admin User" action="Extended grace period for Wayne Ent" time="1 hour ago" color="bg-brand-mid" />
                    <ActivityItem actor="System" action="New subscription created: Stark Ind" time="3 hours ago" color="bg-green-500" />
                  </div>
                  {user?.role === 'SUPER_ADMIN' && (
                    <button className="w-full mt-6 py-2 border border-border-default rounded-md text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors">
                      Full audit log →
                    </button>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const ActionItem = ({ title, desc, time, type }: any) => {
  const getIcon = () => {
    switch(type) {
      case 'billing': return <IconReceipt size={18} className="text-amber-500" />;
      case 'expired': return <IconAlertCircle size={18} className="text-red-500" />;
      default: return <IconClock size={18} className="text-amber-500" />;
    }
  };

  return (
    <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between hover:bg-slate-50 transition-colors group gap-4">
      <div className="flex items-start gap-4">
        <div className="p-2 mt-1 rounded-md bg-white border border-border-default shadow-sm transition-colors">
          {getIcon()}
        </div>
        <div>
          <div className="text-sm font-semibold text-slate-900">{title}</div>
          <div className="text-xs text-slate-500 mt-0.5">{desc}</div>
          <div className="text-[10px] text-slate-400 font-medium mt-1">{time}</div>
        </div>
      </div>
      <div className="flex-shrink-0">
        <button className={cn(
          "px-3 py-1.5 text-xs font-semibold rounded transition-all",
          type === 'billing' ? "bg-brand-primary text-white hover:bg-brand-primary/90" : "border border-brand-primary/20 text-brand-primary hover:bg-brand-primary hover:text-white"
        )}>
          {type === 'billing' ? 'Mark paid' : 'View'}
        </button>
      </div>
    </div>
  );
};

const RenewalItem = ({ org, expiry, days, amount, urgent }: any) => (
  <div className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
    <div className="flex items-center gap-3">
      <div className={cn("w-2 h-2 rounded-full", urgent ? "bg-red-500" : "bg-amber-400")} />
      <div>
        <div className="text-sm font-semibold text-slate-900">{org}</div>
        <div className="text-xs text-slate-500">Expires {expiry}</div>
      </div>
    </div>
    <div className="flex items-center gap-4">
      <span className={cn("px-2 py-0.5 text-[10px] font-bold rounded-full", urgent ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700")}>
        {days} days
      </span>
      <span className="text-sm font-semibold text-slate-900 w-16 text-right">{amount}</span>
    </div>
  </div>
);

const ActivityItem = ({ actor, action, time, color }: any) => (
  <div className="relative pl-6 before:absolute before:left-0 before:top-2 before:w-2 before:h-2 before:rounded-full">
    <div className={cn("absolute left-0 top-1.5 w-2 h-2 rounded-full", color)} />
    <div className="text-sm text-slate-700">
      <span className="font-semibold text-slate-900">{actor}</span> {action}
    </div>
    <div className="text-[10px] text-slate-400 font-medium mt-0.5">{time}</div>
  </div>
);
