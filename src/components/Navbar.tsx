import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Moon, Sun, X, LayoutDashboard } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useApp } from '../context/AppContext';

export const Navbar: React.FC = () => {
  const { page, navigate, currentUser, state, updateTheme } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToSection = (id: string) => {
    setMobileOpen(false);
    if (page !== 'landing') {
      navigate('landing');
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navLinks = [
    { label: 'Home', active: page === 'landing', action: () => navigate('landing') },
    { label: 'Features', active: false, action: () => scrollToSection('features') },
    { label: 'How It Works', active: false, action: () => scrollToSection('how-it-works') },
    { label: 'About Us', active: page === 'about', action: () => navigate('about') },
    { label: 'Contact', active: page === 'contact', action: () => navigate('contact') },
  ];

  return (
    <header
      className={`no-print fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled ? 'py-2.5' : 'py-4'
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          className={`flex items-center justify-between rounded-2xl px-4 py-2.5 transition-all duration-300 sm:px-6 ${
            scrolled ? 'glass-strong shadow-glass' : 'glass'
          }`}
        >
          <BrandLogo
            size="sm"
            onClick={() => {
              setMobileOpen(false);
              navigate('landing');
            }}
          />

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 lg:flex">
            {navLinks.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={item.action}
                className={`relative rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${
                  item.active ? 'text-[var(--color-accent)]' : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                {item.label}
                {item.active && (
                  <motion.span
                    layoutId="nav-active-dot"
                    className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full"
                    style={{ background: 'linear-gradient(90deg, var(--color-primary), var(--color-accent))' }}
                  />
                )}
              </button>
            ))}
          </nav>

          {/* Right actions */}
          <div className="hidden items-center gap-2.5 lg:flex">
            <button
              type="button"
              onClick={() => updateTheme({ mode: state.theme.mode === 'dark' ? 'light' : 'dark' })}
              className="btn-ghost flex h-9 w-9 items-center justify-center rounded-xl"
              title="Toggle theme"
              aria-label="Toggle dark/light theme"
            >
              {state.theme.mode === 'dark' ? <Sun className="h-4 w-4 text-amber-300" /> : <Moon className="h-4 w-4 text-blue-600" />}
            </button>
            {currentUser ? (
              <button
                type="button"
                onClick={() => navigate('dashboard', 'overview')}
                className="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold"
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => navigate('login')}
                  className="btn-ghost rounded-xl px-4 py-2 text-sm font-medium"
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => navigate('register')}
                  className="btn-primary rounded-xl px-4 py-2 text-sm font-semibold"
                >
                  Get Started
                </button>
              </>
            )}
          </div>

          {/* Mobile toggle */}
          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => updateTheme({ mode: state.theme.mode === 'dark' ? 'light' : 'dark' })}
              className="btn-ghost flex h-9 w-9 items-center justify-center rounded-xl"
              aria-label="Toggle theme"
            >
              {state.theme.mode === 'dark' ? <Sun className="h-4 w-4 text-amber-300" /> : <Moon className="h-4 w-4 text-blue-600" />}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="btn-ghost flex h-9 w-9 items-center justify-center rounded-xl"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="glass-strong mt-2 flex flex-col gap-1 rounded-2xl p-4 lg:hidden"
            >
              {navLinks.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    item.action();
                  }}
                  className={`rounded-xl px-4 py-2.5 text-left text-sm font-medium transition ${
                    item.active ? 'bg-cyan-500/15 text-[var(--color-accent)]' : 'hover:bg-white/5'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              <div className="mt-2 flex flex-col gap-2 border-t border-white/10 pt-3">
                {currentUser ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      navigate('dashboard', 'overview');
                    }}
                    className="btn-primary rounded-xl py-2.5 text-sm font-semibold"
                  >
                    Open Dashboard
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        navigate('login');
                      }}
                      className="btn-ghost rounded-xl py-2.5 text-sm font-medium"
                    >
                      Login
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        navigate('register');
                      }}
                      className="btn-primary rounded-xl py-2.5 text-sm font-semibold"
                    >
                      Get Started
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
};
