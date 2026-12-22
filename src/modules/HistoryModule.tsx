import React, { useMemo, useState } from 'react';
import { Download, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const HistoryModule: React.FC = () => {
  const { activeLogs, activeProperty, notify } = useApp();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activeLogs.filter((l) => {
      const okStatus = status === 'All' || l.status === status;
      const okQ =
        !q ||
        l.actor.toLowerCase().includes(q) ||
        l.action.toLowerCase().includes(q) ||
        l.doorName.toLowerCase().includes(q) ||
        l.method.toLowerCase().includes(q);
      return okStatus && okQ;
    });
  }, [activeLogs, search, status]);

  const exportCsv = () => {
    const rows = [
      ['Timestamp', 'Door', 'Actor', 'Role', 'Action', 'Method', 'Status'],
      ...filtered.map((l) => [
        new Date(l.timestamp).toISOString(),
        l.doorName,
        l.actor,
        l.role,
        l.action,
        l.method,
        l.status,
      ]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `smart-door-history-${activeProperty.name.toLowerCase().replace(/\s+/g, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Access history exported', `${filtered.length} rows saved as CSV.`, 'success');
  };

  return (
    <div className="space-y-6">
      <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-3xl p-5">
        <div className="flex flex-1 flex-wrap gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search actor, door, action, method..."
              className="input-field w-full rounded-xl py-2.5 pl-10 pr-4 text-xs sm:text-sm"
            />
          </div>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="input-field rounded-xl px-3.5 py-2.5 text-xs font-semibold sm:text-sm"
          >
            {['All', 'Success', 'Failed', 'Warning'].map((s) => (
              <option key={s} value={s} className="bg-[#071426] text-white">
                {s}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold"
        >
          <Download className="h-4 w-4" /> Export CSV
        </button>
      </div>

      <div className="glass-card overflow-hidden rounded-3xl">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] text-left text-xs sm:text-sm">
            <thead className="border-b border-white/10 bg-white/5 text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              <tr>
                <th className="px-5 py-3.5">Timestamp</th>
                <th className="px-4 py-3.5">Door</th>
                <th className="px-4 py-3.5">Actor</th>
                <th className="px-4 py-3.5">Action</th>
                <th className="px-4 py-3.5">Method</th>
                <th className="px-5 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map((l) => (
                <tr key={l.id} className="hover:bg-white/5">
                  <td className="px-5 py-3 text-xs text-[var(--text-muted)]">
                    {new Date(l.timestamp).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 font-medium">{l.doorName}</td>
                  <td className="px-4 py-3 text-xs">
                    <span className="font-semibold">{l.actor}</span>
                    <span className="ml-1.5 text-[var(--text-muted)]">({l.role})</span>
                  </td>
                  <td className="px-4 py-3 text-xs">{l.action}</td>
                  <td className="px-4 py-3 text-xs text-[var(--text-muted)]">{l.method}</td>
                  <td className="px-5 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        l.status === 'Success'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : l.status === 'Failed'
                            ? 'bg-rose-500/20 text-rose-300'
                            : 'bg-amber-500/20 text-amber-300'
                      }`}
                    >
                      {l.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
