import React, { useState } from 'react';
import { BellRing, Mail, Phone, Plus, ShieldCheck, Siren, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ConfirmModal } from '../components/ConfirmModal';

export const EmergencyModule: React.FC = () => {
  const {
    state,
    activeProperty,
    activeLogs,
    triggerEmergencyLockdown,
    releaseEmergencyLockdown,
    simulateSecurityAlert,
    addEmergencyContact,
    deleteEmergencyContact,
  } = useApp();

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', relation: '', phone: '', email: '' });

  const isLockdown = activeProperty.securityMode === 'Lockdown';
  const emergencyLogs = activeLogs.filter((l) => l.method === 'Emergency' || l.status === 'Failed').slice(0, 8);

  return (
    <div className="space-y-6">
      {/* Emergency Action Panel */}
      <div
        className={`relative overflow-hidden rounded-[2rem] border p-8 ${
          isLockdown
            ? 'border-rose-500/70 bg-gradient-to-br from-rose-600/25 via-[#180a16] to-[#040B16]'
            : 'border-rose-400/35 bg-gradient-to-br from-rose-500/10 via-[#071426] to-[#040B16]'
        }`}
      >
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
          <div className="flex items-start gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-rose-400/50 bg-rose-500/20 text-rose-300">
              <Siren className={`h-8 w-8 ${isLockdown ? 'animate-pulse' : ''}`} />
            </div>
            <div>
              <span className="rounded-full bg-rose-500/20 px-3 py-0.5 text-[11px] font-bold uppercase tracking-widest text-rose-300">
                {isLockdown ? 'EMERGENCY LOCKDOWN ENGAGED' : 'EMERGENCY STANDBY'}
              </span>
              <h2 className="mt-2 font-display text-2xl font-bold text-white">Rapid Response Console</h2>
              <p className="mt-1 max-w-xl text-sm text-slate-300">
                Immediately secures all virtual doors in {activeProperty.name} and dispatches a simulated emergency
                notification to your trusted contacts. (Simulation only — no real calls or sirens.)
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => simulateSecurityAlert('Emergency')}
              className="btn-ghost inline-flex items-center gap-2 rounded-2xl border-amber-400/40 px-5 py-3 text-xs font-semibold text-amber-300"
            >
              <BellRing className="h-4 w-4" /> Test Emergency Alert
            </button>
            {isLockdown ? (
              <button
                type="button"
                onClick={releaseEmergencyLockdown}
                className="inline-flex items-center gap-2 rounded-2xl bg-emerald-500 px-6 py-3 text-sm font-bold text-white shadow-lg hover:brightness-110"
              >
                <ShieldCheck className="h-4 w-4" /> Release Lockdown
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmOpen(true)}
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-rose-600 to-orange-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-rose-900/50 hover:brightness-110"
              >
                <Siren className="h-4 w-4" /> Activate Lockdown
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Contacts + Emergency Log */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="glass-card rounded-3xl p-6 lg:col-span-7">
          <h3 className="font-display text-base font-semibold">Emergency Contact Roster</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {state.emergencyContacts.map((c) => (
              <div key={c.id} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-xs">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold text-white">{c.name}</p>
                    <p className="text-[11px] text-[var(--text-muted)]">{c.relation}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteEmergencyContact(c.id)}
                    className="rounded-lg p-1 text-rose-300 hover:bg-rose-500/20"
                    title="Delete contact"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="mt-3 space-y-1">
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

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!contactForm.name.trim() || !contactForm.phone.trim()) return;
              addEmergencyContact({
                name: contactForm.name.trim(),
                relation: contactForm.relation.trim() || 'Trusted Contact',
                phone: contactForm.phone.trim(),
                email: contactForm.email.trim() || 'contact@smartdoor.sim',
                priority: state.emergencyContacts.length + 1,
              });
              setContactForm({ name: '', relation: '', phone: '', email: '' });
            }}
            className="mt-5 grid gap-3 border-t border-white/10 pt-5 sm:grid-cols-2"
          >
            <input
              required
              placeholder="Contact Name"
              value={contactForm.name}
              onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
              className="input-field rounded-xl px-3.5 py-2 text-xs"
            />
            <input
              placeholder="Relation"
              value={contactForm.relation}
              onChange={(e) => setContactForm({ ...contactForm, relation: e.target.value })}
              className="input-field rounded-xl px-3.5 py-2 text-xs"
            />
            <input
              required
              placeholder="Phone Number"
              value={contactForm.phone}
              onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
              className="input-field rounded-xl px-3.5 py-2 text-xs"
            />
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="Email"
                value={contactForm.email}
                onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                className="input-field flex-1 rounded-xl px-3.5 py-2 text-xs"
              />
              <button type="submit" className="btn-primary inline-flex items-center gap-1 rounded-xl px-4 text-xs font-semibold">
                <Plus className="h-4 w-4" /> Add
              </button>
            </div>
          </form>
        </div>

        <div className="glass-card rounded-3xl p-6 lg:col-span-5">
          <h3 className="font-display text-base font-semibold">Emergency Activity Log</h3>
          <div className="mt-4 space-y-3">
            {emergencyLogs.length === 0 ? (
              <p className="py-6 text-center text-xs text-[var(--text-muted)]">No emergency incidents logged yet.</p>
            ) : (
              emergencyLogs.map((l) => (
                <div key={l.id} className="rounded-2xl border border-rose-400/20 bg-rose-500/5 p-3.5 text-xs">
                  <p className="font-semibold text-rose-200">{l.action}</p>
                  <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                    {l.doorName} · {l.actor} · {new Date(l.timestamp).toLocaleString()}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <ConfirmModal
        open={confirmOpen}
        danger
        title="Trigger Simulated Emergency Lockdown?"
        message="All doors in this property will lock and close immediately, and a critical simulated notification will be sent to your emergency roster."
        confirmLabel="Lockdown Now"
        onConfirm={triggerEmergencyLockdown}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
};
