import React from 'react';
import {
  BarChart3,
  Bot,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  DoorClosed,
  History,
  LayoutDashboard,
  LogOut,
  Plane,
  QrCode,
  Settings,
  ShieldAlert,
  Siren,
  UserCircle2,
  Users,
  UsersRound,
  X,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useApp } from '../context/AppContext';
import { DashboardSection } from '../types';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: { id: DashboardSection; label: string; icon: React.ComponentType<{ className?: string }>; badgeKey?: 'alerts' | 'passes' }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'doors', label: 'Door Control', icon: DoorClosed },
  { id: 'visitors', label: 'Visitor Management', icon: Users },
  { id: 'passes', label: 'Digital Guest Pass', icon: QrCode, badgeKey: 'passes' },
  { id: 'history', label: 'Access History', icon: History },
  { id: 'alerts', label: 'Security Alerts', icon: ShieldAlert, badgeKey: 'alerts' },
  { id: 'family', label: 'Family Management', icon: UsersRound },
  { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
  { id: 'calendar', label: 'Security Calendar', icon: CalendarDays },
  { id: 'assistant', label: 'Smart Assistant', icon: Bot },
  { id: 'vacation', label: 'Vacation Mode', icon: Plane },
  { id: 'emergency', label: 'Emergency Mode', icon: Siren },
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'profile', label: 'My Profile', icon: UserCircle2 },
];

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) => {
  const { section, setSection, navigate, logout, activeAlerts, activePasses, state } = useApp();

  const unreadAlerts = activeAlerts.filter((a) => !a.read).length;
  const livePasses = activePasses.filter((p) => p.status === 'Active').length;

  const renderContent = (isMobile: boolean) => (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[var(--border-glass)] px-4 py-4">
        {!collapsed || isMobile ? (
          <BrandLogo size="sm" onClick={() => navigate('landing')} />
        ) : (
          <button
            type="button"
            onClick={() => navigate('landing')}
            className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#176BFF] to-[#00D9FF] font-display text-xs font-bold text-white"
            title="SMART DOOR Home"
          >
            SD
          </button>
        )}
        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-white/10"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden h-7 w-7 items-center justify-center rounded-lg border border-[var(--border-glass)] text-[var(--text-muted)] transition hover:border-cyan-400/50 hover:text-[var(--color-accent)] lg:flex"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        )}
      </div>

      {/* Nav Items */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-2.5 py-4">
        {NAV_ITEMS.map((item) => {
          const active = section === item.id;
          const isEmergency = item.id === 'emergency';
          const badge =
            item.badgeKey === 'alerts'
              ? unreadAlerts
              : item.badgeKey === 'passes'
                ? livePasses
                : 0;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setSection(item.id);
                if (isMobile) onCloseMobile();
              }}
              title={collapsed && !isMobile ? item.label : undefined}
              className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                active
                  ? isEmergency
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-400/40 shadow-[0_0_20px_-8px_rgba(244,63,94,0.65)]'
                    : 'bg-gradient-to-r from-[rgba(var(--color-primary-rgb),0.28)] to-[rgba(var(--color-accent-rgb),0.14)] text-[var(--color-accent)] border border-[rgba(var(--color-accent-rgb),0.35)]'
                  : isEmergency
                    ? 'border border-transparent text-rose-400/90 hover:bg-rose-500/10'
                    : 'border border-transparent text-[var(--text-muted)] hover:bg-white/5 hover:text-[var(--text-main)]'
              } ${collapsed && !isMobile ? 'justify-center px-0' : ''}`}
            >
              <item.icon className="h-[18px] w-[18px] shrink-0" />
              {(!collapsed || isMobile) && (
                <>
                  <span className="flex-1 truncate text-left">{item.label}</span>
                  {item.id === 'vacation' && state.vacation.enabled && (
                    <span className="h-2 w-2 rounded-full bg-amber-400" title="Vacation mode active" />
                  )}
                  {badge > 0 && (
                    <span
                      className={`inline-flex min-w-[20px] items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                        item.badgeKey === 'alerts'
                          ? 'bg-rose-500/25 text-rose-300'
                          : 'bg-cyan-500/20 text-cyan-300'
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                </>
              )}
            </button>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="border-t border-[var(--border-glass)] p-3">
        <button
          type="button"
          onClick={logout}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--text-muted)] transition hover:bg-rose-500/10 hover:text-rose-300 ${
            collapsed && !isMobile ? 'justify-center px-0' : ''
          }`}
          title="Sign out"
        >
          <LogOut className="h-[18px] w-[18px] shrink-0" />
          {(!collapsed || isMobile) && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside
        className={`no-print glass-strong sticky top-0 hidden h-screen shrink-0 border-r border-[var(--border-glass)] transition-all duration-300 lg:block ${
          collapsed ? 'w-[76px]' : 'w-[262px]'
        }`}
      >
        {renderContent(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-[70] lg:hidden">
          <div className="absolute inset-0 bg-black/65 backdrop-blur-sm" onClick={onCloseMobile} />
          <aside className="glass-strong relative z-10 h-full w-[270px] border-r border-[var(--border-glass)]">
            {renderContent(true)}
          </aside>
        </div>
      )}
    </>
  );
};
