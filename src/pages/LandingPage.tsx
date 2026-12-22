import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  Bot,
  Camera,
  CheckCircle2,
  Fingerprint,
  KeyRound,
  Lock,
  LockOpen,
  QrCode,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Users,
  Wifi,
  Zap,
} from 'lucide-react';
import { SmartDoor3D } from '../components/SmartDoor3D';
import { useApp } from '../context/AppContext';

export const LandingPage: React.FC = () => {
  const { navigate, loginDemoOwner, currentUser } = useApp();
  const [heroLocked, setHeroLocked] = useState(true);
  const [heroOpen, setHeroOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'door' | 'pass' | 'analytics' | 'ai'>('door');

  const handleExplore = () => {
    if (currentUser) {
      navigate('dashboard', 'doors');
    } else {
      loginDemoOwner();
      navigate('dashboard', 'doors');
    }
  };

  const floatingIcons = [
    { Icon: Shield, label: 'Shield', className: 'left-2 top-8 sm:left-4 sm:top-12', delay: 0 },
    { Icon: Lock, label: 'Smart Lock', className: 'right-2 top-16 sm:right-6 sm:top-14', delay: 0.8 },
    { Icon: Fingerprint, label: 'Biometric', className: '-left-1 top-1/2 sm:left-0', delay: 1.5 },
    { Icon: KeyRound, label: 'Digital Key', className: 'right-0 top-1/2 sm:right-2', delay: 2.1 },
    { Icon: Wifi, label: 'Encrypted', className: 'left-6 bottom-20 sm:left-8', delay: 1.1 },
    { Icon: Camera, label: 'Vision Guard', className: 'right-6 bottom-24 sm:right-8', delay: 0.4 },
  ];

  const features = [
    {
      icon: Lock,
      title: '3D Virtual Door Control',
      desc: 'Lock, unlock, open, and close virtual smart doors with real-time 3D deadbolt animation, auto-lock timers, and lockdown mode.',
    },
    {
      icon: QrCode,
      title: 'Digital QR Guest Passes',
      desc: 'Generate scannable QR codes and one-time or temporary PIN passes with expiration windows and instant revocation.',
    },
    {
      icon: Users,
      title: 'Visitor & Family Hub',
      desc: 'Approve visitors, track check-in/out logs, block unverified guests, and assign granular role-based family permissions.',
    },
    {
      icon: ShieldAlert,
      title: 'Live Alert Center',
      desc: 'Monitor severity-ranked alerts for invalid PINs, door-left-open reminders, suspicious activity, and emergency triggers.',
    },
    {
      icon: BarChart3,
      title: 'Security Analytics',
      desc: 'Interactive Chart.js reports covering peak visiting hours, access success ratios, heatmaps, CSV export, and print summaries.',
    },
    {
      icon: Bot,
      title: 'Smart Security Assistant',
      desc: 'Conversational AI-style assistant that queries your live door status, guest passes, alerts, and safety recommendations locally.',
    },
  ];

  const steps = [
    {
      step: '01',
      title: 'Configure Virtual Properties',
      desc: 'Add residences, pair virtual smart doors, and customize auto-lock timers and night schedules.',
    },
    {
      step: '02',
      title: 'Invite Family & Guests',
      desc: 'Assign role permissions to household members and issue expiring QR digital guest passes in seconds.',
    },
    {
      step: '03',
      title: 'Monitor & Command Security',
      desc: 'Control doors in 3D, react to simulated alerts, activate Vacation Mode, and export compliance reports.',
    },
  ];

  const showcaseTabs = {
    door: {
      title: 'Real-Time 3D Deadbolt Command',
      desc: 'Every action immediately updates the interactive Three.js door frame, deadbolt cylinders, keypad display, and audit trail.',
      points: ['One-click Lock / Unlock / Open / Close', 'Auto-Lock countdown & scheduled night locking', 'Multi-door & Emergency Lockdown controls'],
      stat: '99.7% Simulated Reliability',
    },
    pass: {
      title: 'Zero-Friction Digital Guest Passes',
      desc: 'Generate unique Guest IDs, 6-digit temporary codes, and genuine scannable QR codes with built-in pass verification simulation.',
      points: ['One-Time & Temporary expiring passes', 'One-click Copy Code & Share Details', 'Instant revocation & Vacation Mode block'],
      stat: 'AES-256 Demo Encoding',
    },
    analytics: {
      title: 'Executive-Grade Security Intelligence',
      desc: 'Visualize daily, weekly, and monthly access metrics with peak-hour graphs, activity heatmaps, and exportable CSV reports.',
      points: ['Successful vs Failed access tracking', 'Family activity & visitor frequency charts', 'One-click CSV export & Print Report'],
      stat: '6 Interactive Chart Views',
    },
    ai: {
      title: 'Local Smart Security Assistant',
      desc: 'Ask natural questions about locked doors, unread critical alerts, active passes, and personalized home safety tips.',
      points: ['Zero external APIs or paid keys needed', 'Reads live state from your dashboard', 'Instant actionable security recommendations'],
      stat: '100% Client-Side Engine',
    },
  };

  return (
    <div className="relative z-10 overflow-x-clip">
      {/* HERO SECTION */}
      <section className="relative mx-auto flex min-h-[100svh] max-w-7xl flex-col justify-center px-4 pb-16 pt-28 sm:px-6 lg:px-8 lg:pt-32">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-8">
          {/* Left Hero Copy */}
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
            className="lg:col-span-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-cyan-300 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5" />
              NEXT-GEN SMART HOME SECURITY PLATFORM
            </div>

            <h1 className="mt-6 font-display text-4xl font-bold leading-[1.06] tracking-tight sm:text-5xl xl:text-[3.7rem]">
              <span className="text-gradient">WELCOME TO THE FUTURE</span>
              <br />
              <span>OF HOME SECURITY.</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--text-muted)] sm:text-lg">
              Your Home. Your Security. Your Control. Experience a unified 3D command center built to protect every
              door, verify every visitor, and orchestrate home safety in real time.
            </p>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--text-muted)]/90">
              Manage virtual smart locks, issue QR guest passes, track live alerts, analyze access trends, and consult
              your built-in Smart Security Assistant—all inside a cinematic interactive web simulation requiring zero
              physical hardware.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={handleExplore}
                className="btn-primary inline-flex items-center gap-2.5 rounded-2xl px-7 py-3.5 text-sm font-semibold sm:text-base"
              >
                Explore Smart Door
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('register')}
                className="btn-ghost inline-flex items-center gap-2 rounded-2xl px-7 py-3.5 text-sm font-semibold sm:text-base"
              >
                Get Started
              </button>
            </div>

            <div className="mt-9 grid max-w-lg grid-cols-3 gap-4 border-t border-[var(--border-glass)] pt-6">
              <div>
                <p className="font-display text-xl font-bold text-[var(--color-accent)] sm:text-2xl">13+</p>
                <p className="text-xs text-[var(--text-muted)]">Security Modules</p>
              </div>
              <div>
                <p className="font-display text-xl font-bold text-[var(--color-accent)] sm:text-2xl">3D Live</p>
                <p className="text-xs text-[var(--text-muted)]">WebGL Door Twin</p>
              </div>
              <div>
                <p className="font-display text-xl font-bold text-[var(--color-accent)] sm:text-2xl">Local</p>
                <p className="text-xs text-[var(--text-muted)]">Zero-Hardware Sim</p>
              </div>
            </div>
          </motion.div>

          {/* Right 3D Door Showcase */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.75, delay: 0.1 }}
            className="relative lg:col-span-6"
          >
            <div className="relative mx-auto max-w-[540px]">
              {/* Soft halo behind 3D door */}
              <div
                className="pointer-events-none absolute inset-8 rounded-full blur-[95px] opacity-30"
                style={{
                  background: heroOpen
                    ? 'radial-gradient(circle, #fbbf24 0%, #176BFF 70%)'
                    : heroLocked
                      ? 'radial-gradient(circle, #00D9FF 0%, #176BFF 70%)'
                      : 'radial-gradient(circle, #34d399 0%, #176BFF 70%)',
                }}
              />

              {/* Animated Floating Security Icons */}
              {floatingIcons.map(({ Icon, label, className, delay }) => (
                <motion.div
                  key={label}
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 4.5 + delay * 0.4, repeat: Infinity, ease: 'easeInOut', delay }}
                  className={`glass pointer-events-none absolute z-20 hidden items-center gap-2 rounded-2xl px-3 py-2 text-xs font-medium shadow-glow sm:flex ${className}`}
                >
                  <Icon className="h-4 w-4 text-[var(--color-accent)]" />
                  <span>{label}</span>
                </motion.div>
              ))}

              {/* Real Three.js 3D Smart Door */}
              <SmartDoor3D
                locked={heroLocked}
                open={heroOpen}
                label="Interactive Preview · Move Cursor"
                onToggleLock={() => {
                  if (heroOpen) {
                    setHeroOpen(false);
                    setHeroLocked(true);
                  } else {
                    setHeroLocked((l) => !l);
                  }
                }}
              />

              {/* Quick Live Controls under Hero 3D Door */}
              <div className="mt-2 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setHeroOpen(false);
                    setHeroLocked(true);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                    heroLocked && !heroOpen ? 'btn-primary' : 'btn-ghost'
                  }`}
                >
                  <Lock className="h-3.5 w-3.5" /> Lock
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setHeroLocked(false);
                    setHeroOpen(false);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                    !heroLocked && !heroOpen ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-900/40' : 'btn-ghost'
                  }`}
                >
                  <LockOpen className="h-3.5 w-3.5" /> Unlock
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setHeroLocked(false);
                    setHeroOpen((o) => !o);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                    heroOpen ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-900/40' : 'btn-ghost'
                  }`}
                >
                  <Zap className="h-3.5 w-3.5" /> {heroOpen ? 'Close Door' : 'Open Door'}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--color-accent)]">
            Platform Capabilities
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Engineered Like a Commercial Security Suite
          </h2>
          <p className="mt-3 text-sm text-[var(--text-muted)] sm:text-base">
            Every control, alert, QR pass, chart, and door state operates seamlessly in your browser with persistent
            LocalStorage synchronization.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {features.map((f, idx) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
              className="glass-card group rounded-3xl p-6"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-400/30 bg-gradient-to-br from-blue-600/25 to-cyan-400/15 text-[var(--color-accent)] transition-transform duration-300 group-hover:scale-110">
                <f.icon className="h-6 w-6" />
              </div>
              <h3 className="mt-5 font-display text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* INTERACTIVE MODULE SHOWCASE */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="glass-strong overflow-hidden rounded-[2rem] p-6 sm:p-10">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--color-accent)]">
                Unified Command Center
              </span>
              <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">Explore Core Modules</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ['door', '3D Door'],
                  ['pass', 'QR Pass'],
                  ['analytics', 'Analytics'],
                  ['ai', 'Assistant'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveTab(key)}
                  className={`rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                    activeTab === key ? 'btn-primary' : 'btn-ghost'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h3 className="font-display text-2xl font-bold">{showcaseTabs[activeTab].title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
                {showcaseTabs[activeTab].desc}
              </p>
              <ul className="mt-6 space-y-3">
                {showcaseTabs[activeTab].points.map((pt) => (
                  <li key={pt} className="flex items-center gap-3 text-sm">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--color-accent)]" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={handleExplore}
                  className="btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
                >
                  Launch Live Module <ArrowRight className="h-4 w-4" />
                </button>
                <span className="rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-semibold text-cyan-300">
                  {showcaseTabs[activeTab].stat}
                </span>
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="glass rounded-3xl border border-cyan-400/25 p-6">
                <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                  <span>Simulation Snapshot</span>
                  <span className="inline-flex items-center gap-1.5 text-emerald-400">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" /> Active
                  </span>
                </div>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-white/5 p-4">
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Security Score</p>
                    <p className="mt-1 font-display text-2xl font-bold text-cyan-300">94%</p>
                  </div>
                  <div className="rounded-2xl bg-white/5 p-4">
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Doors Armed</p>
                    <p className="mt-1 font-display text-2xl font-bold text-emerald-300">3 / 3</p>
                  </div>
                  <div className="rounded-2xl bg-white/5 p-4">
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Active Passes</p>
                    <p className="mt-1 font-display text-2xl font-bold text-blue-300">3</p>
                  </div>
                  <div className="rounded-2xl bg-white/5 p-4">
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Encryption</p>
                    <p className="mt-1 font-display text-xl font-bold text-white">AES-256</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--color-accent)]">
            Simple Workflow
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">How SMART DOOR Works</h2>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {steps.map((s, i) => (
            <motion.div
              key={s.step}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className="glass-card relative rounded-3xl p-7"
            >
              <span className="font-display text-4xl font-bold text-cyan-400/30">{s.step}</span>
              <h3 className="mt-3 font-display text-xl font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA BANNER */}
      <section className="mx-auto max-w-7xl px-4 pb-8 pt-6 sm:px-6 lg:px-8">
        <div className="glass-strong relative overflow-hidden rounded-[2rem] px-6 py-14 text-center sm:px-12">
          <div
            className="pointer-events-none absolute left-1/2 top-0 h-56 w-[460px] -translate-x-1/2 rounded-full blur-[110px] opacity-30"
            style={{ background: 'linear-gradient(90deg, var(--color-primary), var(--color-accent))' }}
          />
          <ShieldCheck className="mx-auto h-12 w-12 text-[var(--color-accent)]" />
          <h2 className="relative mt-4 font-display text-3xl font-bold sm:text-4xl">
            Step Inside the Smart Home Command Center
          </h2>
          <p className="relative mx-auto mt-3 max-w-xl text-sm text-[var(--text-muted)] sm:text-base">
            Create a local demo account or jump straight in with Demo Owner Access to experience every 3D door, QR pass,
            chart, and assistant interaction immediately.
          </p>
          <div className="relative mt-8 flex flex-wrap justify-center gap-4">
            <button
              type="button"
              onClick={() => navigate('register')}
              className="btn-primary rounded-2xl px-8 py-3.5 text-sm font-semibold"
            >
              Create Free Demo Account
            </button>
            <button
              type="button"
              onClick={handleExplore}
              className="btn-ghost rounded-2xl px-8 py-3.5 text-sm font-semibold"
            >
              Instant Demo Dashboard
            </button>
          </div>
          <p className="relative mt-5 text-xs text-[var(--text-muted)]">
            Simulation Notice: Website-only interactive platform. Does not connect to physical locks or hardware.
          </p>
        </div>
      </section>
    </div>
  );
};
