import React from 'react';
import { 
  IconBook, 
  IconCode, 
  IconLifebuoy, 
  IconMessageCircle,
  IconSearch,
  IconArrowRight
} from '@tabler/icons-react';
import { Card, CardContent } from "shared-ui/components/ui/card";
import { Input } from "shared-ui/components/ui/input";

export const HelpDocsPage = () => {
  return (
    <div className="max-w-[800px] mx-auto space-y-10 py-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="inline-flex h-12 w-12 bg-blue-50 text-blue-600 rounded-xl items-center justify-center shadow-sm border border-blue-100 mb-2">
          <IconLifebuoy size={28} />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Help & Documentation</h1>
        <p className="text-slate-500 text-sm max-w-sm mx-auto">Find answers, learn how to use the admin tools, or contact internal support.</p>
        
        <div className="relative mt-8 group max-w-[500px] mx-auto">
          <IconSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-mid transition-colors" size={20} />
          <Input 
            placeholder="Search documentation..." 
            className="w-full h-14 pl-12 rounded-xl border-border-default bg-white shadow-sm focus:ring-4 focus:ring-brand-mid/10 transition-all text-base"
          />
        </div>
      </div>

      {/* Grid of options */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        <DocCard 
          icon={IconBook}
          title="Getting Started Guide"
          description="Learn the basics of the LES Admin Dashboard and how to manage customers."
          color="text-emerald-600"
          bg="bg-emerald-50"
        />
        <DocCard 
          icon={IconCode}
          title="API Reference"
          description="Documentation for the internal billing and licensing API endpoints."
          color="text-indigo-600"
          bg="bg-indigo-50"
        />
        <DocCard 
          icon={IconMessageCircle}
          title="Support Ticketing"
          description="Raise a ticket for technical issues or escalated customer requests."
          color="text-amber-600"
          bg="bg-amber-50"
        />
      </div>

      {/* FAQ */}
      <div className="mt-12 space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Frequently Asked Questions</h2>
        <div className="divide-y divide-border-default border border-border-default rounded-xl bg-white shadow-sm">
           <FaqItem question="How do I issue a manual invoice?" answer="Go to the Billing & Invoices tab, select the customer, and click 'New Manual Invoice'. You must have BILLING_ADMIN privileges." />
           <FaqItem question="What happens when a subscription enters grace period?" answer="The customer will still have access, but a warning banner will appear in their dashboard. The grace period typically lasts 7 days." />
           <FaqItem question="How to revoke a compromised license key?" answer="Navigate to License Keys, search for the key or customer, and click the 'Revoke Key' button. The action takes effect immediately." />
        </div>
      </div>
    </div>
  );
};

const DocCard = ({ icon: Icon, title, description, color, bg }: any) => (
  <Card className="border-border-default hover:shadow-md transition-shadow cursor-pointer group">
    <CardContent className="p-6 space-y-4">
      <div className={`h-10 w-10 ${bg} ${color} rounded-lg flex items-center justify-center shadow-sm`}>
        <Icon size={20} />
      </div>
      <div>
        <h3 className="font-bold text-slate-900 mb-1 group-hover:text-brand-primary transition-colors">{title}</h3>
        <p className="text-sm text-slate-500">{description}</p>
      </div>
    </CardContent>
  </Card>
);

const FaqItem = ({ question, answer }: any) => (
  <div className="p-4 px-6 hover:bg-slate-50 transition-colors cursor-pointer group">
    <h4 className="text-sm font-bold text-slate-900 group-hover:text-brand-primary transition-colors flex justify-between">
      {question}
      <IconArrowRight size={16} className="text-slate-300 group-hover:text-brand-mid transition-transform group-hover:translate-x-1" />
    </h4>
    <p className="text-sm text-slate-500 mt-2 pr-8">{answer}</p>
  </div>
);
