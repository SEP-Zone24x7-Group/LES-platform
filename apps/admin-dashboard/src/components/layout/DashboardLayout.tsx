import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  IconHome,
  IconUsers,
  IconFileInvoice,
  IconKey,
  IconDots,
  IconBox,
  IconShieldCheck,
  IconSettings,
  IconHelpCircle,
  IconLogout
} from '@tabler/icons-react';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { cn } from '../../lib/utils';
import { useAuthStore } from '../../store/useAuthStore';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const { user, logout } = useAuthStore();
  const [showMobileMore, setShowMobileMore] = useState(false);

  return (
    <div className="min-h-screen bg-surface-page">
      <Sidebar />
      <TopBar />

      {/* Content Area */}
      <main className="pt-16 md:pl-[240px] pb-20 md:pb-0 min-h-screen transition-all">
        <div className="p-4 md:p-8 max-w-full mx-auto overflow-x-hidden">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Tab Bar */}
      <nav className="fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-border-default z-40 md:hidden flex items-center justify-around px-2">
        <MobileNavItem to="/admin" icon={IconHome} label="Home" />
        <MobileNavItem to="/admin/customers" icon={IconUsers} label="Customers" />

        {(user?.role === 'SUPER_ADMIN' || user?.role === 'BILLING_ADMIN') ? (
          <MobileNavItem to="/admin/billing" icon={IconFileInvoice} label="Billing" />
        ) : (user?.role === 'PRODUCT_ADMIN') ? (
          <MobileNavItem to="/admin/products" icon={IconBox} label="Products" />
        ) : null}

        <MobileNavItem to="/admin/licenses" icon={IconKey} label="Licenses" />

        <button
          onClick={() => setShowMobileMore(!showMobileMore)}
          className={cn(
            "flex flex-col items-center justify-center gap-1 min-w-[64px] transition-colors",
            showMobileMore ? "text-brand-primary" : "text-slate-500 hover:text-brand-mid"
          )}
        >
          <IconDots size={24} stroke={1.5} />
          <span className="text-[10px] font-medium">More</span>
        </button>
      </nav>

      {/* Mobile More Bottom Sheet */}
      {showMobileMore && (
        <div className="md:hidden fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 animate-in fade-in" onClick={() => setShowMobileMore(false)}>
          <div
            className="w-full bg-white rounded-t-2xl shadow-xl animate-in slide-in-from-bottom-full overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            <div className="w-12 h-1 bg-slate-200 rounded-full mx-auto my-3" />
            <div className="px-6 pb-8 space-y-2">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">More Options</h3>

              {user?.role === 'SUPER_ADMIN' && (
                <NavLink onClick={() => setShowMobileMore(false)} to="/admin/audit" className={({ isActive }) => cn("flex items-center gap-3 p-3 rounded-lg transition-colors", isActive ? "bg-brand-50 text-brand-primary" : "text-slate-700 hover:bg-slate-50")}>
                  <IconShieldCheck size={20} /> <span className="font-semibold">Audit Log</span>
                </NavLink>
              )}

              {(user?.role === 'SUPER_ADMIN' || user?.role === 'PRODUCT_ADMIN') && (
                <NavLink onClick={() => setShowMobileMore(false)} to="/admin/products" className={({ isActive }) => cn("flex items-center gap-3 p-3 rounded-lg transition-colors", isActive ? "bg-brand-50 text-brand-primary" : "text-slate-700 hover:bg-slate-50")}>
                  <IconBox size={20} /> <span className="font-semibold">Products & Plans</span>
                </NavLink>
              )}

              {user?.role === 'SUPER_ADMIN' && (
                <NavLink onClick={() => setShowMobileMore(false)} to="/admin/settings" className={({ isActive }) => cn("flex items-center gap-3 p-3 rounded-lg transition-colors", isActive ? "bg-brand-50 text-brand-primary" : "text-slate-700 hover:bg-slate-50")}>
                  <IconSettings size={20} /> <span className="font-semibold">Settings</span>
                </NavLink>
              )}

              <NavLink onClick={() => setShowMobileMore(false)} to="/admin/help" className={({ isActive }) => cn("flex items-center gap-3 p-3 rounded-lg transition-colors", isActive ? "bg-brand-50 text-brand-primary" : "text-slate-700 hover:bg-slate-50")}>
                <IconHelpCircle size={20} /> <span className="font-semibold">Help & docs</span>
              </NavLink>

              <button
                onClick={() => { setShowMobileMore(false); logout(); window.location.href = 'http://localhost:3000'; }}
                className="w-full flex items-center gap-3 p-3 rounded-lg text-slate-700 hover:bg-red-50 hover:text-red-500 transition-colors"
              >
                <IconLogout size={20} /> <span className="font-semibold">Sign out</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const MobileNavItem = ({ to, icon: Icon, label }: { to: string, icon: any, label: string }) => (
  <NavLink
    to={to}
    end={to === '/admin'}
    className={({ isActive }) => cn(
      "flex flex-col items-center justify-center gap-1 min-w-[64px] transition-colors",
      isActive ? "text-brand-primary" : "text-slate-500"
    )}
  >
    <Icon size={24} stroke={1.5} />
    <span className="text-[10px] font-medium">{label}</span>
  </NavLink>
);
