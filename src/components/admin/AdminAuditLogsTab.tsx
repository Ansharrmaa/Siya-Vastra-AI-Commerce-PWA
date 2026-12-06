import React, { useMemo, useState } from 'react';
import { RefreshCw, Search, ShieldAlert } from 'lucide-react';
import { AdminAuditLogDTO } from '@/types/admin';

interface AdminAuditLogsTabProps {
  logs: AdminAuditLogDTO[];
  loading: boolean;
  onRefresh: () => void;
}

export const AdminAuditLogsTab: React.FC<AdminAuditLogsTabProps> = ({
  logs,
  loading,
  onRefresh,
}) => {
  const [query, setQuery] = useState('');

  const filteredLogs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return logs;
    return logs.filter((l) =>
      `${l.actorUsername} ${l.action} ${l.targetType} ${l.targetId} ${l.details}`
        .toLowerCase()
        .includes(q)
    );
  }, [logs, query]);

  return (
    <section className="glass-surface-elevated rounded-3xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-rose-50 text-[#881337] flex items-center justify-center">
            <ShieldAlert className="w-4 h-4" />
          </span>
          <div>
            <h2 className="text-lg font-serif font-bold text-slate-900">Admin Security Audit Trail</h2>
            <p className="text-xs text-slate-500">
              Immutable log of admin creations, role edits, bulk catalog changes, refunds &amp; promos
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 bg-white text-xs font-bold text-[#881337] hover:bg-rose-50 cursor-pointer disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Logs</span>
        </button>
      </div>

      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-rose-900/50 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter by actor, action, or target..."
          className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:border-[#881337]"
        />
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white">
        <table className="w-full text-left text-xs">
          <thead className="bg-rose-50/70 text-[#881337] uppercase text-[10px] tracking-wider">
            <tr>
              <th className="px-4 py-3">Timestamp</th>
              <th className="px-4 py-3">Actor</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Target</th>
              <th className="px-4 py-3">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredLogs.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  No audit events recorded yet.
                </td>
              </tr>
            ) : (
              filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-rose-50/30">
                  <td className="px-4 py-2.5 text-slate-500 whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-2.5 font-bold text-slate-900">{log.actorUsername}</td>
                  <td className="px-4 py-2.5">
                    <span className="px-2 py-0.5 rounded-full bg-rose-50 text-[#881337] font-mono text-[10px] font-bold">
                      {log.action}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-slate-700 font-mono">
                    {log.targetType} #{log.targetId}
                  </td>
                  <td className="px-4 py-2.5 text-slate-600">{log.details}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
};
