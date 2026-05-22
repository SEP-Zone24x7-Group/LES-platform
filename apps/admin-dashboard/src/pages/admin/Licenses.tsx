import React, { useState } from 'react';
import { 
  IconKey, IconSearch, IconCopy, IconHistory, IconArrowRight, IconX, IconAlertCircle, IconCheck
} from '@tabler/icons-react';
import { Card, CardContent, CardHeader, CardTitle } from "shared-ui/components/ui/card";
import { Input } from "shared-ui/components/ui/input";
import { StatusBadge } from '../../components/shared/StatusBadge';
import { toast } from 'sonner';
import { cn } from '../../lib/utils';
import { useAuthStore } from '../../store/useAuthStore';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement);

export const LicensesPage = () => {
  const { user } = useAuthStore();
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<any>(null);
  const [searching, setSearching] = useState(false);

  if (user?.role === 'PRODUCT_ADMIN') {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white border border-dashed border-border-default rounded-xl">
         <IconAlertCircle size={48} className="text-red-300 mb-4" />
         <h3 className="text-sm font-semibold text-slate-900">Unauthorized Access</h3>
         <p className="text-xs text-slate-500 mt-1">You do not have permission to view licensing information.</p>
      </div>
    );
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query) return;
    
    setSearching(true);
    // Simulate API delay
    setTimeout(() => {
      setResult({
        seatKeyRef: 'SK-2026-X892-A1',
        licenseKeyHashed: '••••••••••••••••ABCD',
        issuedTo: 'Alice Freeman (alice@acme.com)',
        customer: 'Acme Ltd',
        product: 'SFI Monitor',
        subscriptionStatus: 'ACTIVE',
        keyStatus: 'ACTIVE',
        issuedAt: 'May 01, 2026, 09:41 UTC',
        revokedAt: null
      });
      setSearching(false);
    }, 600);
  };

  const trendData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{
      label: 'Active Keys',
      data: [1200, 1250, 1300, 1280, 1350, 1340, 1400],
      borderColor: '#3B82F6',
      tension: 0.4
    }]
  };

  const productData = {
    labels: ['SFI Monitor', 'LogiX Pro', 'Auth Gateway'],
    datasets: [{
      data: [65, 25, 10],
      backgroundColor: ['#3B82F6', '#10B981', '#F59E0B']
    }]
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">License Management</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Search & Results (Span 2) */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-border-default shadow-sm bg-gradient-to-br from-slate-900 to-slate-800 text-white overflow-hidden relative">
            <div className="absolute right-0 top-0 opacity-10 pointer-events-none">
              <IconKey size={200} className="-mt-10 -mr-10" />
            </div>
            <CardContent className="p-8 relative z-10">
              <h2 className="text-xl font-bold mb-2">License Key Lookup</h2>
              <p className="text-slate-400 text-sm mb-6">Verify status, issued details, and manage lifecycle for any license or seat key.</p>
              
              <form onSubmit={handleSearch} className="relative group">
                <IconSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-primary transition-colors" size={20} />
                <Input 
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by license key, seat key, or user email..." 
                  className="w-full h-14 pl-12 pr-28 rounded-xl border-none bg-white/10 text-white placeholder:text-slate-400 shadow-inner focus:ring-2 focus:ring-brand-primary transition-all text-base"
                />
                <button 
                  type="submit"
                  className="absolute right-2 top-2 h-10 px-6 bg-brand-primary text-white text-sm font-bold rounded-lg hover:bg-brand-primary/90 transition-colors shadow-sm active:scale-95"
                >
                  {searching ? 'Searching...' : 'Search'}
                </button>
              </form>
            </CardContent>
          </Card>

          {result ? (
            <Card className="border-border-default shadow-lg overflow-hidden animate-in zoom-in-95 duration-300">
              <CardHeader className="bg-slate-50 flex flex-row items-center justify-between py-4 border-b border-border-default">
                <CardTitle className="text-sm font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                  <IconHistory size={16} /> Key Information
                </CardTitle>
                <button onClick={() => setResult(null)} className="p-1 text-slate-400 hover:bg-slate-200 rounded transition-colors"><IconX size={16} /></button>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-border-default">
                  <DetailRow label="Seat key ref" value={result.seatKeyRef} isMono isCopyable />
                  <DetailRow label="License key (hashed)" value={result.licenseKeyHashed} isMono />
                  <DetailRow label="Issued to" value={result.issuedTo} />
                  <DetailRow label="Customer" value={result.customer} isLink />
                  <DetailRow label="Product" value={result.product} />
                  <DetailRow label="Subscription status" value={<StatusBadge status={result.subscriptionStatus} />} />
                  <DetailRow label="Key status" value={<StatusBadge status={result.keyStatus} />} />
                  <DetailRow label="Issued at" value={result.issuedAt} />
                </div>
                <div className="p-6 bg-slate-50 flex justify-end">
                  {user?.role !== 'SUPPORT' && (
                    <button className="h-10 px-6 bg-red-600 text-white text-xs font-bold rounded-md hover:bg-red-700 transition-colors shadow-sm">
                      Revoke Key
                    </button>
                  )}
                </div>
              </CardContent>
            </Card>
          ) : !searching && (
            <Card className="border-border-default shadow-sm">
               <CardHeader className="pb-2 border-b border-border-default bg-slate-50/50">
                 <CardTitle className="text-sm font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                    <IconAlertCircle size={16} className="text-slate-400" /> Recent Revocations
                 </CardTitle>
               </CardHeader>
               <CardContent className="p-0">
                  <div className="divide-y divide-border-default">
                     {[1, 2, 3].map((i) => (
                       <div key={i} className="flex items-center justify-between p-4 bg-white hover:bg-slate-50 transition-colors cursor-pointer group">
                         <div className="flex items-center gap-4">
                           <div className="h-8 w-8 bg-red-50 text-red-600 rounded-full flex items-center justify-center shrink-0">
                             <IconX size={14} />
                           </div>
                           <div>
                             <div className="text-sm font-bold text-slate-900 group-hover:text-brand-primary transition-colors">SK-2026-A{i}82-B2</div>
                             <div className="text-xs text-slate-500 font-medium mt-0.5">Revoked for <span className="text-slate-700">alice@acme.com</span> • {i * 2}h ago</div>
                           </div>
                         </div>
                         <IconArrowRight size={16} className="text-slate-300 group-hover:text-brand-mid transition-all" />
                       </div>
                     ))}
                  </div>
               </CardContent>
            </Card>
          )}
        </div>

        {/* Right Column: Charts & Stats */}
        <div className="space-y-6">
           <div className="grid grid-cols-2 gap-4">
              <Card className="border-border-default shadow-sm bg-emerald-50 border-emerald-100 relative overflow-hidden">
                <div className="absolute right-0 top-0 opacity-10"><IconKey size={80} className="-mt-2 -mr-2 text-emerald-500" /></div>
                <CardContent className="p-4 relative z-10">
                   <div className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest mb-1">Active Keys</div>
                   <div className="text-2xl font-black text-slate-900">1,400</div>
                   <div className="text-[10px] font-bold text-emerald-700 mt-1 flex items-center gap-1">
                      <IconCheck size={10} /> +24 today
                   </div>
                </CardContent>
              </Card>
              <Card className="border-border-default shadow-sm bg-red-50 border-red-100 relative overflow-hidden">
                <div className="absolute right-0 top-0 opacity-10"><IconAlertCircle size={80} className="-mt-2 -mr-2 text-red-500" /></div>
                <CardContent className="p-4 relative z-10">
                   <div className="text-[10px] font-bold text-red-600 uppercase tracking-widest mb-1">Revoked</div>
                   <div className="text-2xl font-black text-slate-900">42</div>
                   <div className="text-[10px] font-bold text-red-700 mt-1 flex items-center gap-1">
                      <IconAlertCircle size={10} /> 3 this week
                   </div>
                </CardContent>
              </Card>
           </div>

           <Card className="border-border-default shadow-sm">
             <CardHeader className="pb-2 border-b border-border-default bg-slate-50/50">
               <CardTitle className="text-sm font-bold text-slate-700 uppercase tracking-wider">Active Keys Trend</CardTitle>
             </CardHeader>
             <CardContent className="p-6">
                <div className="h-48 w-full">
                  <Line 
                    data={trendData} 
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: { legend: { display: false } },
                      scales: {
                        x: { grid: { display: false } },
                        y: { grid: { color: '#F1F5F9' } }
                      }
                    }} 
                  />
                </div>
             </CardContent>
           </Card>

           <Card className="border-border-default shadow-sm">
             <CardHeader className="pb-2 border-b border-border-default bg-slate-50/50">
               <CardTitle className="text-sm font-bold text-slate-700 uppercase tracking-wider">Usage by Product</CardTitle>
             </CardHeader>
             <CardContent className="p-6 flex justify-center">
                <div className="h-48 w-48">
                  <Doughnut 
                    data={productData} 
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: { legend: { position: 'bottom' }, tooltip: { enabled: true } },
                      cutout: '70%'
                    }} 
                  />
                </div>
             </CardContent>
           </Card>
        </div>
      </div>
    </div>
  );
};

const DetailRow = ({ label, value, isMono, isCopyable, isLink }: any) => (
  <div className="flex items-center justify-between p-4 px-6 hover:bg-slate-50/50 transition-colors">
    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider w-1/3">{label}</span>
    <div className="flex items-center justify-end gap-3 w-2/3">
      {isLink ? (
        <a href="#" className="text-sm font-bold text-brand-mid hover:underline">{value}</a>
      ) : (
        <span className={cn(
          "text-sm font-bold text-slate-900 text-right",
          isMono && "font-mono text-xs bg-slate-100 px-2 py-1 rounded border border-slate-200"
        )}>
          {value}
        </span>
      )}
      {isCopyable && (
        <button 
          onClick={() => {
            navigator.clipboard.writeText(value);
            toast.success('Copied to clipboard');
          }}
          className="p-1 px-1.5 bg-white border border-border-default rounded text-slate-400 hover:text-brand-mid hover:border-brand-mid transition-all shadow-sm"
          title="Copy"
        >
          <IconCopy size={12} />
        </button>
      )}
    </div>
  </div>
);
