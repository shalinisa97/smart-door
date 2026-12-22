import React from 'react';
import { Lightbulb, Lock, Plane, ShieldCheck, UserX } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const VacationModule: React.FC = () => {
  const { state, activeDoors, updateVacation, setDoorLock } = useApp();
  const vac = state.vacation;

  const toggleVacation = () => {
    const next = !vac.enabled;
    updateVacation({ enabled: next });
    if (next) {
      activeDoors.forEach((d) => {
        if (!d.locked || d.open) setDoorLock(d.id, true, 'System');
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Status Hero Banner */}
      <div
        className={`relative overflow-hidden rounded-[2rem] border p-8 transition ${
          vac.enabled
            ? 'border-amber-400/50 bg-gradient-to-br from-amber-500/20 via-[#071426] to-[#040B16]'
            : 'glass-strong border-white/10'
        }`}
      >
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-start gap-4">
            <div
              className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border ${
                vac.enabled
                  ? 'border-amber-400/50 bg-amber-500/20 text-amber-300'
                  : 'border-cyan-400/30 bg-cyan-500/15 text-[var(--color-accent)]'
              }`}
            >
              <Plane className="h-7 w-7" />
            </div>
            <div>
              <span
                className={`inline-block rounded-full px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                  vac.enabled ? 'bg-amber-500/25 text-amber-200' : 'bg-white/10 text-[var(--text-muted)]'
                }`}
              >
                {vac.enabled ? 'VACATION MODE ACTIVE' : 'VACATION MODE STANDBY'}
              </span>
              <h2 className="mt-2 font-display text-2xl font-bold">Enhanced Away Protection</h2>
              <p className="mt-1 max-w-xl text-sm text-[var(--text-muted)]">
                Automatically locks all virtual doors, temporarily suspends guest pass verification, boosts motion
                sensitivity, and simulates occupied home lighting while you travel.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleVacation}
            className={`shrink-0 rounded-2xl px-7 py-3.5 text-sm font-bold transition ${
              vac.enabled
                ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-900/40 hover:brightness-110'
                : 'btn-primary'
            }`}
          >
            {vac.enabled ? 'Disable Vacation Mode' : 'Enable Vacation Mode'}
          </button>
        </div>
      </div>

      {/* Date Window + Security Policies */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="glass-card space-y-4 rounded-3xl p-6 lg:col-span-5">
          <h3 className="font-display text-base font-semibold">Away Schedule</h3>
          <div>
            <label className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Departure Date</label>
            <input
              type="date"
              value={vac.startDate}
              onChange={(e) => updateVacation({ startDate: e.target.value })}
              className="input-field mt-1 w-full rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Return Date</label>
            <input
              type="date"
              value={vac.endDate}
              onChange={(e) => updateVacation({ endDate: e.target.value })}
              className="input-field mt-1 w-full rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Motion Sensitivity</label>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {(['Standard', 'High', 'Maximum'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => updateVacation({ motionSensitivity: lvl })}
                  className={`rounded-xl py-2 text-xs font-semibold transition ${
                    vac.motionSensitivity === lvl ? 'btn-primary' : 'btn-ghost'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="glass-card space-y-3 rounded-3xl p-6 lg:col-span-7">
          <h3 className="font-display text-base font-semibold">Enhanced Security Rules</h3>
          {[
            {
              key: 'restrictGuestPasses' as const,
              icon: UserX,
              title: 'Restrict Simulated Guest Access',
              desc: 'Blocks all QR and PIN guest pass verifications while Vacation Mode is on.',
            },
            {
              key: 'autoLockImmediate' as const,
              icon: Lock,
              title: 'Immediate Auto-Lock (10s)',
              desc: 'Overrides longer auto-lock timers to re-lock any door after 10 seconds.',
            },
            {
              key: 'simulatedAwayLights' as const,
              icon: Lightbulb,
              title: 'Simulated Occupancy Lighting',
              desc: 'Mimics natural evening lighting patterns across residence zones.',
            },
            {
              key: 'notifyOnAnyAccess' as const,
              icon: ShieldCheck,
              title: 'High-Priority Access Alerts',
              desc: 'Flags every entry attempt immediately in your Security Alert Centre.',
            },
          ].map((item) => (
            <label
              key={item.key}
              className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl bg-white/5 p-4 transition hover:bg-white/10"
            >
              <div className="flex items-start gap-3">
                <item.icon className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-accent)]" />
                <div>
                  <p className="text-sm font-semibold">{item.title}</p>
                  <p className="text-xs text-[var(--text-muted)]">{item.desc}</p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={vac[item.key]}
                onChange={(e) => updateVacation({ [item.key]: e.target.checked })}
                className="h-5 w-5 shrink-0 accent-cyan-400"
              />
            </label>
          ))}
        </div>
      </div>
    </div>
  );
};
