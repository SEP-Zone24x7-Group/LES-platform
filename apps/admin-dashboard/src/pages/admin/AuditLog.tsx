import React, { useState, useEffect } from 'react';
import { 
  IconShieldCheck, IconFilter, IconDownload, IconChevronDown, IconChevronRight, IconSearch, IconCalendar, IconAlertCircle
} from '@tabler/icons-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "shared-ui/components/ui/table";
import { Card, CardContent } from "shared-ui/components/ui/card";
import { Badge } from "shared-ui/components/ui/badge";
import { Input } from "shared-ui/components/ui/input";
import { cn } from '../../lib/utils';
import { useAuthStore } from '../../store/useAuthStore';

export const AuditLogPage = () => {
  const { user } = useAuthStore();
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  if (user?.role !== 'SUPER_ADMIN') {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white border border-dashed border-border-default rounded-xl">
         <IconAlertCircle size={48} className="text-red-300 mb-4" />
         <h3 className="text-sm font-semibold text-slate-900">Unauthorized Access</h3>
         <p className="text-xs text-slate-500 mt-1">Only Super Admins can view audit logs.</p>
      </div>
    );
  }

  useEffect(() => {
    fetch('/api/audit-logs')
      .then(res => res.json())
      .then(data => {
        setLogs(data);
        setLoading(false);
      });
  }, []);

  const toggleRow = (id: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(id)) newExpanded.delete(id);
    else newExpanded.add(id);
    setExpandedRows(newExpanded);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Filters Bar */}
      <Card className="border-border-default shadow-sm bg-white">
        <CardContent className="p-4 flex flex-wrap items-center gap-4">
          <div className="relative flex-1 min-w-[200px]">
             <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
             <Input placeholder="Search logs..." className="pl-10 h-10 border-slate-200" />
          </div>
          <div className="flex items-center gap-2 px-3 py-2 border border-border-default rounded-md text-xs font-semibold text-slate-600 cursor-pointer hover:bg-slate-50">
            <IconFilter size={14} /> Actor
          </div>
          <div className="flex items-center gap-2 px-3 py-2 border border-border-default rounded-md text-xs font-semibold text-slate-600 cursor-pointer hover:bg-slate-50">
            Entity
          </div>
          <div className="flex items-center gap-2 px-3 py-2 border border-border-default rounded-md text-xs font-semibold text-slate-600 cursor-pointer hover:bg-slate-50">
            <IconCalendar size={14} /> Date Range
          </div>
          
          <div className="ml-auto flex items-center gap-4">
            <button className="text-xs font-bold text-brand-mid hover:underline">Clear</button>
            <button className="flex items-center gap-2 h-10 px-4 border border-border-default rounded-md text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors">
              <IconDownload size={14} /> Export
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Main Table */}
      <Card className="border-border-default shadow-sm overflow-hidden bg-white">
        {loading ? (
          <div className="p-20 text-center text-slate-400">Loading audit history...</div>
        ) : (
          <Table>
            <TableHeader className="bg-slate-50 uppercase tracking-wider text-[10px] font-bold">
              <TableRow>
                <TableHead className="w-10"></TableHead>
                <TableHead>Timestamp</TableHead>
                <TableHead>Actor</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Entity</TableHead>
                <TableHead>IP Address</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.map((log) => (
                <React.Fragment key={log.id}>
                  <TableRow 
                    className={cn(
                      "cursor-pointer hover:bg-slate-50 transition-colors h-14",
                      expandedRows.has(log.id) && "bg-slate-50/80"
                    )}
                    onClick={() => toggleRow(log.id)}
                  >
                    <TableCell>
                      {expandedRows.has(log.id) ? <IconChevronDown size={14} className="text-brand-mid" /> : <IconChevronRight size={14} className="text-slate-300" />}
                    </TableCell>
                    <TableCell className="text-[11px] font-medium text-slate-500 whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                    </TableCell>
                    <TableCell className="font-bold text-slate-900">{log.actorId}</TableCell>
                    <TableCell>
                      <code className="text-[10px] bg-slate-100 px-2 py-1 rounded text-slate-600 font-bold">{log.action}</code>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <Badge variant="outline" className="bg-slate-50 text-slate-500 text-[9px] font-bold border-slate-200">{log.entityType}</Badge>
                        <span className="font-mono text-[10px] text-brand-mid font-bold">{log.entityId}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm font-medium text-slate-700">{log.ipAddress}</TableCell>
                  </TableRow>
                  
                  {expandedRows.has(log.id) && (
                    <TableRow className="bg-slate-50/20 border-l-4 border-l-brand-mid">
                      <TableCell colSpan={6} className="p-6">
                        <div className="grid grid-cols-2 gap-8 animate-in slide-in-from-top-2 duration-300">
                          <div className="space-y-2">
                            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Before Change</h4>
                            <pre className="bg-[#0F172A] text-emerald-400 p-4 rounded-xl text-[11px] overflow-x-auto shadow-xl ring-1 ring-white/10">
                              {log.beforeJson ? JSON.stringify(JSON.parse(log.beforeJson), null, 2) : 'null'}
                            </pre>
                          </div>
                          <div className="space-y-2">
                            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">After Change</h4>
                            <pre className="bg-[#0F172A] text-brand-mid p-4 rounded-xl text-[11px] overflow-x-auto shadow-xl ring-1 ring-white/10 border-l border-brand-mid/30">
                              {log.afterJson ? JSON.stringify(JSON.parse(log.afterJson), null, 2) : 'null'}
                            </pre>
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </React.Fragment>
              ))}
            </TableBody>
          </Table>
        )}

        <div className="px-6 py-4 flex items-center justify-between bg-white border-t border-border-default">
          <span className="text-xs font-medium text-slate-500">Showing 1-{logs.length} of {logs.length} records</span>
          <div className="flex items-center gap-2">
             <button className="px-3 py-1.5 border border-border-default rounded text-xs font-semibold text-slate-400 cursor-not-allowed">Previous</button>
             <button className="px-3 py-1.5 bg-brand-primary text-white rounded text-xs font-semibold shadow-sm">1</button>
             <button className="px-3 py-1.5 border border-border-default rounded text-xs font-semibold text-slate-400 cursor-not-allowed">Next</button>
          </div>
        </div>
      </Card>
    </div>
  );
};
