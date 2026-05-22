import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { 
  IconBell, 
  IconChevronDown,
  IconUser,
  IconKey,
  IconLogout,
  IconMenu2,
  IconActivity,
  IconX,
  IconChevronRight
} from '@tabler/icons-react';
import { cn } from '../../lib/utils';
import { useAuthStore } from '../../store/useAuthStore';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "shared-ui/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "shared-ui/components/ui/popover";
import { Avatar, AvatarFallback, AvatarImage } from "shared-ui/components/ui/avatar";
import { NotificationTray, initialMockNotifications, NotificationGroup } from './NotificationTray';
import { toast } from 'sonner';

export const TopBar = () => {
  const { user, logout, setRole } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<NotificationGroup[]>(initialMockNotifications);
  const [healthStatus, setHealthStatus] = useState<{status: string, lastChecked: string} | null>(null);
  const [customerName, setCustomerName] = useState<string | null>(null);

  const unreadCount = notifications.reduce((acc, group) => acc + group.items.filter(item => !item.isRead).length, 0);

  useEffect(() => {
    const fetchHealth = () => {
      fetch('/api/health')
        .then(res => res.json())
        .then(data => setHealthStatus(data))
        .catch(() => setHealthStatus({ status: 'Outage', lastChecked: new Date().toISOString() }));
    };
    
    fetchHealth();
    const interval = setInterval(fetchHealth, 60000);
    return () => clearInterval(interval);
  }, []);

  const pathSegments = location.pathname.split('/').filter(Boolean);
  const isCustomerDetail = pathSegments[0] === 'admin' && pathSegments[1] === 'customers' && pathSegments.length >= 3;
  const isSubscriptionDetail = isCustomerDetail && pathSegments[3] === 'subscriptions' && pathSegments.length === 5;
  const currentOrgId = isCustomerDetail ? pathSegments[2] : null;
  const currentSubId = isSubscriptionDetail ? pathSegments[4] : null;

  const [productName, setProductName] = useState<string | null>(null);

  useEffect(() => {
    if (isCustomerDetail && currentOrgId) {
      fetch(`/api/customers/${currentOrgId}`)
        .then(res => res.json())
        .then(data => setCustomerName(data.name))
        .catch(() => setCustomerName(null));
    } else {
      setCustomerName(null);
    }
  }, [isCustomerDetail, currentOrgId]);

  useEffect(() => {
    if (isSubscriptionDetail && currentSubId) {
      fetch(`/api/subscriptions/${currentSubId}`)
        .then(res => res.json())
        .then(subData => {
          if (subData) {
            fetch('/api/plans').then(res => res.json()).then(plans => {
              const plan = plans.find((p: any) => p.id === subData.planId);
              if (plan) {
                fetch('/api/products').then(res => res.json()).then(products => {
                  const prod = products.find((p: any) => p.id === plan.productId);
                  if (prod) setProductName(prod.name);
                });
              }
            });
          }
        })
        .catch(() => setProductName(null));
    } else {
      setProductName(null);
    }
  }, [isSubscriptionDetail, currentSubId]);

  const renderTitle = () => {
    if (isCustomerDetail) {
      return (
        <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
          <Link to="/admin/customers" className="hover:text-brand-mid transition-colors">Customers</Link>
          <IconChevronRight size={14} />
          {isSubscriptionDetail ? (
            <>
              <Link to={`/admin/customers/${currentOrgId}`} className="hover:text-brand-mid transition-colors max-w-[200px] truncate">{customerName || 'Loading...'}</Link>
              <IconChevronRight size={14} />
              <span className="text-slate-900 font-bold max-w-[280px] truncate">{productName || 'Loading...'}</span>
            </>
          ) : (
            <span className="text-slate-900 font-bold max-w-[280px] truncate">{customerName || 'Loading...'}</span>
          )}
        </div>
      );
    }
    
    let pageName = 'Dashboard';
    if (location.pathname.includes('/customers')) pageName = 'Customers';
    else if (location.pathname.includes('/billing')) pageName = 'Billing & Invoices';
    else if (location.pathname.includes('/products')) pageName = 'Products & Plans';
    else if (location.pathname.includes('/licenses')) pageName = 'License Keys';
    else if (location.pathname.includes('/audit')) pageName = 'Audit Log';
    else if (location.pathname.includes('/settings')) pageName = 'Settings';

    return <h1 className="text-xl md:text-2xl font-black tracking-tight text-slate-900">{pageName}</h1>;
  };

  return (
    <header className="fixed top-0 right-0 left-0 md:left-[240px] h-16 bg-surface-card border-b border-border-default z-30 flex items-center justify-between px-6">
      <div className="flex items-center gap-4">
        {renderTitle()}
      </div>

      {/* Center Zone */}
      <div className="hidden lg:flex flex-1 justify-center items-center">
      </div>

      <div className="flex items-center gap-3">
        {/* System Status Pill */}
        <Popover>
          <PopoverTrigger className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200 hover:bg-slate-100 transition-colors focus:outline-none">
            <span className={cn(
              "w-2 h-2 rounded-full animate-pulse",
              healthStatus?.status === 'Operational' ? 'bg-green-500' : 
              healthStatus?.status === 'Degraded' ? 'bg-amber-500' : 'bg-red-500'
            )} />
            <span className="text-xs font-semibold text-slate-700">
              {healthStatus?.status || 'Checking...'}
            </span>
          </PopoverTrigger>
          <PopoverContent className="w-64 p-4" align="end">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <IconActivity size={18} className="text-slate-500" />
                <h4 className="font-bold text-sm">System Health</h4>
              </div>
              <p className="text-xs text-slate-600">
                Overall system status is currently <strong className={healthStatus?.status === 'Operational' ? 'text-green-600' : 'text-amber-600'}>{healthStatus?.status}</strong>.
              </p>
              <div className="text-[10px] text-slate-400">
                Last checked: {healthStatus?.lastChecked ? new Date(healthStatus.lastChecked).toLocaleTimeString() : '...'}
              </div>
            </div>
          </PopoverContent>
        </Popover>

        {/* Notifications */}
        <button 
          onClick={() => setShowNotifications(true)}
          className="relative p-2 text-slate-500 hover:bg-slate-100 transition-colors rounded-full group outline-none"
        >
          <IconBell size={20} stroke={1.5} />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-500 text-[10px] font-bold text-white flex items-center justify-center rounded-full border-2 border-white leading-none">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>

        <NotificationTray 
          open={showNotifications} 
          onOpenChange={setShowNotifications} 
          notifications={notifications}
          setNotifications={setNotifications}
        />

        <div className="w-px h-6 bg-slate-200 mx-1" />

        {/* User Profile Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-3 p-1 pl-2 hover:bg-slate-100 transition-colors rounded-full group outline-none">
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-sm font-bold text-slate-700 leading-tight">{user?.name}</span>
              <span className="text-[10px] font-semibold text-brand-mid uppercase tracking-wider">{user?.role.replace('_', ' ')}</span>
            </div>
            <Avatar className="h-8 w-8 border-2 border-transparent group-hover:border-brand-mid/30 transition-all">
              <AvatarImage src={user?.avatarUrl} />
              <AvatarFallback>{user?.name?.charAt(0) || 'U'}</AvatarFallback>
            </Avatar>
            <IconChevronDown size={14} className="text-slate-400" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 mt-2">
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">{user?.name}</p>
                <p className="text-xs leading-none text-muted-foreground">{user?.email}</p>
              </div>
            </DropdownMenuLabel>
            
            <DropdownMenuSeparator className="md:hidden" />
            <div className="md:hidden px-2 py-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Switch Role</div>
            <DropdownMenuItem onClick={() => setRole('SUPER_ADMIN')} className="md:hidden cursor-pointer focus:bg-brand-light focus:text-brand-primary">Super Admin</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setRole('BILLING_ADMIN')} className="md:hidden cursor-pointer focus:bg-brand-light focus:text-brand-primary">Billing Admin</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setRole('PRODUCT_ADMIN')} className="md:hidden cursor-pointer focus:bg-brand-light focus:text-brand-primary">Product Admin</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setRole('SUPPORT')} className="md:hidden cursor-pointer focus:bg-brand-light focus:text-brand-primary">Support Admin</DropdownMenuItem>

            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => toast.info('Profile settings opened')} className="cursor-pointer gap-2 focus:bg-brand-light focus:text-brand-primary">
              <IconUser size={16} /> Profile
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => toast.info('Change password dialog opened')} className="cursor-pointer gap-2 focus:bg-brand-light focus:text-brand-primary">
              <IconKey size={16} /> Change Password
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => { logout(); window.location.href = 'http://localhost:3000'; }} className="cursor-pointer gap-2 text-red-600 focus:bg-red-50 focus:text-red-700">
              <IconLogout size={16} /> Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
};
