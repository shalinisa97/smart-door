import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ContactPage: React.FC = () => {
  const { submitContactForm, state } = useApp();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);

  const validate = () => {
    const e: Record<string, string> = {};
    if (form.name.trim().length < 2) e.name = 'Please enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = 'Enter a valid email address.';
    if (form.subject.trim().length < 3) e.subject = 'Please provide a brief subject.';
    if (form.message.trim().length < 10) e.message = 'Message must be at least 10 characters.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    submitContactForm({
      name: form.name.trim(),
      email: form.email.trim(),
      subject: form.subject.trim(),
      message: form.message.trim(),
    });
    setSent(true);
    setForm({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <div className="relative z-10 mx-auto max-w-7xl px-4 pb-16 pt-28 sm:px-6 lg:px-8 lg:pt-32">
      <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-2xl text-center">
        <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--color-accent)]">Contact Us</span>
        <h1 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">
          Let&apos;s Secure the Future <span className="text-gradient">Together</span>
        </h1>
        <p className="mt-4 text-sm text-[var(--text-muted)] sm:text-base">
          Questions about SMART DOOR features, simulation workflows, or custom collaborations? Send us a message—all
          demo inquiries are saved cleanly inside LocalStorage.
        </p>
      </motion.div>

      <div className="mt-12 grid gap-8 lg:grid-cols-12">
        {/* Contact Details */}
        <div className="space-y-5 lg:col-span-5">
          <div className="glass-card rounded-3xl p-6">
            <h2 className="font-display text-xl font-semibold">Direct Contact</h2>
            <p className="mt-1 text-xs text-[var(--text-muted)]">SHALINI S A · SMART DOOR Lead Creator</p>
            <div className="mt-6 space-y-4 text-sm">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-400/25 bg-cyan-500/10 text-[var(--color-accent)]">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-[var(--text-muted)]">Email</p>
                  <a href="mailto:shalini97sa@gmail.com" className="font-medium hover:text-[var(--color-accent)]">
                    shalini97sa@gmail.com
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-400/25 bg-cyan-500/10 text-[var(--color-accent)]">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-[var(--text-muted)]">Phone</p>
                  <a href="tel:8015989799" className="font-medium hover:text-[var(--color-accent)]">
                    8015989799
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-400/25 bg-cyan-500/10 text-[var(--color-accent)]">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-[var(--text-muted)]">Studio Zone</p>
                  <p className="font-medium">Smart Security Innovation Hub, India</p>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-400/25 bg-cyan-500/10 text-[var(--color-accent)]">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-[var(--text-muted)]">Support Hours</p>
                  <p className="font-medium">Mon – Sat · 09:00 AM – 07:00 PM IST</p>
                </div>
              </div>
            </div>
          </div>

          <div className="glass rounded-3xl p-6">
            <div className="flex items-center gap-2 text-sm font-semibold text-cyan-300">
              <ShieldCheck className="h-5 w-5" /> Simulation Mode Notice
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">
              Submissions on this page are stored locally in your browser to demonstrate full end-to-end form validation
              and confirmation without an external backend. Saved demo messages:{' '}
              <span className="font-semibold text-[var(--text-main)]">{state.contactSubmissions.length}</span>
            </p>
          </div>
        </div>

        {/* Contact Form */}
        <div className="glass-strong rounded-3xl p-6 sm:p-8 lg:col-span-7">
          {sent ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex h-full min-h-[340px] flex-col items-center justify-center text-center"
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-400/40 bg-emerald-500/15 text-emerald-400">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h3 className="mt-5 font-display text-2xl font-bold">Message Sent Successfully!</h3>
              <p className="mt-2 max-w-md text-sm text-[var(--text-muted)]">
                Your inquiry has been logged in LocalStorage. Our team will be glad to assist you.
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="btn-primary mt-6 rounded-xl px-6 py-2.5 text-sm font-semibold"
              >
                Send Another Message
              </button>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Your full name"
                    className="input-field w-full rounded-xl px-4 py-3 text-sm"
                  />
                  {errors.name && <p className="mt-1 text-xs text-rose-400">{errors.name}</p>}
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                    Email
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                    className="input-field w-full rounded-xl px-4 py-3 text-sm"
                  />
                  {errors.email && <p className="mt-1 text-xs text-rose-400">{errors.email}</p>}
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                  Subject
                </label>
                <input
                  type="text"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="How can we help?"
                  className="input-field w-full rounded-xl px-4 py-3 text-sm"
                />
                {errors.subject && <p className="mt-1 text-xs text-rose-400">{errors.subject}</p>}
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                  Message
                </label>
                <textarea
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Tell us about your smart-home security needs..."
                  className="input-field w-full resize-none rounded-xl px-4 py-3 text-sm"
                />
                {errors.message && <p className="mt-1 text-xs text-rose-400">{errors.message}</p>}
              </div>
              <button
                type="submit"
                className="btn-primary inline-flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-semibold sm:w-auto sm:px-8"
              >
                <Send className="h-4 w-4" /> Submit Message
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Recent Demo Submissions */}
      {state.contactSubmissions.length > 0 && (
        <div className="glass mt-10 rounded-3xl p-6">
          <h3 className="font-display text-lg font-semibold">Recent Saved Inquiries (Local Demo)</h3>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {state.contactSubmissions.slice(0, 4).map((m) => (
              <div key={m.id} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold">{m.subject}</span>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    {new Date(m.submittedAt).toLocaleString()}
                  </span>
                </div>
                <p className="mt-1 text-xs text-cyan-300">
                  {m.name} · {m.email}
                </p>
                <p className="mt-2 line-clamp-2 text-xs text-[var(--text-muted)]">{m.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
