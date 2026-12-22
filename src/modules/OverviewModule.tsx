import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Lock, LockOpen, QrCode, ShieldCheck, Siren, UserPlus, Users } from 'lucide-react';
import { Line, Doughnut } from 'react-chartjs-2';
import '../utils/chartsSetup';
import { useApp } from '../context/AppContext';
import { StatCard } from '../components/StatCard';

export const OverviewModule: React.FC = () => {
  const {
    activeDoors,
    activeVisitors,
    activePasses,
    activeAlerts,
    activeLogs,
    securityScore,
    state,
    setSection,
    setDoorLock,
    triggerEmergencyLockdown,
    toggleSecurityTip,
  } = useApp();
  const [range, setRange] = useState<'weekly' | 'monthly'>('weekly');

  const mainDoor = activeDoors[0];
  const successCount = activeLogs.filter((l) => l.status === 'Success').length;
  const failedCount = activeLogs.filter((l) => l.status === 'Failed').length;
  const activePassCount = activePasses.filter((p) => p.status === 'Active').length;

  const isDark = state.theme.mode === 'dark';
  const gridColor = isDark ? 'rgba(148, 172, 201, 0.1)' : 'rgba(7, 20, 38, 0.08)';
  const tickColor = isDark ? '#94ACC9' : '#4A607A';

  const lineData =
    range === 'weekly'
      ? {
          labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
          datasets: [
            {
              label: 'Successful Access',
              data: [18, 22, 19, 27, 31, 24, 29],
              borderColor: '#00D9FF',
              backgroundColor: 'rgba(0, 217, 255, 0.14)',
              fill: true,
              tension: 0.4,
            },
            {
              label: 'Visitors',
              data: [6, 9, 5, 11, 14, 12, 8],
              borderColor: '#176BFF',
              backgroundColor: 'rgba(23, 107, 255, 0.08)',
              fill: true,
              tension: 0.4,
            },
          ],
        }
      : {
          labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
          datasets: [
            {
              label: 'Successful Access',
              data: [128, 142, 136, 170],
              borderColor: '#00D9FF',
              backgroundColor: 'rgba(0, 217, 255, 0.14)',
              fill: true,
              tension: 0.4,
            },
            {
              label: 'Visitors',
              data: [38, 44, 41, 56],
              borderColor: '#176BFF',
              backgroundColor: 'rgba(23, 107, 255, 0.08)',
              fill: true,
              tension: 0.4,
            },
          ],
        };

  const doughnutData = {
    labels: ['Success', 'Failed', 'Warning'],
    datasets: [
      {
        data: [
          Math.max(successCount, 1),
          Math.max(failedCount, 0),
          Math.max(activeLogs.filter((l) => l.status === 'Warning').length, 0),
        ],
        backgroundColor: ['#00D9FF', '#F43F5E', '#FBBF24'],
        borderColor: isDark ? '#071426' : '#ffffff',
        borderWidth: 3,
      },
    ],
  };

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total Visitors"
          value={activeVisitors.length}
          subtitle={`${activeVisitors.filter((v) => v.status === 'Checked In').length} currently checked in`}
          icon={<Users className="h-5 w-5" />}
          accent="blue"
          trend="+14% wk"
        />
        <StatCard
          title="Successful Access"
          value={successCount}
          subtitle="Verified entries & lock ops"
          icon={<CheckCircle2 className="h-5 w-5" />}
          accent="emerald"
          trend="Verified"
        />
        <StatCard
          title="Failed Access"
          value={failedCount}
          subtitle="Blocked PIN / login attempts"
          icon={<AlertTriangle className="h-5 w-5" />}
          accent="rose"
          trend={failedCount > 0 ? 'Review' : 'Clean'}
        />
        <StatCard
          title="Active Guest Passes"
          value={activePassCount}
          subtitle="QR & temporary codes live"
          icon={<QrCode className="h-5 w-5" />}
          accent="cyan"
        />
        <StatCard
          title="Security Score"
          value={securityScore}
          suffix="%"
          subtitle={securityScore >= 85 ? 'Optimal protection' : 'Action recommended'}
          icon={<ShieldCheck className="h-5 w-5" />}
          accent="violet"
        />
        <StatCard
          title="Current Door Status"
          value={mainDoor ? (mainDoor.open ? 'OPEN' : mainDoor.locked ? 'LOCKED' : 'UNLOCKED') : 'N/A'}
          subtitle={mainDoor ? `${mainDoor.name} (${activeDoors.filter((d) => d.locked).length}/${activeDoors.length} locked)` : 'No doors'}
          icon={mainDoor?.locked ? <Lock className="h-5 w-5" /> : <LockOpen className="h-5 w-5" />}
          accent={mainDoor?.open ? 'amber' : mainDoor?.locked ? 'cyan' : 'emerald'}
        />
      </div>

      {/* Quick Actions Bar */}
      <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Quick Actions</span>
        <div className="flex flex-wrap gap-2.5">
          {mainDoor && (
            <button
              type="button"
              onClick={() => setDoorLock(mainDoor.id, !mainDoor.locked, 'App')}
              className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
            >
              {mainDoor.locked ? <LockOpen className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
              {mainDoor.locked ? 'Unlock Main Door' : 'Lock Main Door'}
            </button>
          )}
          <button
            type="button"
            onClick={() => setSection('visitors')}
            className="btn-ghost inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
          >
            <UserPlus className="h-3.5 w-3.5 text-[var(--color-accent)]" /> Add Visitor
          </button>
          <button
            type="button"
            onClick={() => setSection('passes')}
            className="btn-ghost inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
          >
            <QrCode className="h-3.5 w-3.5 text-[var(--color-accent)]" /> Issue Guest Pass
          </button>
          <button
            type="button"
            onClick={triggerEmergencyLockdown}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-2 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/25"
          >
            <Siren className="h-3.5 w-3.5" /> Emergency Lockdown
          </button>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="glass-card rounded-3xl p-5 lg:col-span-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-semibold">Visitor & Access Activity</h2>
              <p className="text-xs text-[var(--text-muted)]">Simulated telemetry overview</p>
            </div>
            <div className="flex rounded-xl border border-[var(--border-glass)] bg-white/5 p-1 text-xs">
              <button
                type="button"
                onClick={() => setRange('weekly')}
                className={`rounded-lg px-3 py-1 font-medium transition ${
                  range === 'weekly' ? 'btn-primary' : 'text-[var(--text-muted)]'
                }`}
              >
                Weekly
              </button>
              <button
                type="button"
                onClick={() => setRange('monthly')}
                className={`rounded-lg px-3 py-1 font-medium transition ${
                  range === 'monthly' ? 'btn-primary' : 'text-[var(--text-muted)]'
                }`}
              >
                Monthly
              </button>
            </div>
          </div>
          <div className="h-64">
            <Line
              data={lineData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { labels: { color: tickColor, boxWidth: 12 } } },
                scales: {
                  x: { grid: { color: gridColor }, ticks: { color: tickColor } },
                  y: { grid: { color: gridColor }, ticks: { color: tickColor }, beginAtZero: true },
                },
              }}
            />
          </div>
        </div>

        <div className="glass-card rounded-3xl p-5 lg:col-span-4">
          <h2 className="font-display text-base font-semibold">Access Integrity</h2>
          <p className="text-xs text-[var(--text-muted)]">Success vs failed vs warning events</p>
          <div className="mt-4 flex h-56 items-center justify-center">
            <Doughnut
              data={doughnutData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                cutout: '68%',
                plugins: { legend: { position: 'bottom', labels: { color: tickColor, boxWidth: 12 } } },
              }}
            />
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Activity + Alerts + Daily Security Tips */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="glass-card rounded-3xl p-5 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold">Recent Activity</h2>
            <button type="button" onClick={() => setSection('history')} className="text-xs font-medium text-[var(--color-accent)] hover:underline">
              View All
            </button>
          </div>
          <div className="space-y-3">
            {activeLogs.slice(0, 5).map((log) => (
              <div key={log.id} className="flex items-start gap-3 rounded-2xl bg-white/5 p-3">
                <span
                  className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                    log.status === 'Success'
                      ? 'bg-emerald-400'
                      : log.status === 'Failed'
                        ? 'bg-rose-400'
                        : 'bg-amber-400'
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold">{log.action}</p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    {log.doorName} · {log.actor} · {log.method}
                  </p>
                </div>
                <span className="shrink-0 text-[10px] text-[var(--text-muted)]">
                  {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card rounded-3xl p-5 lg:col-span-4">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold">Latest Notifications</h2>
            <button type="button" onClick={() => setSection('alerts')} className="text-xs font-medium text-[var(--color-accent)] hover:underline">
              Alert Centre
            </button>
          </div>
          <div className="space-y-3">
            {activeAlerts.slice(0, 4).map((al) => (
              <div key={al.id} className="rounded-2xl border border-white/10 bg-white/5 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-semibold">{al.title}</span>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      al.severity === 'Critical'
                        ? 'bg-rose-500/20 text-rose-300'
                        : al.severity === 'High'
                          ? 'bg-orange-500/20 text-orange-300'
                          : al.severity === 'Medium'
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'bg-cyan-500/20 text-cyan-300'
                    }`}
                  >
                    {al.severity}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-[11px] text-[var(--text-muted)]">{al.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card rounded-3xl p-5 lg:col-span-3">
          <h2 className="font-display text-base font-semibold">Daily Security Tips</h2>
          <p className="text-[11px] text-[var(--text-muted)]">
            {state.securityTips.filter((t) => t.completed).length}/{state.securityTips.length} checklist completed
          </p>
          <div className="mt-4 space-y-2.5">
            {state.securityTips.slice(0, 4).map((tip) => (
              <label
                key={tip.id}
                className="flex cursor-pointer items-start gap-2.5 rounded-xl bg-white/5 p-2.5 text-xs transition hover:bg-white/10"
              >
                <input
                  type="checkbox"
                  checked={tip.completed}
                  onChange={() => toggleSecurityTip(tip.id)}
                  className="mt-0.5 h-3.5 w-3.5 rounded accent-cyan-400"
                />
                <span className={tip.completed ? 'text-[var(--text-muted)] line-through' : ''}>{tip.title}</span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
