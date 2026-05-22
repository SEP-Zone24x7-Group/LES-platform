import React, { useState } from 'react';
import { 
  IconX, 
  IconCheck, 
  IconAlertCircle, 
  IconReceipt, 
  IconClock, 
  IconKey,
  IconTrash
} from '@tabler/icons-react';
import { 
  Sheet, 
  SheetContent, 
  SheetHeader, 
  SheetTitle,
} from "shared-ui/components/ui/sheet";
import { cn } from '../../lib/utils';
import { ScrollArea } from "shared-ui/components/ui/scroll-area";

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  body: string;
  time: string;
  isRead: boolean;
  icon: any;
  color: string;
}

export interface NotificationGroup {
  id: string;
  group: string;
  items: NotificationItem[];
}

interface NotificationTrayProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  notifications: NotificationGroup[];
  setNotifications: React.Dispatch<React.SetStateAction<NotificationGroup[]>>;
}

export const initialMockNotifications: NotificationGroup[] = [
  {
    id: '1',
    group: 'Today',
    items: [
      {
        id: 'n1',
        type: 'billing',
        title: 'Payment Confirmation Required',
        body: 'Acme Ltd (INV-2026-00045) awaiting bank transfer verification.',
        time: '2h ago',
        isRead: false,
        icon: IconReceipt,
        color: 'text-brand-mid'
      },
      {
        id: 'n2',
        type: 'status',
        title: 'Subscription Expired',
        body: 'Globex Corp (ORG-042) has entered EXPIRED state.',
        time: '4h ago',
        isRead: false,
        icon: IconAlertCircle,
        color: 'text-red-500'
      }
    ]
  },
  {
    id: '2',
    group: 'Yesterday',
    items: [
      {
        id: 'n3',
        type: 'warning',
        title: 'Grace Period Warning',
        body: 'Initech (ORG-088) grace period ends in 48 hours.',
        time: '1d ago',
        isRead: true,
        icon: IconClock,
        color: 'text-amber-500'
      }
    ]
  }
];

export const NotificationTray: React.FC<NotificationTrayProps> = ({ open, onOpenChange, notifications, setNotifications }) => {

  const handleMarkAllRead = () => {
    setNotifications(prev => prev.map(group => ({
      ...group,
      items: group.items.map(item => ({ ...item, isRead: true }))
    })));
  };

  const handleClearRead = () => {
    setNotifications(prev => prev.map(group => ({
      ...group,
      items: group.items.filter(item => !item.isRead)
    })).filter(group => group.items.length > 0));
  };

  const handleMarkAsRead = (groupId: string, itemId: string) => {
    setNotifications(prev => prev.map(group => group.id === groupId ? {
      ...group,
      items: group.items.map(item => item.id === itemId ? { ...item, isRead: true } : item)
    } : group));
  };

  const handleDelete = (groupId: string, itemId: string) => {
    setNotifications(prev => prev.map(group => group.id === groupId ? {
      ...group,
      items: group.items.filter(item => item.id !== itemId)
    } : group).filter(group => group.items.length > 0));
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-[450px] p-0 flex flex-col border-l border-white/20 bg-white/40 backdrop-blur-2xl shadow-2xl">
        <div className="absolute inset-0 bg-white/60 -z-10" />
        <SheetHeader className="p-6 border-b border-border-default/30 space-y-4 pt-12 sm:pt-6">
          <div className="flex items-center justify-between pr-8 sm:pr-0">
            <SheetTitle className="text-xl font-bold text-slate-900">Notifications</SheetTitle>
            <div className="flex items-center gap-3">
              <button onClick={handleMarkAllRead} className="text-xs font-bold text-brand-mid hover:underline transition-all">Mark all read</button>
              <button onClick={handleClearRead} className="text-xs font-bold text-slate-500 hover:text-red-500 hover:underline transition-all">Clear read</button>
            </div>
          </div>
        </SheetHeader>
        
        <ScrollArea className="flex-1">
          <div className="p-0">
            {notifications.map((group) => (
              <div key={group.id} className="mb-2">
                <div className="px-6 py-2 bg-slate-900/5 backdrop-blur-sm border-y border-white/20">
                  <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">{group.group}</span>
                </div>
                <div className="divide-y divide-white/20">
                  {group.items.map((item) => (
                    <div 
                      key={item.id} 
                      className={cn(
                        "group/item p-5 hover:bg-white/60 transition-colors relative border-l-4",
                        item.isRead ? "border-transparent opacity-70" : "border-brand-mid bg-white/80"
                      )}
                    >
                      <div className="flex gap-4">
                        <div className="shrink-0 mt-1">
                          <item.icon size={18} className={item.color} />
                        </div>
                        <div className="space-y-1 flex-1 pr-16">
                          <h4 className="text-sm font-bold text-slate-900 leading-tight">{item.title}</h4>
                          <p className="text-xs text-slate-600 leading-relaxed">{item.body}</p>
                          <span className="text-[10px] font-semibold text-slate-500 uppercase">{item.time}</span>
                        </div>
                        
                        {/* Hover Actions */}
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-1 opacity-0 group-hover/item:opacity-100 transition-opacity">
                          {!item.isRead && (
                            <button 
                              onClick={() => handleMarkAsRead(group.id, item.id)}
                              className="p-1.5 text-brand-mid hover:bg-brand-light rounded-md transition-colors"
                              title="Mark as read"
                            >
                              <IconCheck size={16} />
                            </button>
                          )}
                          <button 
                            onClick={() => handleDelete(group.id, item.id)}
                            className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors"
                            title="Delete"
                          >
                            <IconTrash size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            {notifications.length === 0 && (
              <div className="p-8 text-center text-slate-500">
                <p className="text-sm">You have no notifications.</p>
              </div>
            )}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
};
