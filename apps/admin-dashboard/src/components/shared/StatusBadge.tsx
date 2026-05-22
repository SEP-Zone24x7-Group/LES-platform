import React from 'react';
import { cn } from '../../lib/utils';
import { SubscriptionStatus } from 'shared-domain/admin';

interface StatusBadgeProps {
  status: SubscriptionStatus | string;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className }) => {
  const getStatusStyles = (s: string) => {
    switch (s.toUpperCase()) {
      case 'ACTIVE':
        return 'bg-status-active-bg text-status-active-text border-[#BBF7D0]';
      case 'TRIAL':
        return 'bg-status-trial-bg text-status-trial-text border-[#DBEAFE]';
      case 'GRACE':
        return 'bg-status-grace-bg text-status-grace-text border-[#FEF3C7]';
      case 'PENDING':
      case 'PENDING_PAYMENT':
        return 'bg-status-pending-bg text-status-pending-text border-[#FEF3C7]';
      case 'EXPIRED':
        return 'bg-status-expired-bg text-status-expired-text border-[#FEE2E2]';
      case 'SUSPENDED':
        return 'bg-status-suspended-bg text-status-suspended-text border-[#FEE2E2]';
      case 'CANCELLED':
        return 'bg-status-cancelled-bg text-status-cancelled-text border-[#F1F5F9]';
      case 'OVERDUE':
        return 'bg-status-overdue-bg text-status-overdue-text border-[#FECACA]';
      case 'PAID':
        return 'bg-green-50 text-green-700 border-green-200';
      case 'UNPAID':
        return 'bg-red-50 text-red-700 border-red-200';
      default:
        return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  return (
    <span className={cn(
      "px-2.5 py-0.5 rounded-full text-xs font-semibold inline-flex items-center border",
      getStatusStyles(status),
      className
    )}>
      {status.replace('_', ' ')}
    </span>
  );
};
