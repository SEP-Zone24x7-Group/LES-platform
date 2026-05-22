import React, { useState } from 'react';
import { 
  IconSettings, IconUsers, IconFileInvoice, IconBell, IconPlus, IconDots, IconShieldCheck, IconEdit, IconUserX
} from '@tabler/icons-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "shared-ui/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "shared-ui/components/ui/card";
import { Input } from "shared-ui/components/ui/input";
import { Badge } from "shared-ui/components/ui/badge";
import { cn } from '../../lib/utils';
import { useAuthStore } from '../../store/useAuthStore';

export const SettingsPage = () => {
  const { user } = useAuthStore();
  const [activeSection, setActiveSection] = useState('admin');

  if (user?.role !== 'SUPER_ADMIN') {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white border border-dashed border-border-default rounded-xl animate-in fade-in">
         <IconAlertCircle size={48} className="text-red-300 mb-4" />
         <h3 className="text-sm font-semibold text-slate-900">Unauthorized Access</h3>
         <p className="text-xs text-slate-500 mt-1">Only Super Admins can access settings.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row gap-8 animate-in fade-in duration-500">
      {/* Settings Nav */}
      <aside className="w-full lg:w-64 space-y-1">
        <NavBtn active={activeSection === 'general'} onClick={() => setActiveSection('general')} icon={IconSettings} label="General" />
        <NavBtn active={activeSection === 'admin'} onClick={() => setActiveSection('admin')} icon={IconUsers} label="Admin Users" />
        <NavBtn active={activeSection === 'invoice'} onClick={() => setActiveSection('invoice')} icon={IconFileInvoice} label="Invoice Settings" />
        <NavBtn active={activeSection === 'notification'} onClick={() => setActiveSection('notification')} icon={IconBell} label="Notification Settings" />
      </aside>

      {/* Settings Content */}
      <div className="flex-1 space-y-6">
        {activeSection === 'admin' && (
          <>
            <div className="flex justify-between items-center">
              <div className="space-y-1">
                <h2 className="text-xl font-bold text-slate-900 tracking-tight">Admin User Accounts</h2>
                <p className="text-xs text-slate-500 font-medium">Manage internal access and permissions for LES administrators.</p>
              </div>
              <button className="btn-primary flex items-center gap-2">
                <IconPlus size={18} /> Invite Admin
              </button>
            </div>

            <Card className="border-border-default shadow-sm overflow-hidden">
               <Table>
                 <TableHeader className="bg-slate-50 uppercase tracking-wider text-[10px] font-bold">
                    <TableRow>
                      <TableHead>Admin User</TableHead>
                      <TableHead>Account Status</TableHead>
                      <TableHead>Security</TableHead>
                      <TableHead>Last Activity</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                 </TableHeader>
                 <TableBody>
                   <TableRow className="h-14">
                      <TableCell>
                        <div className="flex items-center gap-3">
                           <div className="h-8 w-8 rounded-full bg-brand-light flex items-center justify-center font-bold text-brand-primary text-xs shadow-sm">AJ</div>
                           <div className="flex flex-col">
                             <span className="text-sm font-bold text-slate-900">Arjuna J.</span>
                             <span className="text-xs text-slate-400 font-medium">arjuna@les.com</span>
                           </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className="bg-blue-50 text-blue-700 border-blue-200 uppercase text-[9px] font-bold tracking-widest">SUPER_ADMIN</Badge>
                      </TableCell>
                      <TableCell>
                         <div className="flex items-center gap-1.5 text-green-600">
                           <IconShieldCheck size={14} />
                           <span className="text-[10px] font-bold uppercase tracking-wider">MFA Enabled</span>
                         </div>
                      </TableCell>
                      <TableCell>
                         <span className="text-xs text-slate-500 font-medium whitespace-nowrap font-mono">08 May 2026, 05:22</span>
                      </TableCell>
                      <TableCell className="text-right">
                         <div className="flex justify-end gap-1">
                           <button className="p-2 hover:bg-slate-100 rounded-md text-slate-400 transition-colors" title="Edit Permissions"><IconEdit size={16} /></button>
                           <button className="p-2 hover:bg-red-50 rounded-md text-slate-400 hover:text-red-500 transition-colors" title="Deactivate"><IconUserX size={16} /></button>
                         </div>
                      </TableCell>
                   </TableRow>
                   <TableRow className="h-14">
                      <TableCell>
                        <div className="flex items-center gap-3">
                           <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-500 text-xs shadow-sm">JD</div>
                           <div className="flex flex-col">
                             <span className="text-sm font-bold text-slate-900">John Doe</span>
                             <span className="text-xs text-slate-400 font-medium">john@les.com</span>
                           </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className="bg-slate-100 text-slate-600 border-slate-200 uppercase text-[9px] font-bold tracking-widest">BILLING_ADMIN</Badge>
                      </TableCell>
                      <TableCell>
                         <div className="flex items-center gap-1.5 text-amber-500">
                           <IconAlertCircle size={14} />
                           <span className="text-[10px] font-bold uppercase tracking-wider">MFA Required</span>
                         </div>
                      </TableCell>
                      <TableCell>
                         <span className="text-xs text-slate-500 font-medium whitespace-nowrap font-mono">07 May 2026, 14:10</span>
                      </TableCell>
                      <TableCell className="text-right">
                         <div className="flex justify-end gap-1">
                           <button className="p-2 hover:bg-slate-100 rounded-md text-slate-400 transition-colors"><IconEdit size={16} /></button>
                           <button className="p-2 hover:bg-red-50 rounded-md text-slate-400 hover:text-red-500 transition-colors"><IconUserX size={16} /></button>
                         </div>
                      </TableCell>
                   </TableRow>
                 </TableBody>
               </Table>
            </Card>

            {/* MFA Warning Banner */}
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-center gap-3 text-amber-800">
               <IconAlertCircle size={20} />
               <div className="text-sm">
                 <span className="font-bold">Security Alert:</span> 2 admin account(s) with elevated roles do not have MFA enabled.
                 <button className="ml-3 font-bold underline hover:no-underline">Send reminders</button>
               </div>
            </div>
          </>
        )}

        {activeSection === 'general' && (
          <div className="space-y-6">
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-slate-900 tracking-tight">General Configuration</h2>
              <p className="text-xs text-slate-500 font-medium">Manage top-level settings for the dashboard instance.</p>
            </div>
            <Card className="border-border-default shadow-sm">
              <CardContent className="p-6 space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-900">Company Name</label>
                  <Input defaultValue="LES Corp" className="max-w-md bg-slate-50" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-900">Support Email</label>
                  <Input defaultValue="support@les.com" className="max-w-md bg-slate-50" />
                </div>
                <div className="pt-4 border-t border-border-default flex justify-end">
                   <button className="h-10 px-6 bg-brand-primary text-white text-sm font-bold rounded-lg hover:bg-brand-primary/90 transition-colors shadow-sm">Save Changes</button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeSection === 'invoice' && (
          <div className="space-y-6">
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-slate-900 tracking-tight">Invoice Settings</h2>
              <p className="text-xs text-slate-500 font-medium">Configure global defaults for outgoing invoices.</p>
            </div>
            <Card className="border-border-default shadow-sm">
              <CardContent className="p-6 space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-900">Default Payment Terms</label>
                  <Input defaultValue="Net 30" className="max-w-md bg-slate-50" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-900">Tax Registration Number</label>
                  <Input defaultValue="GB123456789" className="max-w-md bg-slate-50" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-900">Invoice Footer Notes</label>
                  <textarea className="w-full max-w-md h-24 p-3 rounded-md border border-border-default bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-mid/20 focus:border-brand-mid transition-all" defaultValue="Thank you for your business. For wire instructions, please reference the attached PDF." />
                </div>
                <div className="pt-4 border-t border-border-default flex justify-end">
                   <button className="h-10 px-6 bg-brand-primary text-white text-sm font-bold rounded-lg hover:bg-brand-primary/90 transition-colors shadow-sm">Save Changes</button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeSection === 'notification' && (
          <div className="space-y-6">
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-slate-900 tracking-tight">Notification Settings</h2>
              <p className="text-xs text-slate-500 font-medium">Manage alerting rules for events like new customers and payments.</p>
            </div>
            <Card className="border-border-default shadow-sm">
              <CardContent className="p-6 space-y-6">
                <div className="flex items-center justify-between border-b border-border-default pb-4">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">New Customer Alert</h3>
                    <p className="text-xs text-slate-500">Notify when a new subscription is activated.</p>
                  </div>
                  <div className="w-10 h-5 bg-brand-mid rounded-full relative cursor-pointer shadow-inner">
                    <div className="absolute right-1 top-1 w-3 h-3 bg-white rounded-full"></div>
                  </div>
                </div>
                <div className="flex items-center justify-between border-b border-border-default pb-4">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">Payment Overdue</h3>
                    <p className="text-xs text-slate-500">Send an internal alert when invoices are 7 days past due.</p>
                  </div>
                  <div className="w-10 h-5 bg-brand-mid rounded-full relative cursor-pointer shadow-inner">
                    <div className="absolute right-1 top-1 w-3 h-3 bg-white rounded-full"></div>
                  </div>
                </div>
                <div className="flex items-center justify-between pb-2">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">Daily Digest</h3>
                    <p className="text-xs text-slate-500">Receive a daily summary of system activities at 8:00 AM UTC.</p>
                  </div>
                  <div className="w-10 h-5 bg-slate-200 border border-slate-300 rounded-full relative cursor-pointer shadow-inner">
                    <div className="absolute left-1 top-1 w-3 h-3 bg-white border border-slate-300 rounded-full shadow-sm"></div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

const NavBtn = ({ active, onClick, icon: Icon, label }: any) => (
  <button 
    onClick={onClick}
    className={cn(
      "w-full flex items-center gap-3 px-4 py-2.5 rounded-md text-sm font-semibold transition-all group",
      active 
        ? "bg-brand-light text-brand-primary border border-brand-primary/10 shadow-sm" 
        : "text-slate-600 hover:bg-slate-100"
    )}
  >
    <Icon size={18} className={cn(active ? "text-brand-primary" : "text-slate-400 group-hover:text-slate-600")} />
    {label}
  </button>
);

const IconAlertCircle = (props: any) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);
