import React from 'react';
import { motion } from 'framer-motion';
import { Cpu, Eye, Lock, Mail, Phone, ShieldCheck, Sparkles, Target, User } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const AboutPage: React.FC = () => {
  const { navigate } = useApp();

  const pillars = [
    {
      icon: Lock,
      title: 'Zero-Friction Access',
      desc: 'Control virtual entry points, automated lock timers, and emergency lockdowns from a unified 3D interface.',
    },
    {
      icon: Eye,
      title: 'Transparent Oversight',
      desc: 'Complete visibility across visitor approvals, QR guest pass verification, and severity-ranked security alerts.',
    },
    {
      icon: Cpu,
      title: 'Simulation-First Safety',
      desc: 'Built strictly as a modern web application with LocalStorage persistence—explore every workflow with zero hardware.',
    },
    {
      icon: ShieldCheck,
      title: 'Privacy by Design',
      desc: 'All data stays securely in your browser session with no third-party tracking, paid APIs, or cloud lock-in.',
    },
  ];

  return (
    <div className="relative z-10 mx-auto max-w-7xl px-4 pb-16 pt-28 sm:px-6 lg:px-8 lg:pt-32">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-auto max-w-3xl text-center"
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-4 py-1.5 text-xs font-semibold tracking-wider text-cyan-300">
          <Sparkles className="h-3.5 w-3.5" /> ABOUT SMART DOOR
        </div>
        <h1 className="mt-5 font-display text-4xl font-bold tracking-tight sm:text-5xl">
          Reimagining Home Security for the <span className="text-gradient">Digital Era</span>
        </h1>
        <p className="mt-5 text-base leading-relaxed text-[var(--text-muted)] sm:text-lg">
          SMART DOOR blends futuristic 3D visualization, glassmorphic UX craft, and comprehensive access management into
          one intelligent residential command platform.
        </p>
      </motion.div>

      {/* Vision & Mission */}
      <div className="mt-14 grid gap-6 md:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="glass-card rounded-3xl p-8"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-500/15 text-[var(--color-accent)]">
            <Eye className="h-6 w-6" />
          </div>
          <h2 className="mt-5 font-display text-2xl font-bold">Our Vision</h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
            To make enterprise-grade residential security intuitive, visually inspiring, and accessible from any screen—so
            every homeowner feels confident knowing who enters their home and when.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="glass-card rounded-3xl p-8"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-blue-400/30 bg-blue-500/15 text-blue-300">
            <Target className="h-6 w-6" />
          </div>
          <h2 className="mt-5 font-display text-2xl font-bold">Our Mission</h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
            Deliver a seamless smart-security experience combining real-time 3D door simulation, verifiable QR guest
            passes, intelligent alerting, multi-home governance, and actionable analytics in one cohesive product.
          </p>
        </motion.div>
      </div>

      {/* Pillars */}
      <div className="mt-16">
        <h2 className="text-center font-display text-2xl font-bold sm:text-3xl">Core Platform Principles</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map((p) => (
            <div key={p.title} className="glass-card rounded-3xl p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-400/25 bg-cyan-500/10 text-[var(--color-accent)]">
                <p.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold">{p.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">{p.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Creator / Contact Profile Card */}
      <div className="glass-strong mt-16 grid items-center gap-8 rounded-[2rem] p-8 md:grid-cols-12">
        <div className="md:col-span-8">
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--color-accent)]">
            Project Creator
          </span>
          <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">SHALINI S A</h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">
            Designed and crafted as a complete commercial-grade smart home security simulation showcasing modern UI/UX
            design, interactive Three.js 3D graphics, analytics visualization, and resilient frontend architecture.
          </p>
          <div className="mt-5 flex flex-wrap gap-4 text-sm">
            <a
              href="mailto:shalini97sa@gmail.com"
              className="btn-ghost inline-flex items-center gap-2 rounded-xl px-4 py-2"
            >
              <Mail className="h-4 w-4 text-[var(--color-accent)]" /> shalini97sa@gmail.com
            </a>
            <a href="tel:8015989799" className="btn-ghost inline-flex items-center gap-2 rounded-xl px-4 py-2">
              <Phone className="h-4 w-4 text-[var(--color-accent)]" /> 8015989799
            </a>
          </div>
        </div>
        <div className="flex flex-col items-center gap-3 md:col-span-4">
          <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-[#176BFF] to-[#00D9FF] text-white shadow-glow">
            <User className="h-10 w-10" />
          </div>
          <span className="font-display text-sm font-semibold tracking-wider text-cyan-300">@S A Shalini</span>
          <button
            type="button"
            onClick={() => navigate('contact')}
            className="btn-primary rounded-xl px-5 py-2 text-xs font-semibold"
          >
            Get in Touch
          </button>
        </div>
      </div>
    </div>
  );
};
