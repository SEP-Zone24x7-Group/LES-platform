import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { IconArrowLeft, IconBox, IconPlus, IconTrash } from '@tabler/icons-react';
import { Card, CardContent, CardHeader, CardTitle } from "shared-ui/components/ui/card";
import { Input } from "shared-ui/components/ui/input";
import { toast } from 'sonner';

export const NewProductPage = () => {
  const navigate = useNavigate();

  const [product, setProduct] = useState({
    name: '', slug: '', version: '1.0', status: 'ACTIVE', 
    renewalStrategy: 'EXTEND_IN_PLACE', heartbeatInterval: 15, offlineGraceWindow: 24
  });

  const [features, setFeatures] = useState([{ id: 1, name: '', slug: '', defaultValue: '' }]);
  const [plans, setPlans] = useState([{ id: 1, name: '', tier: 'STANDARD', priceAnnual: 0, currency: 'USD', seatMin: 1, seatMax: '' }]);
  const [addons, setAddons] = useState([{ id: 1, name: '', slug: '', priceAnnual: 0 }]);

  const handleSave = () => {
    if (!product.name || !product.slug) {
      toast.error('Product name and slug are required');
      return;
    }
    toast.success('Product created successfully');
    navigate('/admin/products');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-5xl mx-auto pb-20">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/admin/products')} className="p-2 bg-white border border-border-default rounded hover:bg-slate-50 transition-colors">
            <IconArrowLeft size={20} className="text-slate-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <IconBox className="text-brand-primary" /> New Product
            </h1>
            <p className="text-sm text-slate-500">Configure a new product, its features, and pricing plans.</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => navigate('/admin/products')} className="px-4 py-2 border border-slate-300 bg-white rounded-md text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors">
            Cancel
          </button>
          <button onClick={handleSave} className="px-4 py-2 bg-brand-primary text-white rounded-md text-sm font-semibold shadow-sm hover:bg-brand-primary/90 transition-colors">
            Save Product
          </button>
        </div>
      </div>

      <div className="space-y-8">
        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="bg-slate-50 border-b border-slate-100 py-4">
            <CardTitle className="text-base">1. Core Information</CardTitle>
          </CardHeader>
          <CardContent className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Product Name</label>
              <Input placeholder="e.g. SFI Monitor" value={product.name} onChange={e => setProduct({...product, name: e.target.value, slug: e.target.value.toLowerCase().replace(/\s+/g, '-')})} />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Product Slug</label>
              <Input placeholder="e.g. sfi-monitor" value={product.slug} onChange={e => setProduct({...product, slug: e.target.value})} />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Version</label>
              <Input placeholder="1.0" value={product.version} onChange={e => setProduct({...product, version: e.target.value})} />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Status</label>
              <select className="w-full h-10 px-3 bg-white border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-brand-mid" value={product.status} onChange={e => setProduct({...product, status: e.target.value})}>
                <option value="ACTIVE">Active</option>
                <option value="DEPRECATED">Deprecated</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Renewal Strategy</label>
              <select className="w-full h-10 px-3 bg-white border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-brand-mid" value={product.renewalStrategy} onChange={e => setProduct({...product, renewalStrategy: e.target.value})}>
                <option value="EXTEND_IN_PLACE">Extend In Place</option>
                <option value="NEW_KEY_OVERLAP">New Key Overlap</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Heartbeat Interval (mins)</label>
              <Input type="number" value={product.heartbeatInterval} onChange={e => setProduct({...product, heartbeatInterval: parseInt(e.target.value)})} />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="bg-slate-50 border-b border-slate-100 py-4 flex flex-row items-center justify-between">
            <CardTitle className="text-base">2. Features</CardTitle>
            <button onClick={() => setFeatures([...features, { id: Date.now(), name: '', slug: '', defaultValue: '' }])} className="text-xs font-bold text-brand-primary flex items-center gap-1 hover:underline">
              <IconPlus size={14} /> Add Feature
            </button>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            {features.map((feature, idx) => (
              <div key={feature.id} className="flex items-start gap-4 p-4 border border-slate-200 rounded bg-slate-50">
                <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-600">Feature Name</label>
                    <Input placeholder="e.g. Max Storage" value={feature.name} onChange={e => {
                      const newFeatures = [...features];
                      newFeatures[idx].name = e.target.value;
                      newFeatures[idx].slug = e.target.value.toLowerCase().replace(/\s+/g, '-');
                      setFeatures(newFeatures);
                    }} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-600">Feature Slug</label>
                    <Input placeholder="e.g. max-storage" value={feature.slug} onChange={e => {
                      const newFeatures = [...features];
                      newFeatures[idx].slug = e.target.value;
                      setFeatures(newFeatures);
                    }} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-600">Default Value</label>
                    <Input placeholder="e.g. 5GB or false" value={feature.defaultValue} onChange={e => {
                      const newFeatures = [...features];
                      newFeatures[idx].defaultValue = e.target.value;
                      setFeatures(newFeatures);
                    }} />
                  </div>
                </div>
                <button onClick={() => setFeatures(features.filter(f => f.id !== feature.id))} className="mt-6 text-slate-400 hover:text-red-500 transition-colors">
                  <IconTrash size={18} />
                </button>
              </div>
            ))}
            {features.length === 0 && <p className="text-sm text-slate-500 italic">No features defined.</p>}
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="bg-slate-50 border-b border-slate-100 py-4 flex flex-row items-center justify-between">
            <CardTitle className="text-base">3. Pricing Plans</CardTitle>
            <button onClick={() => setPlans([...plans, { id: Date.now(), name: '', tier: 'STANDARD', priceAnnual: 0, currency: 'USD', seatMin: 1, seatMax: '' }])} className="text-xs font-bold text-brand-primary flex items-center gap-1 hover:underline">
              <IconPlus size={14} /> Add Plan
            </button>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
             {plans.map((plan, idx) => (
              <div key={plan.id} className="p-4 border border-slate-200 rounded bg-slate-50 space-y-4">
                <div className="flex justify-between items-start">
                   <h4 className="text-sm font-bold text-slate-700">Plan #{idx + 1}</h4>
                   <button onClick={() => setPlans(plans.filter(p => p.id !== plan.id))} className="text-slate-400 hover:text-red-500 transition-colors"><IconTrash size={16} /></button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-600">Plan Name</label>
                    <Input placeholder="e.g. Starter" value={plan.name} onChange={e => {
                      const newPlans = [...plans]; newPlans[idx].name = e.target.value; setPlans(newPlans);
                    }} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-600">Tier</label>
                    <select className="w-full h-10 px-3 bg-white border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-brand-mid" value={plan.tier} onChange={e => {
                      const newPlans = [...plans]; newPlans[idx].tier = e.target.value; setPlans(newPlans);
                    }}>
                      <option value="STANDARD">Standard</option>
                      <option value="PRO">Pro</option>
                      <option value="ENTERPRISE">Enterprise</option>
                      <option value="CUSTOM">Custom</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-600">Annual Price (USD)</label>
                    <Input type="number" placeholder="1000" value={plan.priceAnnual} onChange={e => {
                      const newPlans = [...plans]; newPlans[idx].priceAnnual = parseInt(e.target.value) || 0; setPlans(newPlans);
                    }} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-600">Min Seats</label>
                    <Input type="number" placeholder="1" value={plan.seatMin} onChange={e => {
                      const newPlans = [...plans]; newPlans[idx].seatMin = parseInt(e.target.value) || 1; setPlans(newPlans);
                    }} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-600">Max Seats (Optional)</label>
                    <Input type="number" placeholder="Unlimited" value={plan.seatMax} onChange={e => {
                      const newPlans = [...plans]; newPlans[idx].seatMax = e.target.value; setPlans(newPlans);
                    }} />
                  </div>
                </div>
              </div>
            ))}
            {plans.length === 0 && <p className="text-sm text-slate-500 italic">No plans defined.</p>}
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="bg-slate-50 border-b border-slate-100 py-4 flex flex-row items-center justify-between">
            <CardTitle className="text-base">4. Add-on Modules</CardTitle>
            <button onClick={() => setAddons([...addons, { id: Date.now(), name: '', slug: '', priceAnnual: 0 }])} className="text-xs font-bold text-brand-primary flex items-center gap-1 hover:underline">
              <IconPlus size={14} /> Add Module
            </button>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
             {addons.map((addon, idx) => (
              <div key={addon.id} className="flex items-start gap-4 p-4 border border-slate-200 rounded bg-slate-50">
                <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-600">Module Name</label>
                    <Input placeholder="e.g. SSO Integration" value={addon.name} onChange={e => {
                      const newAddons = [...addons]; newAddons[idx].name = e.target.value; newAddons[idx].slug = e.target.value.toLowerCase().replace(/\s+/g, '-'); setAddons(newAddons);
                    }} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-600">Module Slug</label>
                    <Input placeholder="e.g. sso-integration" value={addon.slug} onChange={e => {
                      const newAddons = [...addons]; newAddons[idx].slug = e.target.value; setAddons(newAddons);
                    }} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-600">Annual Price (USD)</label>
                    <Input type="number" placeholder="500" value={addon.priceAnnual} onChange={e => {
                      const newAddons = [...addons]; newAddons[idx].priceAnnual = parseInt(e.target.value) || 0; setAddons(newAddons);
                    }} />
                  </div>
                </div>
                <button onClick={() => setAddons(addons.filter(a => a.id !== addon.id))} className="mt-6 text-slate-400 hover:text-red-500 transition-colors">
                  <IconTrash size={18} />
                </button>
              </div>
            ))}
            {addons.length === 0 && <p className="text-sm text-slate-500 italic">No add-ons defined.</p>}
          </CardContent>
        </Card>

      </div>
    </div>
  );
};
