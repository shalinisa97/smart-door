import React, { useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import {
  Ban,
  CheckCircle2,
  Copy,
  KeyRound,
  Plus,
  QrCode,
  Share2,
  ShieldCheck,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GuestPass } from '../types';

export const GuestPassModule: React.FC = () => {
  const {
    activePasses,
    activeDoors,
    activeProperty,
    createGuestPass,
    revokeGuestPass,
    verifyGuestPassCode,
    deleteGuestPass,
    notify,
  } = useApp();

  const [tab, setTab] = useState<'active' | 'expired'>('active');
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [doorId, setDoorId] = useState(activeDoors[0]?.id || '');
  const [passType, setPassType] = useState<'One-Time' | 'Temporary'>('Temporary');
  const [expiryDate, setExpiryDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [expiryTime, setExpiryTime] = useState('20:00');
  const [notes, setNotes] = useState('');
  const [featuredPass, setFeaturedPass] = useState<GuestPass | null>(activePasses[0] || null);
  const [verifyInput, setVerifyInput] = useState('');
  const [verifyResult, setVerifyResult] = useState<{ ok: boolean; message: string } | null>(null);

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) return;
    const expIso = new Date(`${expiryDate}T${expiryTime}:00`).toISOString();
    const created = createGuestPass({
      doorId: doorId || activeDoors[0]?.id || '',
      guestName: guestName.trim(),
      guestPhone: guestPhone.trim() || 'Not provided',
      type: passType,
      expiresAt: expIso,
      notes: notes.trim(),
    });
    setFeaturedPass(created);
    setGuestName('');
    setGuestPhone('');
    setNotes('');
  };

  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      notify(`${label} copied`, text, 'success');
    } catch {
      notify('Copy ready', text, 'info');
    }
  };

  const handleShare = async (pass: GuestPass) => {
    const doorName = activeDoors.find((d) => d.id === pass.doorId)?.name || 'Smart Door';
    const text = `SMART DOOR Guest Pass\nProperty: ${activeProperty.name}\nDoor: ${doorName}\nGuest: ${pass.guestName}\nGuest ID: ${pass.guestId}\nAccess Code: ${pass.accessCode}\nValid Until: ${new Date(pass.expiresAt).toLocaleString()}\n(Simulated Web Pass)`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'SMART DOOR Guest Pass', text });
        return;
      } catch {
        // fallback copy
      }
    }
    handleCopy(text, 'Pass details');
  };

  const filteredPasses = activePasses.filter((p) => {
    const isExpired = p.status !== 'Active' || new Date(p.expiresAt).getTime() < Date.now();
    return tab === 'active' ? !isExpired : isExpired;
  });

  const displayPass = featuredPass || activePasses[0] || null;

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Generator Form */}
        <form onSubmit={handleGenerate} className="glass-card space-y-4 rounded-3xl p-6 lg:col-span-7">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-500/15 text-[var(--color-accent)]">
              <Plus className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold">Generate Digital Guest Pass</h2>
              <p className="text-xs text-[var(--text-muted)]">Creates a unique Guest ID, 6-digit PIN &amp; scannable QR code</p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Guest Name *</label>
              <input
                required
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="e.g., Riya Sharma"
                className="input-field mt-1 w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Guest Phone</label>
              <input
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                placeholder="+91 98..."
                className="input-field mt-1 w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Target Door</label>
              <select
                value={doorId}
                onChange={(e) => setDoorId(e.target.value)}
                className="input-field mt-1 w-full rounded-xl px-3.5 py-2.5 text-sm"
              >
                {activeDoors.map((d) => (
                  <option key={d.id} value={d.id} className="bg-[#071426] text-white">
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Pass Type</label>
              <div className="mt-1 grid grid-cols-2 gap-2">
                {(['One-Time', 'Temporary'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setPassType(t)}
                    className={`rounded-xl py-2.5 text-xs font-semibold transition ${
                      passType === t ? 'btn-primary' : 'btn-ghost'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Expiration Date</label>
              <input
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                className="input-field mt-1 w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Expiration Time</label>
              <input
                type="time"
                value={expiryTime}
                onChange={(e) => setExpiryTime(e.target.value)}
                className="input-field mt-1 w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Notes (Optional)</label>
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Delivery instructions or visit purpose"
              className="input-field mt-1 w-full rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>
          <button type="submit" className="btn-primary inline-flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold">
            <QrCode className="h-4 w-4" /> Generate Guest Pass &amp; QR Code
          </button>
        </form>

        {/* Premium Digital Visitor Pass Card */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          {displayPass ? (
            <div className="relative overflow-hidden rounded-[2rem] border border-cyan-400/40 bg-gradient-to-br from-[#0E284D] via-[#071426] to-[#040B16] p-6 text-white shadow-glow">
              <div className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full bg-cyan-400/20 blur-3xl" />
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-display text-xs font-bold tracking-[0.22em] text-cyan-300">SMART DOOR PASS</p>
                  <h3 className="mt-1 font-display text-xl font-bold">{displayPass.guestName}</h3>
                  <p className="text-xs text-slate-300">
                    {activeDoors.find((d) => d.id === displayPass.doorId)?.name || 'Smart Door'} · {displayPass.type}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
                    displayPass.status === 'Active'
                      ? 'bg-emerald-500/25 text-emerald-300'
                      : 'bg-rose-500/25 text-rose-300'
                  }`}
                >
                  {displayPass.status}
                </span>
              </div>

              <div className="mt-5 flex flex-col items-center gap-4 sm:flex-row">
                <div className="shrink-0 rounded-2xl bg-white p-3 shadow-lg">
                  <QRCodeCanvas
                    value={JSON.stringify({
                      brand: 'SMART DOOR',
                      guestId: displayPass.guestId,
                      code: displayPass.accessCode,
                      guest: displayPass.guestName,
                      type: displayPass.type,
                    })}
                    size={126}
                    bgColor="#FFFFFF"
                    fgColor="#071426"
                    level="M"
                  />
                </div>
                <div className="w-full space-y-2 text-center sm:text-left">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-slate-400">Guest ID</p>
                    <p className="font-mono text-sm font-semibold text-cyan-300">{displayPass.guestId}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-slate-400">Temporary Code</p>
                    <p className="font-mono text-2xl font-bold tracking-[0.2em] text-white">{displayPass.accessCode}</p>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Expires: {new Date(displayPass.expiresAt).toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={() => handleCopy(displayPass.accessCode, 'Access Code')}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold hover:bg-white/20"
                >
                  <Copy className="h-3.5 w-3.5" /> Copy Code
                </button>
                <button
                  type="button"
                  onClick={() => handleShare(displayPass)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-cyan-500/20 px-3 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/30"
                >
                  <Share2 className="h-3.5 w-3.5" /> Share
                </button>
              </div>
            </div>
          ) : (
            <div className="glass-card rounded-3xl p-8 text-center text-sm text-[var(--text-muted)]">
              Generate your first digital guest pass to preview its QR card.
            </div>
          )}

          {/* Simulated Pass Verification Terminal */}
          <div className="glass-card rounded-3xl p-5">
            <h4 className="flex items-center gap-2 font-display text-sm font-semibold">
              <ShieldCheck className="h-4 w-4 text-[var(--color-accent)]" /> Verify Guest Pass (Simulator)
            </h4>
            <div className="mt-3 flex gap-2">
              <input
                value={verifyInput}
                onChange={(e) => setVerifyInput(e.target.value)}
                placeholder="Enter 6-digit code or Guest ID"
                className="input-field flex-1 rounded-xl px-3.5 py-2 text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  const res = verifyGuestPassCode(verifyInput);
                  setVerifyResult(res);
                  if (res.pass) setFeaturedPass(res.pass);
                }}
                className="btn-primary rounded-xl px-4 py-2 text-xs font-semibold"
              >
                Verify
              </button>
            </div>
            {verifyResult && (
              <div
                className={`mt-3 flex items-start gap-2 rounded-xl border p-3 text-xs ${
                  verifyResult.ok
                    ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-300'
                    : 'border-rose-400/35 bg-rose-500/10 text-rose-300'
                }`}
              >
                {verifyResult.ok ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <XCircle className="h-4 w-4 shrink-0" />}
                <span>{verifyResult.message}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Active / Expired Passes List */}
      <div className="glass-card rounded-3xl p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex rounded-xl border border-[var(--border-glass)] bg-white/5 p-1 text-xs">
            <button
              type="button"
              onClick={() => setTab('active')}
              className={`rounded-lg px-4 py-1.5 font-semibold transition ${tab === 'active' ? 'btn-primary' : 'text-[var(--text-muted)]'}`}
            >
              Active Passes
            </button>
            <button
              type="button"
              onClick={() => setTab('expired')}
              className={`rounded-lg px-4 py-1.5 font-semibold transition ${tab === 'expired' ? 'btn-primary' : 'text-[var(--text-muted)]'}`}
            >
              Expired / Revoked
            </button>
          </div>
          <span className="text-xs text-[var(--text-muted)]">{filteredPasses.length} pass(es)</span>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredPasses.length === 0 ? (
            <p className="col-span-full py-6 text-center text-sm text-[var(--text-muted)]">
              No passes found under this tab.
            </p>
          ) : (
            filteredPasses.map((p) => (
              <div
                key={p.id}
                onClick={() => setFeaturedPass(p)}
                className={`cursor-pointer rounded-2xl border p-4 transition ${
                  displayPass?.id === p.id
                    ? 'border-cyan-400/50 bg-cyan-500/10'
                    : 'border-white/10 bg-white/5 hover:border-cyan-400/30'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold">{p.guestName}</p>
                    <p className="font-mono text-[11px] text-cyan-300">{p.guestId}</p>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      p.status === 'Active' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                    }`}
                  >
                    {p.status}
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between text-xs text-[var(--text-muted)]">
                  <span className="inline-flex items-center gap-1 font-mono font-semibold text-[var(--text-main)]">
                    <KeyRound className="h-3.5 w-3.5 text-[var(--color-accent)]" /> {p.accessCode}
                  </span>
                  <span>{p.type}</span>
                </div>
                <p className="mt-2 text-[11px] text-[var(--text-muted)]">
                  Exp: {new Date(p.expiresAt).toLocaleString()}
                </p>
                <div className="mt-3 flex items-center gap-2 border-t border-white/10 pt-3">
                  {p.status === 'Active' && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        revokeGuestPass(p.id);
                      }}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-amber-500/15 py-1.5 text-[11px] font-semibold text-amber-300 hover:bg-amber-500/25"
                    >
                      <Ban className="h-3 w-3" /> Revoke
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCopy(p.accessCode, 'Code');
                    }}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-white/10 py-1.5 text-[11px] font-semibold hover:bg-white/20"
                  >
                    <Copy className="h-3 w-3" /> Copy
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteGuestPass(p.id);
                    }}
                    className="rounded-lg bg-rose-500/10 p-1.5 text-rose-300 hover:bg-rose-500/20"
                    title="Delete pass"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
