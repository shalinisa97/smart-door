import React from 'react';
import { Bell, Building2, Menu, Moon, Plane, ShieldAlert, ShieldCheck, Sun } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface DashboardHeaderProps {
  onOpenMobileSidebar: () => void;
}

const SECTION_TITLES: Record<string, string> = {
  overview: 'Security Overview',
  doors: 'Virtual 3D Door Control',
  visitors: 'Visitor Management',
  passes: 'Digital Guest Pass',
  history: 'Access History Log',
  alerts: 'Security & Alert Centre',
  family: 'Family & Access Management',
  reports: 'Reports & Analytics',
  calendar: 'Security Calendar',
  assistant: 'Smart Security Assistant',
  vacation: 'Vacation Mode',
  emergency: 'Emergency Console',
  settings: 'System Settings',
  profile: 'My Profile',
};

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({ onOpenMobileSidebar }) => {
  const {
    state,
    section,
    setSection,
    activeProperty,
    setActiveProperty,
    activeAlerts,
    currentUser,
    updateTheme,
  } = useApp();

  const unread = activeAlerts.filter((a) => !a.read).length;

  return (
    <header className="no-print glass sticky top-0 z-30 border-b border-[var(--border-glass)] px-4 py-3 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Left: Menu button + title */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            className="btn-ghost flex h-9 w-9 items-center justify-center rounded-xl lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div>
            <h1 className="font-display text-lg font-bold tracking-tight sm:text-xl">
              {SECTION_TITLES[section] || 'Dashboard'}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1 text-cyan-300">
                <ShieldCheck className="h-3.5 w-3.5" /> Interactive Simulation
              </span>
              {activeProperty.securityMode === 'Lockdown' && (
                <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/20 px-2 py-0.5 font-semibold text-rose-300">
                  <ShieldAlert className="h-3 w-3" /> LOCKDOWN
                </span>
              )}
              {state.vacation.enabled && activeProperty.securityMode !== 'Lockdown' && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2 py-0.5 font-semibold text-amber-300">
                  <Plane className="h-3 w-3" /> Vacation Mode
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Property Switcher */}
          <div className="relative hidden items-center sm:flex">
            <Building2 className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--color-accent)]" />
            <select
              value={activeProperty.id}
              onChange={(e) => setActiveProperty(e.target.value)}
              className="input-field rounded-xl py-2 pl-9 pr-8 text-xs font-semibold"
              aria-label="Switch virtual property"
            >
              {state.properties.map((p) => (
                <option key={p.id} value={p.id} className="bg-[#071426] text-white">
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => updateTheme({ mode: state.theme.mode === 'dark' ? 'light' : 'dark' })}
            className="btn-ghost flex h-9 w-9 items-center justify-center rounded-xl"
            title="Toggle Dark / Light Mode"
          >
            {state.theme.mode === 'dark' ? <Sun className="h-4 w-4 text-amber-300" /> : <Moon className="h-4 w-4 text-blue-600" />}
          </button>

          <button
            type="button"
            onClick={() => setSection('alerts')}
            className="btn-ghost relative flex h-9 w-9 items-center justify-center rounded-xl"
            title="Security Alerts"
          >
            <Bell className="h-4 w-4" />
            {unread > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                {unread}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setSection('profile')}
            className="flex items-center gap-2.5 rounded-xl border border-[var(--border-glass)] bg-white/5 px-2.5 py-1.5 transition hover:border-cyan-400/40"
          >
            <img
              src={currentUser?.avatar}
              alt={currentUser?.name || 'User'}
              className="h-7 w-7 rounded-lg object-cover"
            />
            <div className="hidden text-left md:block">
              <p className="text-xs font-semibold leading-tight">{currentUser?.name}</p>
              <p className="text-[10px] text-[var(--text-muted)]">{currentUser?.role}</p>
            </div>
          </button>
        </div>
      </div>
    </header>
  );
};
