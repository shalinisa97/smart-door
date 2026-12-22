import React, { useState } from 'react';
import { Check, Edit3, History, Plus, Shield, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FamilyMember } from '../types';
import { makeAvatarDataUrl } from '../data/seedData';
import { ConfirmModal } from '../components/ConfirmModal';

const ROLE_COLORS: Record<FamilyMember['role'], string> = {
  'Home Owner': 'bg-cyan-500/20 text-cyan-300 border-cyan-400/35',
  Administrator: 'bg-blue-500/20 text-blue-300 border-blue-400/35',
  'Family Member': 'bg-emerald-500/20 text-emerald-300 border-emerald-400/35',
  Guest: 'bg-amber-500/20 text-amber-300 border-amber-400/35',
};

export const FamilyModule: React.FC = () => {
  const { activeFamily, activeLogs, addFamilyMember, updateFamilyMember, removeFamilyMember } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<FamilyMember | null>(null);
  const [historyFor, setHistoryFor] = useState<FamilyMember | null>(null);
  const [removeTarget, setRemoveTarget] = useState<FamilyMember | null>(null);

  const empty = {
    name: '',
    email: '',
    phone: '',
    role: 'Family Member' as FamilyMember['role'],
    schedule: 'Daily · 06:00 – 23:00',
    accessStatus: 'Active' as FamilyMember['accessStatus'],
    permissions: {
      lockUnlock: true,
      manageVisitors: false,
      createPasses: false,
      viewAlerts: true,
      manageSettings: false,
    },
  };
  const [form, setForm] = useState(empty);

  const openAdd = () => {
    setEditing(null);
    setForm(empty);
    setModalOpen(true);
  };

  const openEdit = (m: FamilyMember) => {
    setEditing(m);
    setForm({
      name: m.name,
      email: m.email,
      phone: m.phone,
      role: m.role,
      schedule: m.schedule,
      accessStatus: m.accessStatus,
      permissions: { ...m.permissions },
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const initials = form.name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0].toUpperCase())
      .join('');
    const avatar = editing?.avatar || makeAvatarDataUrl(initials || 'FM', '#176BFF', '#00D9FF');
    if (editing) {
      updateFamilyMember(editing.id, { ...form, avatar });
    } else {
      addFamilyMember({ ...form, avatar });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-3xl p-5">
        <div>
          <h2 className="font-display text-lg font-bold">Household Members &amp; Role Access</h2>
          <p className="text-xs text-[var(--text-muted)]">
            {activeFamily.length} member(s) registered · Manage schedules, permissions, and temporary access
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold sm:text-sm"
        >
          <Plus className="h-4 w-4" /> Add Family Member
        </button>
      </div>

      {/* Member Cards Grid */}
      <div className="grid gap-5 md:grid-cols-2">
        {activeFamily.map((m) => (
          <div key={m.id} className="glass-card flex flex-col justify-between rounded-3xl p-6">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <img src={m.avatar} alt={m.name} className="h-14 w-14 rounded-2xl object-cover shadow-lg" />
                  <div>
                    <h3 className="font-display text-base font-bold">{m.name}</h3>
                    <p className="text-xs text-[var(--text-muted)]">{m.email}</p>
                    <p className="text-[11px] text-[var(--text-muted)]">{m.phone}</p>
                  </div>
                </div>
                <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${ROLE_COLORS[m.role]}`}>
                  {m.role}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-xl bg-white/5 p-2.5">
                  <p className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Access Status</p>
                  <p
                    className={`mt-0.5 font-semibold ${
                      m.accessStatus === 'Active'
                        ? 'text-emerald-300'
                        : m.accessStatus === 'Temporary'
                          ? 'text-amber-300'
                          : 'text-rose-300'
                    }`}
                  >
                    {m.accessStatus}
                  </p>
                </div>
                <div className="rounded-xl bg-white/5 p-2.5">
                  <p className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Schedule</p>
                  <p className="mt-0.5 truncate font-semibold">{m.schedule}</p>
                </div>
              </div>

              {/* Permission Pills */}
              <div className="mt-4 flex flex-wrap gap-1.5">
                {(
                  [
                    ['lockUnlock', 'Lock / Unlock'],
                    ['manageVisitors', 'Visitors'],
                    ['createPasses', 'Guest Passes'],
                    ['viewAlerts', 'Alerts'],
                    ['manageSettings', 'Settings'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() =>
                      updateFamilyMember(m.id, {
                        permissions: { ...m.permissions, [key]: !m.permissions[key] },
                      })
                    }
                    className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-semibold transition ${
                      m.permissions[key]
                        ? 'border-cyan-400/35 bg-cyan-500/15 text-cyan-200'
                        : 'border-white/10 bg-white/5 text-[var(--text-muted)] line-through'
                    }`}
                    title="Click to toggle permission"
                  >
                    {m.permissions[key] && <Check className="h-2.5 w-2.5" />}
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={() =>
                  updateFamilyMember(m.id, {
                    accessStatus: m.accessStatus === 'Revoked' ? 'Temporary' : m.accessStatus === 'Active' ? 'Revoked' : 'Active',
                  })
                }
                className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                  m.accessStatus === 'Revoked'
                    ? 'bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                    : 'bg-amber-500/15 text-amber-300 hover:bg-amber-500/25'
                }`}
              >
                <Shield className="h-3.5 w-3.5" />
                {m.accessStatus === 'Revoked'
                  ? 'Grant Temp Access'
                  : m.accessStatus === 'Active'
                    ? 'Revoke Access'
                    : 'Activate'}
              </button>
              <button
                type="button"
                onClick={() => setHistoryFor(m)}
                className="btn-ghost rounded-xl p-2"
                title="Individual Access History"
              >
                <History className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => openEdit(m)} className="btn-ghost rounded-xl p-2" title="Edit Member">
                <Edit3 className="h-4 w-4" />
              </button>
              {m.role !== 'Home Owner' && (
                <button
                  type="button"
                  onClick={() => setRemoveTarget(m)}
                  className="rounded-xl bg-rose-500/10 p-2 text-rose-300 hover:bg-rose-500/20"
                  title="Remove Member"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setModalOpen(false)} />
          <form
            onSubmit={handleSave}
            className="glass-strong relative z-10 max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-3xl p-6"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">{editing ? 'Edit Member' : 'Add Family Member'}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-1 hover:bg-white/10">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="input-field mt-1 w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Phone</label>
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="input-field mt-1 w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="input-field mt-1 w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Role</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value as FamilyMember['role'] })}
                  className="input-field mt-1 w-full rounded-xl px-3.5 py-2.5 text-sm"
                >
                  {['Home Owner', 'Administrator', 'Family Member', 'Guest'].map((r) => (
                    <option key={r} value={r} className="bg-[#071426] text-white">
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Status</label>
                <select
                  value={form.accessStatus}
                  onChange={(e) => setForm({ ...form, accessStatus: e.target.value as FamilyMember['accessStatus'] })}
                  className="input-field mt-1 w-full rounded-xl px-3.5 py-2.5 text-sm"
                >
                  {['Active', 'Temporary', 'Revoked'].map((s) => (
                    <option key={s} value={s} className="bg-[#071426] text-white">
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Access Schedule</label>
                <input
                  value={form.schedule}
                  onChange={(e) => setForm({ ...form, schedule: e.target.value })}
                  className="input-field mt-1 w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="btn-ghost rounded-xl px-4 py-2 text-xs font-semibold">
                Cancel
              </button>
              <button type="submit" className="btn-primary rounded-xl px-6 py-2 text-xs font-semibold">
                Save Member
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Individual History Modal */}
      {historyFor && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setHistoryFor(null)} />
          <div className="glass-strong relative z-10 max-h-[80vh] w-full max-w-lg overflow-y-auto rounded-3xl p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">Access History — {historyFor.name}</h3>
              <button type="button" onClick={() => setHistoryFor(null)} className="rounded-lg p-1 hover:bg-white/10">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-2.5">
              {activeLogs.filter((l) => l.actor.toLowerCase().includes(historyFor.name.toLowerCase().split(' ')[0])).length === 0 ? (
                <p className="py-6 text-center text-xs text-[var(--text-muted)]">
                  No recent entries matched this member yet. Total historical entries: {historyFor.accessCount}.
                </p>
              ) : (
                activeLogs
                  .filter((l) => l.actor.toLowerCase().includes(historyFor.name.toLowerCase().split(' ')[0]))
                  .map((l) => (
                    <div key={l.id} className="rounded-xl bg-white/5 p-3 text-xs">
                      <p className="font-semibold">{l.action}</p>
                      <p className="text-[var(--text-muted)]">
                        {l.doorName} · {l.method} · {new Date(l.timestamp).toLocaleString()}
                      </p>
                    </div>
                  ))
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(removeTarget)}
        danger
        title="Remove Family Member?"
        message={`Removing ${removeTarget?.name || ''} immediately revokes their simulated door access.`}
        confirmLabel="Remove"
        onConfirm={() => removeTarget && removeFamilyMember(removeTarget.id)}
        onCancel={() => setRemoveTarget(null)}
      />
    </div>
  );
};
