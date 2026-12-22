import React, { useState } from 'react';
import { Mail, Phone, ShieldCheck, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useApp } from '../context/AppContext';

export const Footer: React.FC = () => {
  const { navigate, loginDemoOwner, currentUser } = useApp();
  const [policyModal, setPolicyModal] = useState<'privacy' | 'terms' | null>(null);

  const openDashboardOrDemo = (sec: 'overview' | 'doors' | 'visitors' | 'passes' | 'reports') => {
    if (currentUser) {
      navigate('dashboard', sec);
    } else {
      loginDemoOwner();
      navigate('dashboard', sec);
    }
  };

  return (
    <footer className="no-print relative z-10 mt-20 border-t border-[var(--border-glass)] bg-[#040B16]/75 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 pb-8 pt-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand column */}
          <div className="space-y-4">
            <BrandLogo size="md" showTagline onClick={() => navigate('landing')} />
            <p className="text-sm leading-relaxed text-slate-400">
              Next-generation digital smart-home security platform built for effortless door control, visitor verification,
              and real-time safety awareness.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-[11px] font-medium text-cyan-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Interactive Simulation · No Hardware Required
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-white">Quick Links</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li>
                <button type="button" onClick={() => navigate('landing')} className="transition hover:text-cyan-300">
                  Home
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('about')} className="transition hover:text-cyan-300">
                  About Us
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('contact')} className="transition hover:text-cyan-300">
                  Contact
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('login')} className="transition hover:text-cyan-300">
                  Login
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('register')} className="transition hover:text-cyan-300">
                  Create Account
                </button>
              </li>
            </ul>
          </div>

          {/* Features */}
          <div>
            <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-white">Features</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li>
                <button type="button" onClick={() => openDashboardOrDemo('doors')} className="transition hover:text-cyan-300">
                  3D Virtual Door Control
                </button>
              </li>
              <li>
                <button type="button" onClick={() => openDashboardOrDemo('visitors')} className="transition hover:text-cyan-300">
                  Visitor Management
                </button>
              </li>
              <li>
                <button type="button" onClick={() => openDashboardOrDemo('passes')} className="transition hover:text-cyan-300">
                  Digital QR Guest Passes
                </button>
              </li>
              <li>
                <button type="button" onClick={() => openDashboardOrDemo('reports')} className="transition hover:text-cyan-300">
                  Security Analytics & Reports
                </button>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-white">Support & Legal</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-cyan-400" />
                <a href="mailto:shalini97sa@gmail.com" className="transition hover:text-cyan-300">
                  shalini97sa@gmail.com
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-cyan-400" />
                <a href="tel:8015989799" className="transition hover:text-cyan-300">
                  8015989799
                </a>
              </li>
              <li>
                <button type="button" onClick={() => setPolicyModal('privacy')} className="transition hover:text-cyan-300">
                  Privacy Policy
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setPolicyModal('terms')} className="transition hover:text-cyan-300">
                  Terms and Conditions
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar with EXACT creator signature at the extreme bottom-right */}
        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 sm:flex-row">
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} SMART DOOR Security Platform. Simulated web application for demonstration.
          </p>
          <span
            className="accent-glow-text select-none font-display text-xs font-medium tracking-[0.14em] text-slate-400 transition-all duration-300 sm:ml-auto sm:text-right"
            aria-label="Creator signature"
          >
            @S A Shalini
          </span>
        </div>
      </div>

      {/* Policy Modal */}
      {policyModal && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setPolicyModal(null)} />
          <div className="glass-strong relative z-10 max-h-[80vh] w-full max-w-lg overflow-y-auto rounded-3xl p-6 text-slate-200">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-white">
                {policyModal === 'privacy' ? 'Privacy Policy' : 'Terms and Conditions'}
              </h3>
              <button
                type="button"
                onClick={() => setPolicyModal(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-300">
              {policyModal === 'privacy' ? (
                <>
                  <p>
                    SMART DOOR operates purely as a client-side web simulation. All demo data—including visitor records,
                    virtual door states, guest passes, contact submissions, and preferences—is stored exclusively inside
                    your browser&apos;s LocalStorage.
                  </p>
                  <p>
                    No data is transmitted to external hardware, IoT servers, or third-party analytics providers. You can
                    clear all locally saved data anytime from Settings &gt; Reset Demo Data.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    This platform is designed for demonstration and interactive evaluation of smart-home security UX. It
                    does not connect to, unlock, or control any physical door, lock, or sensor hardware.
                  </p>
                  <p>
                    Simulated emergency dispatch, password resets, QR pass verification, and smart assistant responses are
                    for frontend exploration only.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};
