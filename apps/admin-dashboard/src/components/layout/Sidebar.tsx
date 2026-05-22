import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { 
  IconHome, 
  IconUsers, 
  IconFileInvoice, 
  IconBox, 
  IconKey, 
  IconShieldCheck, 
  IconSettings,
  IconHelpCircle,
  IconLogout,
  IconChevronRight,
  IconChevronUp
} from '@tabler/icons-react';
import { cn } from '../../lib/utils';
import { useAuthStore } from '../../store/useAuthStore';
import { UserRole } from 'shared-domain/admin';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "shared-ui/components/ui/dropdown-menu";

interface NavItem {
  icon: React.ElementType;
  label: string;
  route: string;
  roles: UserRole[] | 'all';
}

const primaryNav: NavItem[] = [
  { icon: IconHome, label: 'Dashboard', route: '/admin', roles: 'all' },
  { icon: IconUsers, label: 'Customers', route: '/admin/customers', roles: 'all' },
  { icon: IconFileInvoice, label: 'Billing & Invoices', route: '/admin/billing', roles: ['SUPER_ADMIN', 'BILLING_ADMIN'] },
  { icon: IconBox, label: 'Products & Plans', route: '/admin/products', roles: ['SUPER_ADMIN', 'PRODUCT_ADMIN'] },
  { icon: IconShieldCheck, label: 'Audit Log', route: '/admin/audit', roles: ['SUPER_ADMIN'] },
  { icon: IconSettings, label: 'Settings', route: '/admin/settings', roles: ['SUPER_ADMIN'] },
];

export const Sidebar = () => {
  const { user, logout, setRole } = useAuthStore();
  const [pendingInvoices, setPendingInvoices] = useState(0);

  useEffect(() => {
    // Fetch queue for billing pill
    fetch('/api/billing/queue')
      .then(res => res.json())
      .then(data => {
        setPendingInvoices(data.length || 0);
      })
      .catch(console.error);

    const handleQueueUpdate = (e: Event) => {
      const customEvent = e as CustomEvent;
      setPendingInvoices(customEvent.detail);
    };

    window.addEventListener('billing-queue-updated', handleQueueUpdate);
    return () => window.removeEventListener('billing-queue-updated', handleQueueUpdate);
  }, []);

  const hasAccess = (roles: UserRole[] | 'all') => {
    return roles === 'all' || (user && roles.includes(user.role));
  };

  return (
    <aside className="fixed left-0 top-0 hidden h-screen w-[240px] flex-col bg-surface-sidebar text-sidebar-text md:flex">
      {/* Logo Area */}
      <div className="flex h-16 items-center px-5 py-0 border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="h-8 rounded bg-brand-primary px-2 flex items-center justify-center">
            <span className="font-bold text-white tracking-wider">LES</span>
          </div>
          <span className="text-lg font-light tracking-widest text-white">ADMIN</span>
        </div>
      </div>

      {/* Primary Navigation */}
      <nav className="flex-1 space-y-0.5 px-3 py-4 overflow-y-auto">
        {primaryNav.map((item) => {
          const allowed = hasAccess(item.roles);
          const showPill = item.label === 'Billing & Invoices' && pendingInvoices > 0 && allowed;

          return (
            <NavLink
              key={item.route}
              to={allowed ? item.route : '#'}
              onClick={(e) => !allowed && e.preventDefault()}
              end={item.route === '/admin'}
              className={({ isActive }) => cn(
                "flex h-11 items-center gap-3 px-3 rounded-md transition-all duration-200 group relative",
                !allowed && "opacity-40 cursor-not-allowed",
                isActive && allowed
                  ? "bg-sidebar-active-bg text-sidebar-active shadow-sm" 
                  : allowed ? "text-sidebar-text hover:bg-white/5 hover:text-sidebar-active" : ""
              )}
            >
              {({ isActive }) => (
                <>
                  <item.icon size={20} stroke={1.5} />
                  <span className="text-sm font-medium flex-1">{item.label}</span>
                  {showPill && (
                    <span className="bg-brand-mid text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                      {pendingInvoices}
                    </span>
                  )}
                  {isActive && allowed && (
                    <div className="absolute left-0 top-3 h-5 w-1 rounded-r-full bg-brand-mid" />
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer Nav */}
      <div className="mt-auto border-t border-white/5 p-3 space-y-4">
        {/* User Chip */}
        <DropdownMenu>
          <DropdownMenuTrigger className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-md hover:bg-white/5 transition-colors group outline-none">
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-8 w-8 rounded-full bg-slate-700 flex shrink-0 items-center justify-center text-xs font-bold text-white border border-white/10 group-hover:border-white/20 transition-colors">
                {user?.name.charAt(0)}
              </div>
              <div className="flex flex-col items-start min-w-0 text-left">
                <span className="text-sm font-medium text-white truncate w-[120px]">{user?.name}</span>
                <span className="text-[10px] text-slate-400 truncate w-[120px] uppercase tracking-wider">
                  {user?.role.replace('_', ' ')}
                </span>
              </div>
            </div>
            <IconChevronUp size={16} className="text-slate-500 group-hover:text-white transition-colors shrink-0" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-[200px] mb-2 bg-surface-sidebar border-white/10 text-white shadow-xl">
            <div className="px-2 py-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Switch Role</div>
            <DropdownMenuItem onClick={() => setRole('SUPER_ADMIN')} className="text-slate-200 focus:bg-white/10 focus:text-white cursor-pointer">Super Admin</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setRole('BILLING_ADMIN')} className="text-slate-200 focus:bg-white/10 focus:text-white cursor-pointer">Billing Admin</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setRole('PRODUCT_ADMIN')} className="text-slate-200 focus:bg-white/10 focus:text-white cursor-pointer">Product Admin</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setRole('SUPPORT')} className="text-slate-200 focus:bg-white/10 focus:text-white cursor-pointer">Support Admin</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="space-y-0.5">
          <NavLink to="/admin/help" className={({ isActive }) => cn("flex h-10 items-center gap-3 px-3 rounded-md transition-colors", isActive ? "bg-sidebar-active-bg text-sidebar-active shadow-sm" : "text-sidebar-text hover:bg-white/5 hover:text-sidebar-active")}>
            <IconHelpCircle size={20} stroke={1.5} />
            <span className="text-sm font-medium">Help & docs</span>
          </NavLink>
          <button 
            onClick={() => { logout(); window.location.href = 'http://localhost:3000'; }}
            className="flex h-10 w-full items-center gap-3 px-3 rounded-md text-sidebar-text hover:bg-white/5 hover:text-red-400 transition-colors"
          >
            <IconLogout size={20} stroke={1.5} />
            <span className="text-sm font-medium">Sign out</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
