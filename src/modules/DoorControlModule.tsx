import React, { useState } from 'react';
import {
  BatteryCharging,
  Clock,
  DoorClosed,
  DoorOpen,
  Lock,
  LockOpen,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Wifi,
  X,
} from 'lucide-react';
import { SmartDoor3D } from '../components/SmartDoor3D';
import { ConfirmModal } from '../components/ConfirmModal';
import { useApp } from '../context/AppContext';

export const DoorControlModule: React.FC = () => {
  const {
    activeDoors,
    activeProperty,
    activeLogs,
    setDoorLock,
    setDoorOpen,
    updateDoorSettings,
    triggerEmergencyLockdown,
    releaseEmergencyLockdown,
    addVirtualDoor,
  } = useApp();

  const [selectedDoorId, setSelectedDoorId] = useState(activeDoors[0]?.id || '');
  const [confirmLockdown, setConfirmLockdown] = useState(false);
  const [addModal, setAddModal] = useState(false);
  const [newDoor, setNewDoor] = useState({ name: '', location: '' });

  const selectedDoor = activeDoors.find((d) => d.id === selectedDoorId) || activeDoors[0];
  const isLockdown = activeProperty.securityMode === 'Lockdown';
  const doorLogs = activeLogs.filter((l) => !selectedDoor || l.doorName === selectedDoor.name || l.doorName === 'All Property Doors').slice(0, 8);

  if (!selectedDoor) {
    return (
      <div className="glass-card rounded-3xl p-10 text-center">
        <p className="text-[var(--text-muted)]">No virtual doors in this property yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Door Selector Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {activeDoors.map((d) => {
            const active = d.id === selectedDoor.id;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => setSelectedDoorId(d.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  active ? 'btn-primary' : 'btn-ghost'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    isLockdown ? 'bg-rose-400' : d.open ? 'bg-amber-300' : d.locked ? 'bg-cyan-300' : 'bg-emerald-400'
                  }`}
                />
                {d.name}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => setAddModal(true)}
          className="btn-ghost inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
        >
          <Plus className="h-4 w-4 text-[var(--color-accent)]" /> Add Virtual Door
        </button>
      </div>

      {/* Main 3D Stage + Controls */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Interactive 3D Door */}
        <div className="glass-strong relative flex flex-col items-center justify-center rounded-3xl p-4 lg:col-span-6">
          <div className="mb-2 flex w-full items-center justify-between px-2">
            <div>
              <h2 className="font-display text-lg font-bold">{selectedDoor.name}</h2>
              <p className="text-xs text-[var(--text-muted)]">{selectedDoor.location}</p>
            </div>
            <span
              className={`rounded-full border px-3 py-1 text-[11px] font-bold tracking-widest ${
                isLockdown
                  ? 'border-rose-400/50 bg-rose-500/20 text-rose-300'
                  : selectedDoor.open
                    ? 'border-amber-400/50 bg-amber-500/20 text-amber-300'
                    : selectedDoor.locked
                      ? 'border-cyan-400/50 bg-cyan-500/20 text-cyan-300'
                      : 'border-emerald-400/50 bg-emerald-500/20 text-emerald-300'
              }`}
            >
              {isLockdown ? 'LOCKDOWN' : selectedDoor.open ? 'OPEN' : selectedDoor.locked ? 'LOCKED' : 'UNLOCKED'}
            </span>
          </div>

          <SmartDoor3D
            compact
            locked={selectedDoor.locked}
            open={selectedDoor.open}
            lockdown={isLockdown}
            label={`Click door to ${selectedDoor.locked ? 'unlock' : 'lock'}`}
            onToggleLock={() => setDoorLock(selectedDoor.id, !selectedDoor.locked, 'App')}
          />

          {/* Clear Status Badges Row */}
          <div className="mt-3 grid w-full grid-cols-2 gap-2 text-xs sm:grid-cols-4">
            <div className="flex items-center justify-center gap-1.5 rounded-xl bg-white/5 px-2.5 py-2">
              <BatteryCharging className="h-3.5 w-3.5 text-emerald-400" /> {selectedDoor.batteryPercent}%
            </div>
            <div className="flex items-center justify-center gap-1.5 rounded-xl bg-white/5 px-2.5 py-2">
              <Wifi className="h-3.5 w-3.5 text-cyan-400" /> {selectedDoor.signalStrength}%
            </div>
            <div className="flex items-center justify-center gap-1.5 rounded-xl bg-white/5 px-2.5 py-2">
              <DoorClosed className="h-3.5 w-3.5 text-blue-300" /> {selectedDoor.open ? 'OPEN' : 'CLOSED'}
            </div>
            <div className="flex items-center justify-center gap-1.5 rounded-xl bg-white/5 px-2.5 py-2 font-mono text-[10px]">
              {selectedDoor.firmware}
            </div>
          </div>
        </div>

        {/* Control Panel */}
        <div className="space-y-5 lg:col-span-6">
          <div className="glass-card rounded-3xl p-6">
            <h3 className="font-display text-base font-semibold">Primary Door Actions</h3>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Last action: {selectedDoor.lastAction} ·{' '}
              {new Date(selectedDoor.lastUpdated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setDoorLock(selectedDoor.id, true, 'App')}
                className={`flex items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-semibold transition ${
                  selectedDoor.locked && !selectedDoor.open ? 'btn-primary' : 'btn-ghost'
                }`}
              >
                <Lock className="h-4 w-4" /> Lock Door
              </button>
              <button
                type="button"
                onClick={() => setDoorLock(selectedDoor.id, false, 'App')}
                className={`flex items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-semibold transition ${
                  !selectedDoor.locked && !selectedDoor.open
                    ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-900/40'
                    : 'btn-ghost'
                }`}
              >
                <LockOpen className="h-4 w-4" /> Unlock Door
              </button>
              <button
                type="button"
                onClick={() => setDoorOpen(selectedDoor.id, true, 'App')}
                className={`flex items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-semibold transition ${
                  selectedDoor.open ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-900/40' : 'btn-ghost'
                }`}
              >
                <DoorOpen className="h-4 w-4" /> Open Door
              </button>
              <button
                type="button"
                onClick={() => setDoorOpen(selectedDoor.id, false, 'App')}
                className={`flex items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-semibold transition ${
                  !selectedDoor.open ? 'border border-blue-400/40 bg-blue-500/15 text-blue-200' : 'btn-ghost'
                }`}
              >
                <DoorClosed className="h-4 w-4" /> Close Door
              </button>
            </div>

            <div className="mt-4">
              {isLockdown ? (
                <button
                  type="button"
                  onClick={releaseEmergencyLockdown}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-emerald-400/40 bg-emerald-500/15 py-3 text-sm font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
                >
                  <ShieldCheck className="h-4 w-4" /> Release Emergency Lockdown
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmLockdown(true)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-400/45 bg-rose-500/15 py-3 text-sm font-semibold text-rose-300 transition hover:bg-rose-500/25"
                >
                  <ShieldAlert className="h-4 w-4" /> Emergency Lockdown (All Doors)
                </button>
              )}
            </div>
          </div>

          {/* Automation: Auto-Lock & Scheduled Locking */}
          <div className="glass-card rounded-3xl p-6">
            <h3 className="flex items-center gap-2 font-display text-base font-semibold">
              <Clock className="h-4 w-4 text-[var(--color-accent)]" /> Auto-Lock & Schedules
            </h3>

            <div className="mt-4 space-y-4 text-sm">
              <div className="flex items-center justify-between gap-4 rounded-2xl bg-white/5 p-3.5">
                <div>
                  <p className="font-medium">Auto-Lock Timer</p>
                  <p className="text-xs text-[var(--text-muted)]">Automatically re-lock after unlocking</p>
                </div>
                <input
                  type="checkbox"
                  checked={selectedDoor.autoLockEnabled}
                  onChange={(e) => updateDoorSettings(selectedDoor.id, { autoLockEnabled: e.target.checked })}
                  className="h-5 w-5 accent-cyan-400"
                />
              </div>

              {selectedDoor.autoLockEnabled && (
                <div className="flex items-center justify-between gap-4 px-1">
                  <span className="text-xs text-[var(--text-muted)]">Auto-Lock Delay</span>
                  <div className="flex items-center gap-2">
                    {[15, 30, 45, 60].map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => updateDoorSettings(selectedDoor.id, { autoLockSeconds: sec })}
                        className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                          selectedDoor.autoLockSeconds === sec ? 'btn-primary' : 'btn-ghost'
                        }`}
                      >
                        {sec}s
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between gap-4 rounded-2xl bg-white/5 p-3.5">
                <div>
                  <p className="font-medium">Scheduled Locking</p>
                  <p className="text-xs text-[var(--text-muted)]">Daily automated lock/unlock window</p>
                </div>
                <input
                  type="checkbox"
                  checked={selectedDoor.scheduledLockEnabled}
                  onChange={(e) => updateDoorSettings(selectedDoor.id, { scheduledLockEnabled: e.target.checked })}
                  className="h-5 w-5 accent-cyan-400"
                />
              </div>

              {selectedDoor.scheduledLockEnabled && (
                <div className="grid grid-cols-2 gap-3 px-1">
                  <div>
                    <label className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Lock At</label>
                    <input
                      type="time"
                      value={selectedDoor.scheduledLockTime}
                      onChange={(e) => updateDoorSettings(selectedDoor.id, { scheduledLockTime: e.target.value })}
                      className="input-field mt-1 w-full rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Unlock At</label>
                    <input
                      type="time"
                      value={selectedDoor.scheduledUnlockTime}
                      onChange={(e) => updateDoorSettings(selectedDoor.id, { scheduledUnlockTime: e.target.value })}
                      className="input-field mt-1 w-full rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Door Activity History */}
      <div className="glass-card rounded-3xl p-6">
        <h3 className="font-display text-base font-semibold">Door Activity History — {selectedDoor.name}</h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[540px] text-left text-xs">
            <thead className="border-b border-white/10 text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              <tr>
                <th className="py-2.5 pr-4">Action</th>
                <th className="py-2.5 pr-4">Actor</th>
                <th className="py-2.5 pr-4">Method</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {doorLogs.map((l) => (
                <tr key={l.id} className="hover:bg-white/5">
                  <td className="py-3 pr-4 font-medium">{l.action}</td>
                  <td className="py-3 pr-4 text-[var(--text-muted)]">{l.actor}</td>
                  <td className="py-3 pr-4 text-[var(--text-muted)]">{l.method}</td>
                  <td className="py-3 pr-4">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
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
                  <td className="py-3 text-[var(--text-muted)]">{new Date(l.timestamp).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Door Modal */}
      {addModal && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/65 backdrop-blur-sm" onClick={() => setAddModal(false)} />
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newDoor.name.trim()) return;
              addVirtualDoor({
                name: newDoor.name.trim(),
                location: newDoor.location.trim() || 'Secondary Entry Zone',
              });
              setNewDoor({ name: '', location: '' });
              setAddModal(false);
            }}
            className="glass-strong relative z-10 w-full max-w-md space-y-4 rounded-3xl p-6"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">Add Virtual Door</h3>
              <button type="button" onClick={() => setAddModal(false)} className="rounded-lg p-1 hover:bg-white/10">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div>
              <label className="text-xs uppercase tracking-wider text-[var(--text-muted)]">Door Name</label>
              <input
                required
                value={newDoor.name}
                onChange={(e) => setNewDoor({ ...newDoor, name: e.target.value })}
                placeholder="e.g., Rooftop Terrace Door"
                className="input-field mt-1 w-full rounded-xl px-4 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-wider text-[var(--text-muted)]">Location</label>
              <input
                value={newDoor.location}
                onChange={(e) => setNewDoor({ ...newDoor, location: e.target.value })}
                placeholder="e.g., Top Floor · North Wing"
                className="input-field mt-1 w-full rounded-xl px-4 py-2.5 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setAddModal(false)} className="btn-ghost rounded-xl px-4 py-2 text-xs font-semibold">
                Cancel
              </button>
              <button type="submit" className="btn-primary rounded-xl px-5 py-2 text-xs font-semibold">
                Create Door
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={confirmLockdown}
        danger
        title="Engage Emergency Lockdown?"
        message="This will immediately lock and close every virtual door in this property and log a simulated emergency alert."
        confirmLabel="Engage Lockdown"
        onConfirm={triggerEmergencyLockdown}
        onCancel={() => setConfirmLockdown(false)}
      />
    </div>
  );
};
