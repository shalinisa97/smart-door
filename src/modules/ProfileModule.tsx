import React, { useState } from 'react';
import { Calendar, LogOut, Mail, MapPin, Phone, Save, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ProfileModule: React.FC = () => {
  const { currentUser, updateProfile, logout, securityScore } = useApp();
  const [form, setForm] = useState({
    name: currentUser?.name || '',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '',
    address: currentUser?.address || '',
    bio: currentUser?.bio || '',
  });

  if (!currentUser) return null;

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => updateProfile({ avatar: String(reader.result || '') });
    reader.readAsDataURL(file);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Identity Card */}
      <div className="glass-strong flex flex-col items-center rounded-3xl p-8 text-center lg:col-span-4">
        <img
          src={currentUser.avatar}
          alt={currentUser.name}
          className="h-28 w-28 rounded-3xl border-2 border-cyan-400/50 object-cover shadow-glow"
        />
        <label className="btn-ghost mt-4 cursor-pointer rounded-xl px-4 py-1.5 text-xs font-semibold">
          Change Avatar
          <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
        </label>
        <h2 className="mt-4 font-display text-xl font-bold">{currentUser.name}</h2>
        <span className="mt-1 rounded-full bg-cyan-500/20 px-3 py-0.5 text-xs font-semibold text-cyan-300">
          {currentUser.role}
        </span>

        <div className="mt-6 w-full space-y-2.5 border-t border-white/10 pt-5 text-left text-xs text-[var(--text-muted)]">
          <div className="flex items-center gap-2.5">
            <Mail className="h-4 w-4 text-[var(--color-accent)]" /> {currentUser.email}
          </div>
          <div className="flex items-center gap-2.5">
            <Phone className="h-4 w-4 text-[var(--color-accent)]" /> {currentUser.phone}
          </div>
          <div className="flex items-center gap-2.5">
            <MapPin className="h-4 w-4 text-[var(--color-accent)]" /> {currentUser.address}
          </div>
          <div className="flex items-center gap-2.5">
            <Calendar className="h-4 w-4 text-[var(--color-accent)]" /> Joined {currentUser.joinedDate}
          </div>
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-4 w-4 text-emerald-400" /> Security Score: {securityScore}%
          </div>
        </div>

        <button
          type="button"
          onClick={logout}
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-rose-400/35 bg-rose-500/10 py-2.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
        >
          <LogOut className="h-4 w-4" /> Sign Out
        </button>
      </div>

      {/* Edit Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          updateProfile(form);
        }}
        className="glass-card space-y-5 rounded-3xl p-6 sm:p-8 lg:col-span-8"
      >
        <div>
          <h3 className="font-display text-xl font-bold">Profile Details</h3>
          <p className="text-xs text-[var(--text-muted)]">Update your homeowner identity stored locally in your browser.</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Full Name</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input-field mt-1 w-full rounded-xl px-4 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Phone Number</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="input-field mt-1 w-full rounded-xl px-4 py-2.5 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Email Address</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="input-field mt-1 w-full rounded-xl px-4 py-2.5 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Residence Address</label>
            <input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="input-field mt-1 w-full rounded-xl px-4 py-2.5 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Bio / Security Notes</label>
            <textarea
              rows={4}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="input-field mt-1 w-full resize-none rounded-xl px-4 py-2.5 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          className="btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold"
        >
          <Save className="h-4 w-4" /> Save Profile Changes
        </button>
      </form>
    </div>
  );
};
