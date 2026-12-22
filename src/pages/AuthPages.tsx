import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, KeyRound, Lock, Mail, Phone, ShieldCheck, Sparkles, User } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useApp } from '../context/AppContext';

export const AuthPages: React.FC<{ mode: 'login' | 'register' | 'forgot-password' }> = ({ mode }) => {
  const { navigate, login, loginDemoOwner, register, resetPasswordSim } = useApp();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [resetResult, setResetResult] = useState<{ ok: boolean; message: string } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResetResult(null);

    if (mode === 'login') {
      if (!email.trim() || !password) {
        setError('Please enter both your email and password.');
        return;
      }
      const res = login(email, password, remember);
      if (!res.ok) setError(res.error || 'Unable to sign in.');
      return;
    }

    if (mode === 'register') {
      if (name.trim().length < 2) {
        setError('Full name must be at least 2 characters.');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        setError('Please enter a valid email address.');
        return;
      }
      if (phone.trim().length < 7) {
        setError('Please enter a valid phone number.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      const res = register({ name, email, phone, password });
      if (!res.ok) setError(res.error || 'Registration failed.');
      return;
    }

    if (mode === 'forgot-password') {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        setError('Enter a valid email address.');
        return;
      }
      setResetResult(resetPasswordSim(email));
    }
  };

  return (
    <div className="relative z-10 flex min-h-[100svh] items-center justify-center px-4 pb-16 pt-28 sm:px-6">
      <motion.div
        key={mode}
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.35 }}
        className="glass-strong grid w-full max-w-5xl overflow-hidden rounded-[2rem] lg:grid-cols-12"
      >
        {/* Left Futuristic Visual Panel */}
        <div className="relative hidden flex-col justify-between bg-gradient-to-br from-[#0A2044] via-[#071426] to-[#040B16] p-10 text-white lg:col-span-5 lg:flex">
          <div className="pointer-events-none absolute -right-12 top-1/3 h-64 w-64 rounded-full bg-cyan-400/20 blur-[90px]" />
          <div>
            <BrandLogo size="md" showTagline onClick={() => navigate('landing')} />
            <h2 className="mt-10 font-display text-3xl font-bold leading-tight">
              Your Home. <br />
              <span className="text-cyan-300">Always Protected.</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-300">
              Sign in to control 3D virtual doors, issue QR guest passes, track live security alerts, and view real-time
              home safety analytics.
            </p>
          </div>
          <div className="space-y-3 border-t border-white/10 pt-6 text-xs text-slate-300">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 text-cyan-400" />
              Client-side LocalStorage demo authentication
            </div>
            <div className="flex items-center gap-2.5">
              <KeyRound className="h-4 w-4 text-cyan-400" />
              No physical hardware or external server required
            </div>
            <p className="pt-2 text-[11px] text-slate-500">Demo Owner Profile: SHALINI S A</p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-6 sm:p-10 lg:col-span-7">
          <button
            type="button"
            onClick={() => navigate('landing')}
            className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)] transition hover:text-[var(--color-accent)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
          </button>

          <h1 className="font-display text-2xl font-bold sm:text-3xl">
            {mode === 'login' && 'Welcome Back'}
            {mode === 'register' && 'Create Your Account'}
            {mode === 'forgot-password' && 'Reset Your Password'}
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-muted)]">
            {mode === 'login' && 'Access your SMART DOOR command dashboard.'}
            {mode === 'register' && 'Register a local homeowner profile to start simulating.'}
            {mode === 'forgot-password' && 'Enter your email to simulate a secure recovery link.'}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            {mode === 'register' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="SHALINI S A"
                      className="input-field w-full rounded-xl py-3 pl-10 pr-4 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="8015989799"
                      className="input-field w-full rounded-xl py-3 pl-10 pr-4 text-sm"
                    />
                  </div>
                </div>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="input-field w-full rounded-xl py-3 pl-10 pr-4 text-sm"
                />
              </div>
            </div>

            {mode !== 'forgot-password' && (
              <div>
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="input-field w-full rounded-xl py-3 pl-10 pr-11 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--color-accent)]"
                    aria-label="Toggle password visibility"
                  >
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            )}

            {mode === 'register' && (
              <div>
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="input-field w-full rounded-xl py-3 pl-10 pr-4 text-sm"
                  />
                </div>
              </div>
            )}

            {mode === 'login' && (
              <div className="flex items-center justify-between text-xs">
                <label className="flex cursor-pointer items-center gap-2 text-[var(--text-muted)]">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="h-4 w-4 rounded border-white/20 accent-cyan-400"
                  />
                  Remember me
                </label>
                <button
                  type="button"
                  onClick={() => navigate('forgot-password')}
                  className="font-medium text-[var(--color-accent)] hover:underline"
                >
                  Forgot password?
                </button>
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-rose-400/35 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300">
                {error}
              </div>
            )}

            {resetResult && (
              <div
                className={`flex items-start gap-2 rounded-xl border px-4 py-3 text-xs ${
                  resetResult.ok
                    ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-300'
                    : 'border-amber-400/35 bg-amber-500/10 text-amber-300'
                }`}
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{resetResult.message}</span>
              </div>
            )}

            <button
              type="submit"
              className="btn-primary w-full rounded-xl py-3.5 text-sm font-semibold"
            >
              {mode === 'login' && 'Sign In to Dashboard'}
              {mode === 'register' && 'Create Account & Launch'}
              {mode === 'forgot-password' && 'Send Recovery Simulation'}
            </button>

            {mode === 'login' && (
              <button
                type="button"
                onClick={loginDemoOwner}
                className="btn-ghost inline-flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold"
              >
                <Sparkles className="h-4 w-4 text-[var(--color-accent)]" />
                Demo Quick Access (Owner Simulation)
              </button>
            )}
          </form>

          <div className="mt-6 text-center text-xs text-[var(--text-muted)]">
            {mode === 'login' && (
              <>
                New to SMART DOOR?{' '}
                <button
                  type="button"
                  onClick={() => navigate('register')}
                  className="font-semibold text-[var(--color-accent)] hover:underline"
                >
                  Create an account
                </button>
              </>
            )}
            {mode === 'register' && (
              <>
                Already registered?{' '}
                <button
                  type="button"
                  onClick={() => navigate('login')}
                  className="font-semibold text-[var(--color-accent)] hover:underline"
                >
                  Sign in here
                </button>
              </>
            )}
            {mode === 'forgot-password' && (
              <>
                Remembered your credentials?{' '}
                <button
                  type="button"
                  onClick={() => navigate('login')}
                  className="font-semibold text-[var(--color-accent)] hover:underline"
                >
                  Return to login
                </button>
              </>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};
