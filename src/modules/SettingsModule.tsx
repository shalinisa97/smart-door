import React, { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Moon,
  Palette,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sun,
  Trash2,
  Wrench,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ACCENT_PRESETS } from '../data/seedData';
import { AccentPreset, MaintenanceRecord, PropertyHome } from '../types';
import { ConfirmModal } from '../components/ConfirmModal';

export const SettingsModule: React.FC = () => {
  const {
    state,
    activeProperty,
    activeMaintenance,
    updateTheme,
    updateNotifications,
    setActiveProperty,
    addProperty,
    deleteProperty,
    addMaintenance,
    updateMaintenanceStatus,
    deleteMaintenance,
    toggleSecurityTip,
    resetDemoData,
  } = useApp();

  const [tab, setTab] = useState<'theme' | 'homes' | 'maintenance' | 'tips'>('theme');
  const [confirmReset, setConfirmReset] = useState(false);

  const [propForm, setPropForm] = useState({
    name: '',
    address: '',
    type: 'Smart Apartment' as PropertyHome['type'],
  });
  const [mntForm, setMntForm] = useState({
    title: '',
    doorName: 'Main Entrance',
    category: 'Inspection' as MaintenanceRecord['category'],
    nextReminder: new Date(Date.now() + 30 * 86400_000).toISOString().split('T')[0],
    notes: '',
  });

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['theme', 'Theme & Notifications', Palette],
            ['homes', 'Multi-Home Management', Building2],
            ['maintenance', 'Maintenance Tracker', Wrench],
            ['tips', 'Security Tips & Checklist', ShieldCheck],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition sm:text-sm ${
              tab === id ? 'btn-primary' : 'btn-ghost'
            }`}
          >
            <Icon className="h-4 w-4" /> {label}
          </button>
        ))}
      </div>

      {/* Theme & Notifications */}
      {tab === 'theme' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="glass-card space-y-6 rounded-3xl p-6">
            <div>
              <h3 className="font-display text-lg font-bold">Theme Customization</h3>
              <p className="text-xs text-[var(--text-muted)]">Personalize display mode and futuristic accent glow</p>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Display Mode</p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => updateTheme({ mode: 'dark' })}
                  className={`flex items-center justify-center gap-2 rounded-2xl py-3 text-sm font-semibold transition ${
                    state.theme.mode === 'dark' ? 'btn-primary' : 'btn-ghost'
                  }`}
                >
                  <Moon className="h-4 w-4" /> Dark Mode
                </button>
                <button
                  type="button"
                  onClick={() => updateTheme({ mode: 'light' })}
                  className={`flex items-center justify-center gap-2 rounded-2xl py-3 text-sm font-semibold transition ${
                    state.theme.mode === 'light' ? 'btn-primary' : 'btn-ghost'
                  }`}
                >
                  <Sun className="h-4 w-4" /> Light Mode
                </button>
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Accent Colour</p>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {(Object.keys(ACCENT_PRESETS) as AccentPreset[]).map((key) => {
                  const preset = ACCENT_PRESETS[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => updateTheme({ accent: key })}
                      className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                        state.theme.accent === key ? 'border-white/50 bg-white/10' : 'border-white/10 bg-white/5 hover:border-white/30'
                      }`}
                    >
                      <span
                        className="h-4 w-4 shrink-0 rounded-full"
                        style={{ background: `linear-gradient(135deg, ${preset.primary}, ${preset.accent})` }}
                      />
                      <span className="truncate">{preset.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-rose-400/35 bg-rose-500/10 px-4 py-2.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
              >
                <RotateCcw className="h-4 w-4" /> Reset All Demo Data
              </button>
            </div>
          </div>

          <div className="glass-card space-y-3 rounded-3xl p-6">
            <h3 className="font-display text-lg font-bold">Notification Preferences</h3>
            <p className="text-xs text-[var(--text-muted)]">Toggle simulated alert delivery channels</p>
            {(
              [
                ['push', 'In-App Push Notifications', 'Display live animated toast alerts'],
                ['email', 'Email Digest (Simulated)', 'Log daily security report summaries'],
                ['sms', 'SMS Alerts (Simulated)', 'Critical intrusion escalation mock'],
                ['doorOpenAlert', 'Door Left Open Reminders', 'Warn when entry remains open'],
                ['failedAttemptAlert', 'Failed Attempt Alerts', 'Notify on invalid PIN/login attempts'],
                ['soundEffects', 'Interactive Lock Sound Effects', 'Subtle WebAudio lock/unlock feedback tones'],
              ] as const
            ).map(([key, title, desc]) => (
              <label
                key={key}
                className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl bg-white/5 p-3.5 hover:bg-white/10"
              >
                <div>
                  <p className="text-sm font-medium">{title}</p>
                  <p className="text-[11px] text-[var(--text-muted)]">{desc}</p>
                </div>
                <input
                  type="checkbox"
                  checked={state.theme.notifications[key]}
                  onChange={(e) => updateNotifications({ [key]: e.target.checked })}
                  className="h-5 w-5 accent-cyan-400"
                />
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Multi-Home Management */}
      {tab === 'homes' && (
        <div className="space-y-6">
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {state.properties.map((p) => {
              const isActive = p.id === activeProperty.id;
              return (
                <div
                  key={p.id}
                  className={`glass-card rounded-3xl border p-6 transition ${
                    isActive ? 'border-cyan-400/50 bg-cyan-500/10' : 'border-white/10'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-cyan-300">
                      {p.type}
                    </span>
                    {state.properties.length > 1 && (
                      <button
                        type="button"
                        onClick={() => deleteProperty(p.id)}
                        className="rounded-lg p-1 text-rose-300 hover:bg-rose-500/20"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <h3 className="mt-3 font-display text-lg font-bold">{p.name}</h3>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">{p.address}</p>
                  <p className="mt-2 text-xs">
                    Mode: <span className="font-semibold text-cyan-300">{p.securityMode}</span> · Doors:{' '}
                    {state.doors.filter((d) => d.propertyId === p.id).length}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveProperty(p.id)}
                    className={`mt-4 w-full rounded-xl py-2.5 text-xs font-semibold transition ${
                      isActive ? 'bg-emerald-500/20 text-emerald-300' : 'btn-primary'
                    }`}
                  >
                    {isActive ? 'Active Property' : 'Switch to Property'}
                  </button>
                </div>
              );
            })}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!propForm.name.trim()) return;
              addProperty({
                name: propForm.name.trim(),
                address: propForm.address.trim() || 'Smart District',
                type: propForm.type,
                securityMode: 'Armed',
                timezone: 'IST (UTC+05:30)',
              });
              setPropForm({ name: '', address: '', type: 'Smart Apartment' });
            }}
            className="glass-card grid gap-4 rounded-3xl p-6 sm:grid-cols-4"
          >
            <input
              required
              placeholder="Property Name"
              value={propForm.name}
              onChange={(e) => setPropForm({ ...propForm, name: e.target.value })}
              className="input-field rounded-xl px-3.5 py-2.5 text-sm"
            />
            <input
              placeholder="Address"
              value={propForm.address}
              onChange={(e) => setPropForm({ ...propForm, address: e.target.value })}
              className="input-field rounded-xl px-3.5 py-2.5 text-sm"
            />
            <select
              value={propForm.type}
              onChange={(e) => setPropForm({ ...propForm, type: e.target.value as PropertyHome['type'] })}
              className="input-field rounded-xl px-3.5 py-2.5 text-sm"
            >
              {['Primary Residence', 'Vacation Home', 'Office Suite', 'Smart Apartment'].map((t) => (
                <option key={t} value={t} className="bg-[#071426] text-white">
                  {t}
                </option>
              ))}
            </select>
            <button type="submit" className="btn-primary inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold">
              <Plus className="h-4 w-4" /> Add Property
            </button>
          </form>
        </div>
      )}

      {/* Maintenance Tracker */}
      {tab === 'maintenance' && (
        <div className="space-y-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!mntForm.title.trim()) return;
              addMaintenance({
                title: mntForm.title.trim(),
                doorName: mntForm.doorName,
                category: mntForm.category,
                date: new Date().toISOString().split('T')[0],
                nextReminder: mntForm.nextReminder,
                status: 'Scheduled',
                notes: mntForm.notes,
              });
              setMntForm({ ...mntForm, title: '', notes: '' });
            }}
            className="glass-card grid gap-3 rounded-3xl p-6 md:grid-cols-5"
          >
            <input
              required
              placeholder="Maintenance Title"
              value={mntForm.title}
              onChange={(e) => setMntForm({ ...mntForm, title: e.target.value })}
              className="input-field rounded-xl px-3.5 py-2.5 text-xs md:col-span-2"
            />
            <select
              value={mntForm.category}
              onChange={(e) => setMntForm({ ...mntForm, category: e.target.value as MaintenanceRecord['category'] })}
              className="input-field rounded-xl px-3.5 py-2.5 text-xs"
            >
              {['Battery', 'Lock Bolt', 'Firmware', 'Biometric Sensor', 'Camera Lens', 'Inspection'].map((c) => (
                <option key={c} value={c} className="bg-[#071426] text-white">
                  {c}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={mntForm.nextReminder}
              onChange={(e) => setMntForm({ ...mntForm, nextReminder: e.target.value })}
              className="input-field rounded-xl px-3.5 py-2.5 text-xs"
            />
            <button type="submit" className="btn-primary inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold">
              <Plus className="h-4 w-4" /> Log Record
            </button>
          </form>

          <div className="grid gap-4 md:grid-cols-2">
            {activeMaintenance.map((m) => (
              <div key={m.id} className="glass-card rounded-3xl p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-display text-base font-bold">{m.title}</h4>
                    <p className="text-xs text-[var(--text-muted)]">
                      {m.doorName} · {m.category}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      m.status === 'Completed'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : m.status === 'Overdue'
                          ? 'bg-rose-500/20 text-rose-300'
                          : 'bg-cyan-500/20 text-cyan-300'
                    }`}
                  >
                    {m.status}
                  </span>
                </div>
                <p className="mt-2 text-xs text-[var(--text-muted)]">{m.notes || 'Routine smart hardware simulation log.'}</p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-[11px]">
                  <span className="text-[var(--text-muted)]">Next Reminder: {m.nextReminder}</span>
                  <div className="flex items-center gap-2">
                    {m.status !== 'Completed' && (
                      <button
                        type="button"
                        onClick={() => updateMaintenanceStatus(m.id, 'Completed')}
                        className="rounded-lg bg-emerald-500/15 px-2.5 py-1 font-semibold text-emerald-300 hover:bg-emerald-500/25"
                      >
                        Mark Complete
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteMaintenance(m.id)}
                      className="rounded-lg bg-rose-500/10 p-1.5 text-rose-300 hover:bg-rose-500/20"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Security Tips Checklist */}
      {tab === 'tips' && (
        <div className="glass-card rounded-3xl p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-lg font-bold">Daily Security Recommendations &amp; Checklist</h3>
              <p className="text-xs text-[var(--text-muted)]">
                Checking off items increases your dynamic Security Score.
              </p>
            </div>
            <span className="rounded-full bg-cyan-500/15 px-3.5 py-1 text-xs font-bold text-cyan-300">
              {state.securityTips.filter((t) => t.completed).length} / {state.securityTips.length} Completed
            </span>
          </div>
          <div className="space-y-3">
            {state.securityTips.map((tip) => (
              <div
                key={tip.id}
                onClick={() => toggleSecurityTip(tip.id)}
                className={`flex cursor-pointer items-start gap-4 rounded-2xl border p-4 transition ${
                  tip.completed
                    ? 'border-emerald-400/30 bg-emerald-500/10'
                    : 'border-white/10 bg-white/5 hover:border-cyan-400/35'
                }`}
              >
                <CheckCircle2
                  className={`mt-0.5 h-5 w-5 shrink-0 ${tip.completed ? 'text-emerald-400' : 'text-[var(--text-muted)]'}`}
                />
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold">{tip.title}</p>
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-[var(--text-muted)]">
                      {tip.category}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">{tip.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <ConfirmModal
        open={confirmReset}
        danger
        title="Reset Demo Data?"
        message="This restores all virtual doors, visitors, guest passes, alerts, and logs to their initial showcase state."
        confirmLabel="Reset Data"
        onConfirm={resetDemoData}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  );
};
