import React, { useState } from 'react';
import { Bar, Line } from 'react-chartjs-2';
import { Download, Printer } from 'lucide-react';
import '../utils/chartsSetup';
import { useApp } from '../context/AppContext';

export const ReportsModule: React.FC = () => {
  const { state, activeProperty, activeFamily, activeLogs, activeVisitors, securityScore, notify } = useApp();
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('weekly');

  const isDark = state.theme.mode === 'dark';
  const gridColor = isDark ? 'rgba(148, 172, 201, 0.1)' : 'rgba(7, 20, 38, 0.08)';
  const tickColor = isDark ? '#94ACC9' : '#4A607A';

  const visitorDatasets = {
    daily: {
      labels: ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'],
      success: [4, 7, 10, 6, 12, 15, 9, 3],
      failed: [0, 0, 1, 0, 0, 1, 0, 0],
    },
    weekly: {
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      success: [24, 29, 22, 34, 38, 31, 27],
      failed: [1, 0, 2, 1, 1, 0, 1],
    },
    monthly: {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
      success: [210, 248, 232, 276, 304, 292],
      failed: [6, 4, 8, 5, 3, 4],
    },
  };

  const currentSet = visitorDatasets[period];

  const barData = {
    labels: currentSet.labels,
    datasets: [
      { label: 'Successful Access', data: currentSet.success, backgroundColor: '#00D9FF', borderRadius: 6 },
      { label: 'Failed Access', data: currentSet.failed, backgroundColor: '#F43F5E', borderRadius: 6 },
    ],
  };

  const peakData = {
    labels: ['6AM', '9AM', '12PM', '3PM', '6PM', '9PM', '12AM'],
    datasets: [
      {
        label: 'Peak Visiting Frequency',
        data: [3, 12, 18, 14, 26, 15, 2],
        borderColor: '#176BFF',
        backgroundColor: 'rgba(23, 107, 255, 0.18)',
        fill: true,
        tension: 0.45,
      },
    ],
  };

  const scoreData = {
    labels: ['W-5', 'W-4', 'W-3', 'W-2', 'W-1', 'Now'],
    datasets: [
      {
        label: 'Security Score (%)',
        data: [81, 84, 83, 88, 91, securityScore],
        borderColor: '#34D399',
        backgroundColor: 'rgba(52, 211, 153, 0.16)',
        fill: true,
        tension: 0.35,
      },
    ],
  };

  const familyData = {
    labels: activeFamily.map((m) => m.name.split(' ')[0]),
    datasets: [
      {
        label: 'Total Access Events',
        data: activeFamily.map((m) => m.accessCount),
        backgroundColor: ['#00D9FF', '#176BFF', '#34D399', '#A855F7'],
        borderRadius: 8,
      },
    ],
  };

  // Activity heatmap (7 days × 6 time blocks)
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const slots = ['00–04', '04–08', '08–12', '12–16', '16–20', '20–24'];
  const heatMatrix = [
    [1, 2, 4, 3, 5, 2],
    [0, 2, 5, 4, 4, 2],
    [1, 1, 3, 5, 4, 1],
    [0, 3, 4, 3, 5, 3],
    [1, 2, 5, 5, 5, 4],
    [2, 2, 4, 5, 4, 3],
    [1, 1, 3, 4, 3, 2],
  ];

  const handleExportCsv = () => {
    const rows = [
      ['Report Period', period.toUpperCase()],
      ['Property', activeProperty.name],
      ['Security Score', `${securityScore}%`],
      ['Total Visitors', activeVisitors.length],
      ['Total Logs', activeLogs.length],
      [],
      ['Interval', 'Successful Access', 'Failed Access'],
      ...currentSet.labels.map((lbl, i) => [lbl, currentSet.success[i], currentSet.failed[i]]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `smart-door-report-${period}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify('CSV report exported', `Downloaded smart-door-report-${period}.csv`, 'success');
  };

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="no-print glass-card flex flex-wrap items-center justify-between gap-4 rounded-3xl p-5">
        <div className="flex rounded-xl border border-[var(--border-glass)] bg-white/5 p-1 text-xs">
          {(['daily', 'weekly', 'monthly'] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPeriod(p)}
              className={`rounded-lg px-4 py-1.5 font-semibold capitalize transition ${
                period === p ? 'btn-primary' : 'text-[var(--text-muted)]'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            className="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold"
          >
            <Download className="h-4 w-4" /> Export CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-ghost inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold"
          >
            <Printer className="h-4 w-4" /> Print Report
          </button>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass-card rounded-3xl p-5">
          <h3 className="font-display text-base font-semibold">Successful vs Failed Access ({period})</h3>
          <div className="mt-4 h-64">
            <Bar
              data={barData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { labels: { color: tickColor } } },
                scales: {
                  x: { grid: { color: gridColor }, ticks: { color: tickColor } },
                  y: { grid: { color: gridColor }, ticks: { color: tickColor }, beginAtZero: true },
                },
              }}
            />
          </div>
        </div>

        <div className="glass-card rounded-3xl p-5">
          <h3 className="font-display text-base font-semibold">Peak Visiting Hours</h3>
          <div className="mt-4 h-64">
            <Line
              data={peakData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { labels: { color: tickColor } } },
                scales: {
                  x: { grid: { color: gridColor }, ticks: { color: tickColor } },
                  y: { grid: { color: gridColor }, ticks: { color: tickColor }, beginAtZero: true },
                },
              }}
            />
          </div>
        </div>

        <div className="glass-card rounded-3xl p-5">
          <h3 className="font-display text-base font-semibold">Family Member Activity</h3>
          <div className="mt-4 h-64">
            <Bar
              data={familyData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                  x: { grid: { color: gridColor }, ticks: { color: tickColor } },
                  y: { grid: { color: gridColor }, ticks: { color: tickColor }, beginAtZero: true },
                },
              }}
            />
          </div>
        </div>

        <div className="glass-card rounded-3xl p-5">
          <h3 className="font-display text-base font-semibold">Security Score History</h3>
          <div className="mt-4 h-64">
            <Line
              data={scoreData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { labels: { color: tickColor } } },
                scales: {
                  x: { grid: { color: gridColor }, ticks: { color: tickColor } },
                  y: { grid: { color: gridColor }, ticks: { color: tickColor }, min: 50, max: 100 },
                },
              }}
            />
          </div>
        </div>
      </div>

      {/* Activity Heatmap */}
      <div className="glass-card rounded-3xl p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-semibold">Weekly Entry Activity Heatmap</h3>
            <p className="text-xs text-[var(--text-muted)]">Intensity of simulated smart door events by day and time block</p>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-[var(--text-muted)]">
            <span>Low</span>
            {[0, 1, 2, 3, 4, 5].map((lv) => (
              <span
                key={lv}
                className="h-3.5 w-3.5 rounded"
                style={{ backgroundColor: `rgba(0, 217, 255, ${0.12 + lv * 0.17})` }}
              />
            ))}
            <span>High</span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <div className="min-w-[460px] space-y-2">
            <div className="grid grid-cols-7 gap-2 pl-12 text-center text-[11px] text-[var(--text-muted)]">
              {days.map((d) => (
                <span key={d}>{d}</span>
              ))}
            </div>
            {slots.map((slot, sIdx) => (
              <div key={slot} className="grid grid-cols-[44px_1fr] items-center gap-2">
                <span className="text-[11px] text-[var(--text-muted)]">{slot}</span>
                <div className="grid grid-cols-7 gap-2">
                  {days.map((d, dIdx) => {
                    const v = heatMatrix[dIdx][sIdx];
                    return (
                      <div
                        key={`${d}-${slot}`}
                        title={`${d} ${slot}: Level ${v}/5 activity`}
                        className="flex h-8 items-center justify-center rounded-lg text-[10px] font-semibold text-white/90 transition hover:scale-105"
                        style={{ backgroundColor: `rgba(0, 217, 255, ${0.1 + v * 0.17})` }}
                      >
                        {v}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
