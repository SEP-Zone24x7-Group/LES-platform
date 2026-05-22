import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  IconArrowLeft, IconBox, IconKey, IconRotate, IconPlus, IconTerminal, IconCheck, IconAlertCircle
} from '@tabler/icons-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "shared-ui/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "shared-ui/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "shared-ui/components/ui/table";
import { StatusBadge } from '../../components/shared/StatusBadge';
import { useAuthStore } from '../../store/useAuthStore';
import { Skeleton } from "shared-ui/components/ui/skeleton";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "shared-ui/components/ui/breadcrumb";
import { toast } from 'sonner';
import { cn } from '../../lib/utils';

export const ProductDetailPage = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [product, setProduct] = useState<any>(null);
  const [addons, setAddons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  if (user?.role !== 'SUPER_ADMIN' && user?.role !== 'PRODUCT_ADMIN') {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white border border-dashed border-border-default rounded-xl">
         <IconAlertCircle size={48} className="text-red-300 mb-4" />
         <h3 className="text-sm font-semibold text-slate-900">Unauthorized Access</h3>
         <p className="text-xs text-slate-500 mt-1">You do not have permission to view product configuration.</p>
      </div>
    );
  }

  useEffect(() => {
    Promise.all([
      fetch('/api/products').then(res => res.json()),
      fetch('/api/addons').then(res => res.json())
    ]).then(([prodData, addonsData]) => {
      const prod = prodData.find((p: any) => p.id === productId) || {
         id: productId,
         name: 'SFI Monitor',
         slug: 'sfi-monitor',
         status: 'ACTIVE',
         version: '1.0',
         heartbeatInterval: 15,
         offlineGraceWindow: 24,
         renewalStrategy: 'EXTEND_IN_PLACE'
      };
      setProduct(prod);
      setAddons(addonsData.filter((a: any) => a.productId === prod.id));
      setLoading(false);
    });
  }, [productId]);

  const handleRotateKey = () => {
    toast.success('API Key rotated successfully. The previous key will expire in 24 hours.');
  };

  if (loading) return <div className="p-8"><Skeleton className="h-8 w-64 mb-8" /><Skeleton className="h-64 w-full" /></div>;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="space-y-4">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/admin/products" className="flex items-center gap-1">Products</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{product.name}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/admin/products')} className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 transition-colors border border-border-default bg-white">
              <IconArrowLeft size={20} />
            </button>
            <div>
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 bg-brand-light rounded flex items-center justify-center text-brand-primary">
                  <IconBox size={18} />
                </div>
                <h1 className="text-2xl font-bold text-slate-900">{product.name}</h1>
                <StatusBadge status={product.status} />
              </div>
              <p className="text-xs font-mono text-slate-400 font-bold mt-1 uppercase tracking-widest flex items-center gap-1 ml-11">
                <IconTerminal size={12} /> {product.slug}
              </p>
            </div>
          </div>
        </div>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="w-full justify-start border-b border-slate-200 rounded-none h-12 bg-transparent p-0 mb-6 gap-2">
          <TabsTrigger value="overview" className="rounded-t-lg border-b-2 border-transparent data-[state=active]:border-b-brand-primary data-[active]:border-b-brand-primary data-[state=active]:bg-brand-light/60 data-[active]:bg-brand-light/60 bg-transparent py-3 px-4 font-bold text-xs uppercase tracking-widest text-slate-500 hover:text-slate-800 hover:bg-slate-50 data-[state=active]:text-brand-primary data-[active]:text-brand-primary data-[state=active]:font-black data-[active]:font-black transition-all shadow-none">Overview</TabsTrigger>
          <TabsTrigger value="plans" className="rounded-t-lg border-b-2 border-transparent data-[state=active]:border-b-brand-primary data-[active]:border-b-brand-primary data-[state=active]:bg-brand-light/60 data-[active]:bg-brand-light/60 bg-transparent py-3 px-4 font-bold text-xs uppercase tracking-widest text-slate-500 hover:text-slate-800 hover:bg-slate-50 data-[state=active]:text-brand-primary data-[active]:text-brand-primary data-[state=active]:font-black data-[active]:font-black transition-all shadow-none">Plans & Add-ons</TabsTrigger>
          <TabsTrigger value="features" className="rounded-t-lg border-b-2 border-transparent data-[state=active]:border-b-brand-primary data-[active]:border-b-brand-primary data-[state=active]:bg-brand-light/60 data-[active]:bg-brand-light/60 bg-transparent py-3 px-4 font-bold text-xs uppercase tracking-widest text-slate-500 hover:text-slate-800 hover:bg-slate-50 data-[state=active]:text-brand-primary data-[active]:text-brand-primary data-[state=active]:font-black data-[active]:font-black transition-all shadow-none">Feature Keys</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
             <Card className="lg:col-span-2 border-border-default shadow-sm">
                <CardHeader className="border-b border-border-default bg-slate-50/50">
                  <CardTitle className="text-sm font-bold text-slate-700 uppercase tracking-wider">Product Configuration</CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="grid grid-cols-2 gap-y-8 gap-x-12">
                    <InfoField label="Product Name" value={product.name} />
                    <InfoField label="Internal Slug" value={product.slug} isMono />
                    <InfoField label="Heartbeat Interval" value={`${product.heartbeatInterval} minutes`} />
                    <InfoField label="Renewal Strategy" value={product.renewalStrategy.replace(/_/g, ' ')} />
                    <InfoField label="Offline Grace Window" value={`${product.offlineGraceWindow} hours`} />
                    <InfoField label="Version" value={`v${product.version}`} />
                  </div>
                </CardContent>
             </Card>

             <Card className="border-border-default shadow-sm border-t-4 border-t-brand-primary">
                <CardHeader className="pb-2 border-b border-border-default bg-slate-50/50">
                  <CardTitle className="text-sm font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                     <IconKey size={16} /> API Integration
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-6">
                   <div className="space-y-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Production API Key</span>
                      <div className="flex items-center gap-2">
                         <input 
                           type="password" 
                           value="pk_live_1234567890abcdef" 
                           readOnly 
                           className="flex-1 bg-slate-50 border border-slate-200 rounded px-3 py-2 text-sm font-mono text-slate-600 focus:outline-none" 
                         />
                         <button onClick={handleRotateKey} className="p-2 border border-border-default rounded hover:bg-slate-50 text-slate-600" title="Rotate Key">
                            <IconRotate size={16} />
                         </button>
                      </div>
                      <p className="text-[10px] text-slate-500">Key was last rotated on Apr 1, 2026</p>
                   </div>
                   <div className="space-y-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Webhook URL</span>
                      <div className="flex items-center gap-2">
                         <input 
                           type="text" 
                           value="https://api.acme.com/webhooks/les" 
                           readOnly 
                           className="flex-1 bg-slate-50 border border-slate-200 rounded px-3 py-2 text-sm font-mono text-slate-600 focus:outline-none" 
                         />
                      </div>
                   </div>
                </CardContent>
             </Card>
          </div>
        </TabsContent>

        <TabsContent value="plans" className="space-y-4">
           <div className="flex justify-between items-center mb-4">
              <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Base Plans</h2>
              <button className="flex items-center gap-2 px-3 py-1.5 border border-border-default bg-white rounded text-sm font-semibold text-brand-primary hover:bg-slate-50">
                <IconPlus size={16} /> Add Plan
              </button>
           </div>
           <Card className="border-border-default shadow-sm">
             <Table>
               <TableHeader className="bg-slate-50 uppercase tracking-wider text-[10px] font-bold">
                 <TableRow>
                    <TableHead>Plan Name</TableHead>
                    <TableHead>Code</TableHead>
                    <TableHead className="text-right">Price</TableHead>
                    <TableHead className="text-right">Max Seats</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                 </TableRow>
               </TableHeader>
               <TableBody>
                  <TableRow>
                     <TableCell className="font-semibold text-slate-900">Starter</TableCell>
                     <TableCell><span className="font-mono text-xs bg-slate-100 px-2 py-0.5 rounded text-slate-600">{product.slug}-starter</span></TableCell>
                     <TableCell className="text-right font-bold text-slate-900">$29/mo</TableCell>
                     <TableCell className="text-right text-slate-600">5</TableCell>
                     <TableCell className="text-center"><span className="text-green-600 text-xs font-bold">Active</span></TableCell>
                     <TableCell className="text-right"><button className="text-brand-primary text-xs font-bold hover:underline">Edit</button></TableCell>
                  </TableRow>
                  <TableRow>
                     <TableCell className="font-semibold text-slate-900">Pro</TableCell>
                     <TableCell><span className="font-mono text-xs bg-slate-100 px-2 py-0.5 rounded text-slate-600">{product.slug}-pro</span></TableCell>
                     <TableCell className="text-right font-bold text-slate-900">$99/mo</TableCell>
                     <TableCell className="text-right text-slate-600">20</TableCell>
                     <TableCell className="text-center"><span className="text-green-600 text-xs font-bold">Active</span></TableCell>
                     <TableCell className="text-right"><button className="text-brand-primary text-xs font-bold hover:underline">Edit</button></TableCell>
                  </TableRow>
                  <TableRow>
                     <TableCell className="font-semibold text-slate-900">Enterprise</TableCell>
                     <TableCell><span className="font-mono text-xs bg-slate-100 px-2 py-0.5 rounded text-slate-600">{product.slug}-ent</span></TableCell>
                     <TableCell className="text-right font-bold text-slate-900">Custom</TableCell>
                     <TableCell className="text-right text-slate-600">Unlimited</TableCell>
                     <TableCell className="text-center"><span className="text-green-600 text-xs font-bold">Active</span></TableCell>
                     <TableCell className="text-right"><button className="text-brand-primary text-xs font-bold hover:underline">Edit</button></TableCell>
                  </TableRow>
               </TableBody>
             </Table>
           </Card>

           <div className="flex justify-between items-center mb-4 mt-8">
              <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Add-on Modules</h2>
              <button className="flex items-center gap-2 px-3 py-1.5 border border-border-default bg-white rounded text-sm font-semibold text-brand-primary hover:bg-slate-50">
                <IconPlus size={16} /> Add Add-on
              </button>
           </div>
           <Card className="border-border-default shadow-sm">
             <Table>
               <TableHeader className="bg-slate-50 uppercase tracking-wider text-[10px] font-bold">
                 <TableRow>
                    <TableHead>Add-on Name</TableHead>
                    <TableHead>Code</TableHead>
                    <TableHead className="text-right">Price (Annual)</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                 </TableRow>
               </TableHeader>
               <TableBody>
                  {addons.length > 0 ? addons.map(addon => (
                    <TableRow key={addon.id}>
                       <TableCell className="font-semibold text-slate-900">{addon.name}</TableCell>
                       <TableCell><span className="font-mono text-xs bg-slate-100 px-2 py-0.5 rounded text-slate-600">{addon.slug}</span></TableCell>
                       <TableCell className="text-right font-bold text-slate-900">${addon.priceAnnual}</TableCell>
                       <TableCell className="text-right"><button className="text-brand-primary text-xs font-bold hover:underline">Edit</button></TableCell>
                    </TableRow>
                  )) : (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center text-slate-500 py-6 text-sm italic">No add-ons configured for this product.</TableCell>
                    </TableRow>
                  )}
               </TableBody>
             </Table>
           </Card>
        </TabsContent>

        <TabsContent value="features" className="space-y-4">
           <div className="flex flex-col items-center justify-center py-20 bg-white border border-dashed border-border-default rounded-xl">
             <IconTerminal size={48} className="text-slate-200 mb-4" />
             <h3 className="text-sm font-semibold text-slate-900">Feature Keys</h3>
             <p className="text-xs text-slate-500 mt-1">Manage toggleable feature flags tied to licenses.</p>
           </div>
        </TabsContent>
      </Tabs>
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
