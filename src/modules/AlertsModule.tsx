import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  BellRing,
  CheckCheck,
  Mail,
  Phone,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AlertSeverity, SecurityAlert } from '../types';

const SEV_STYLE: Record<AlertSeverity, string> = {
  Critical: 'border-rose-400/45 bg-rose-500/10 text-rose-300',
  High: 'border-orange-400/40 bg-orange-500/10 text-orange-300',
  Medium: 'border-amber-400/35 bg-amber-500/10 text-amber-300',
  Low: 'border-cyan-400/30 bg-cyan-500/10 text-cyan-300',
};

export const AlertsModule: React.FC = () => {
  const {
    activeAlerts,
    state,
    markAlertRead,
    markAllAlertsRead,
    resolveAlert,
    deleteAlert,
    simulateSecurityAlert,
  } = useApp();

  const [severityFilter, setSeverityFilter] = useState<'All' | AlertSeverity>('All');

  const filtered = activeAlerts.filter(
    (a) => severityFilter === 'All' || a.severity === severityFilter
  );

  const simCategories: SecurityAlert['category'][] = [
    'Unauthorized',
    'Failed Login',
    'Suspicious',
    'Door Open',
    'Emergency',
  ];

  return (
    <div className="space-y-6">
      {/* Filter & Simulation Strip */}
      <div className="glass-card flex flex-col justify-between gap-4 rounded-3xl p-5 xl:flex-row xl:items-center">
        <div className="flex flex-wrap items-center gap-2">
          {(['All', 'Critical', 'High', 'Medium', 'Low'] as const).map((sev) => (
            <button
              key={sev}
              type="button"
              onClick={() => setSeverityFilter(sev)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                severityFilter === sev ? 'btn-primary' : 'btn-ghost'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={markAllAlertsRead}
            className="btn-ghost inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
          >
            <CheckCheck className="h-4 w-4 text-emerald-400" /> Mark All Read
          </button>
          <select
            defaultValue=""
            onChange={(e) => {
              if (!e.target.value) return;
              simulateSecurityAlert(e.target.value as SecurityAlert['category']);
              e.target.value = '';
            }}
            className="input-field rounded-xl px-3.5 py-2 text-xs font-semibold"
          >
            <option value="" className="bg-[#071426]">
              + Simulate Alert Event
            </option>
            {simCategories.map((c) => (
              <option key={c} value={c} className="bg-[#071426] text-white">
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Alert Cards */}
        <div className="space-y-3 lg:col-span-8">
          {filtered.length === 0 ? (
            <div className="glass-card rounded-3xl p-10 text-center text-sm text-[var(--text-muted)]">
              No security alerts match this severity filter.
            </div>
          ) : (
            filtered.map((al) => (
              <motion.div
                key={al.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className={`glass-card rounded-2xl border p-5 transition ${
                  !al.read ? 'border-cyan-400/40' : 'border-white/10 opacity-85'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${SEV_STYLE[al.severity]}`}>
                      {al.severity === 'Critical' ? (
                        <ShieldAlert className="h-5 w-5" />
                      ) : al.severity === 'Low' ? (
                        <BellRing className="h-5 w-5" />
                      ) : (
                        <AlertTriangle className="h-5 w-5" />
                      )}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-sm font-bold sm:text-base">{al.title}</h3>
                        {!al.read && (
                          <span className="rounded-full bg-cyan-400/20 px-2 py-0.5 text-[10px] font-bold text-cyan-300">
                            NEW
                          </span>
                        )}
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${SEV_STYLE[al.severity]}`}>
                          {al.severity}
                        </span>
                        {al.resolved && (
                          <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                            Resolved
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">{al.description}</p>
                      <p className="mt-2 text-[11px] text-[var(--text-muted)]">
                        {al.category} · {new Date(al.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {!al.read && (
                      <button
                        type="button"
                        onClick={() => markAlertRead(al.id)}
                        className="btn-ghost rounded-lg px-2.5 py-1.5 text-[11px] font-semibold"
                      >
                        Mark Read
                      </button>
                    )}
                    {!al.resolved && (
                      <button
                        type="button"
                        onClick={() => resolveAlert(al.id)}
                        className="rounded-lg bg-emerald-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/25"
                      >
                        Resolve
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteAlert(al.id)}
                      className="rounded-lg bg-rose-500/10 p-1.5 text-rose-300 hover:bg-rose-500/20"
                      title="Delete Alert"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>

        {/* Emergency Contacts Sidebar */}
        <div className="glass-card h-fit rounded-3xl p-5 lg:col-span-4">
          <h3 className="font-display text-base font-semibold">Emergency Contacts</h3>
          <p className="text-xs text-[var(--text-muted)]">Rapid escalation directory (simulated)</p>
          <div className="mt-4 space-y-3">
            {state.emergencyContacts.map((c) => (
              <div key={c.id} className="rounded-2xl border border-white/10 bg-white/5 p-3.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">{c.name}</span>
                  <span className="rounded-full bg-cyan-500/15 px-2 py-0.5 text-[10px] font-semibold text-cyan-300">
                    P{c.priority}
                  </span>
                </div>
                <p className="text-[11px] text-[var(--text-muted)]">{c.relation}</p>
                <div className="mt-2 space-y-1 text-[11px]">
                  <a href={`tel:${c.phone}`} className="flex items-center gap-1.5 text-cyan-300 hover:underline">
                    <Phone className="h-3 w-3" /> {c.phone}
                  </a>
                  <a href={`mailto:${c.email}`} className="flex items-center gap-1.5 text-[var(--text-muted)] hover:text-cyan-300">
                    <Mail className="h-3 w-3" /> {c.email}
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
