import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityLog,
  AppDataState,
  CalendarEvent,
  ContactSubmission,
  DashboardSection,
  EmergencyContact,
  FamilyMember,
  GuestPass,
  MaintenanceRecord,
  PageRoute,
  PropertyHome,
  SecurityAlert,
  ThemeSettings,
  ToastMessage,
  UserAccount,
  VacationConfig,
  VirtualDoor,
  Visitor,
} from '../types';
import { ACCENT_PRESETS, INITIAL_STATE, makeAvatarDataUrl, simpleHash } from '../data/seedData';

const STORAGE_KEY = 'smart_door_platform_state_v1';

const uid = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

function loadPersistedState(): AppDataState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<AppDataState>;
    return {
      ...INITIAL_STATE,
      ...parsed,
      vacation: { ...INITIAL_STATE.vacation, ...(parsed.vacation || {}) },
      theme: {
        ...INITIAL_STATE.theme,
        ...(parsed.theme || {}),
        notifications: {
          ...INITIAL_STATE.theme.notifications,
          ...(parsed.theme?.notifications || {}),
        },
      },
    };
  } catch {
    return INITIAL_STATE;
  }
}

export function playFeedbackTone(kind: 'lock' | 'unlock' | 'alert' | 'open', enabled: boolean) {
  if (!enabled || typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    const now = ctx.currentTime;
    if (kind === 'lock') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(280, now + 0.14);
    } else if (kind === 'unlock') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(660, now + 0.16);
    } else if (kind === 'open') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(560, now + 0.18);
    } else {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.setValueAtTime(440, now + 0.12);
    }
    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.start(now);
    osc.stop(now + 0.26);
  } catch {
    // ignore audio block
  }
}

interface AppContextValue {
  state: AppDataState;
  currentUser: UserAccount | null;
  activeProperty: PropertyHome;
  activeDoors: VirtualDoor[];
  activeVisitors: Visitor[];
  activePasses: GuestPass[];
  activeAlerts: SecurityAlert[];
  activeFamily: FamilyMember[];
  activeLogs: ActivityLog[];
  activeEvents: CalendarEvent[];
  activeMaintenance: MaintenanceRecord[];
  securityScore: number;
  page: PageRoute;
  section: DashboardSection;
  navigate: (nextPage: PageRoute, nextSection?: DashboardSection) => void;
  setSection: (sec: DashboardSection) => void;
  toasts: ToastMessage[];
  notify: (title: string, message?: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;

  // Auth
  login: (email: string, password: string, remember: boolean) => { ok: boolean; error?: string };
  loginDemoOwner: () => void;
  register: (payload: { name: string; email: string; phone: string; password: string }) => { ok: boolean; error?: string };
  logout: () => void;
  resetPasswordSim: (email: string) => { ok: boolean; message: string };
  updateProfile: (patch: Partial<Pick<UserAccount, 'name' | 'email' | 'phone' | 'address' | 'bio' | 'avatar'>>) => void;

  // Properties
  setActiveProperty: (propertyId: string) => void;
  addProperty: (payload: Omit<PropertyHome, 'id'>) => void;
  deleteProperty: (propertyId: string) => void;

  // Doors
  setDoorLock: (doorId: string, locked: boolean, source?: ActivityLog['method']) => void;
  setDoorOpen: (doorId: string, open: boolean, source?: ActivityLog['method']) => void;
  updateDoorSettings: (doorId: string, patch: Partial<VirtualDoor>) => void;
  triggerEmergencyLockdown: () => void;
  releaseEmergencyLockdown: () => void;
  addVirtualDoor: (payload: { name: string; location: string }) => void;

  // Visitors
  addVisitor: (payload: Omit<Visitor, 'id' | 'createdAt' | 'propertyId'>) => void;
  updateVisitor: (id: string, patch: Partial<Visitor>) => void;
  deleteVisitor: (id: string) => void;

  // Guest Passes
  createGuestPass: (payload: {
    doorId: string;
    guestName: string;
    guestPhone: string;
    type: 'One-Time' | 'Temporary';
    expiresAt: string;
    notes: string;
  }) => GuestPass;
  revokeGuestPass: (id: string) => void;
  verifyGuestPassCode: (code: string) => { ok: boolean; message: string; pass?: GuestPass };
  deleteGuestPass: (id: string) => void;

  // Alerts
  markAlertRead: (id: string) => void;
  markAllAlertsRead: () => void;
  resolveAlert: (id: string) => void;
  deleteAlert: (id: string) => void;
  simulateSecurityAlert: (category: SecurityAlert['category']) => void;

  // Family
  addFamilyMember: (payload: Omit<FamilyMember, 'id' | 'propertyId' | 'lastAccess' | 'accessCount'>) => void;
  updateFamilyMember: (id: string, patch: Partial<FamilyMember>) => void;
  removeFamilyMember: (id: string) => void;

  // Calendar
  addCalendarEvent: (payload: Omit<CalendarEvent, 'id' | 'propertyId'>) => void;
  deleteCalendarEvent: (id: string) => void;

  // Maintenance
  addMaintenance: (payload: Omit<MaintenanceRecord, 'id' | 'propertyId'>) => void;
  updateMaintenanceStatus: (id: string, status: MaintenanceRecord['status']) => void;
  deleteMaintenance: (id: string) => void;

  // Emergency Contacts
  addEmergencyContact: (payload: Omit<EmergencyContact, 'id'>) => void;
  deleteEmergencyContact: (id: string) => void;

  // Contact form
  submitContactForm: (payload: Omit<ContactSubmission, 'id' | 'submittedAt'>) => void;

  // Vacation / Theme / Tips
  updateVacation: (patch: Partial<VacationConfig>) => void;
  updateTheme: (patch: Partial<ThemeSettings>) => void;
  updateNotifications: (patch: Partial<ThemeSettings['notifications']>) => void;
  toggleSecurityTip: (id: string) => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppDataState>(loadPersistedState);
  const [page, setPage] = useState<PageRoute>('landing');
  const [section, setSection] = useState<DashboardSection>('overview');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const timersRef = useRef<Record<string, number>>({});

  // Persist state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  // Apply theme mode & accent colors dynamically
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme.mode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const preset = ACCENT_PRESETS[state.theme.accent] || ACCENT_PRESETS.cyan;
    root.style.setProperty('--color-primary', preset.primary);
    root.style.setProperty('--color-accent', preset.accent);
    root.style.setProperty('--color-primary-rgb', preset.primaryRgb);
    root.style.setProperty('--color-accent-rgb', preset.accentRgb);
  }, [state.theme.mode, state.theme.accent]);

  const notify = useCallback((title: string, message?: string, type: ToastMessage['type'] = 'info') => {
    const id = uid('toast');
    setToasts((prev) => [...prev.slice(-4), { id, title, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const navigate = useCallback((nextPage: PageRoute, nextSection?: DashboardSection) => {
    setPage(nextPage);
    if (nextSection) setSection(nextSection);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) || null,
    [state.users, state.currentUserId]
  );

  const activeProperty = useMemo(
    () => state.properties.find((p) => p.id === state.activePropertyId) || state.properties[0],
    [state.properties, state.activePropertyId]
  );

  const activeDoors = useMemo(
    () => state.doors.filter((d) => d.propertyId === activeProperty.id),
    [state.doors, activeProperty.id]
  );
  const activeVisitors = useMemo(
    () => state.visitors.filter((v) => v.propertyId === activeProperty.id),
    [state.visitors, activeProperty.id]
  );
  const activePasses = useMemo(
    () => state.guestPasses.filter((g) => g.propertyId === activeProperty.id),
    [state.guestPasses, activeProperty.id]
  );
  const activeAlerts = useMemo(
    () => state.alerts.filter((a) => a.propertyId === activeProperty.id),
    [state.alerts, activeProperty.id]
  );
  const activeFamily = useMemo(
    () => state.family.filter((f) => f.propertyId === activeProperty.id),
    [state.family, activeProperty.id]
  );
  const activeLogs = useMemo(
    () => state.logs.filter((l) => l.propertyId === activeProperty.id),
    [state.logs, activeProperty.id]
  );
  const activeEvents = useMemo(
    () => state.events.filter((e) => e.propertyId === activeProperty.id),
    [state.events, activeProperty.id]
  );
  const activeMaintenance = useMemo(
    () => state.maintenance.filter((m) => m.propertyId === activeProperty.id),
    [state.maintenance, activeProperty.id]
  );

  const securityScore = useMemo(() => {
    let score = 74;
    const lockedRatio = activeDoors.length
      ? activeDoors.filter((d) => d.locked && !d.open).length / activeDoors.length
      : 1;
    score += Math.round(lockedRatio * 14);
    const autoLockCount = activeDoors.filter((d) => d.autoLockEnabled).length;
    score += Math.min(6, autoLockCount * 2);
    const unreadCritical = activeAlerts.filter((a) => !a.resolved && a.severity === 'Critical').length;
    const unreadHigh = activeAlerts.filter((a) => !a.resolved && a.severity === 'High').length;
    score -= unreadCritical * 6 + unreadHigh * 3;
    const completedTips = state.securityTips.filter((t) => t.completed).length;
    score += completedTips;
    if (state.vacation.enabled) score += 4;
    return Math.max(42, Math.min(99, score));
  }, [activeDoors, activeAlerts, state.securityTips, state.vacation.enabled]);

  // Clear auto-lock timers on unmount
  useEffect(() => {
    const ref = timersRef.current;
    return () => {
      Object.values(ref).forEach((id) => window.clearTimeout(id));
    };
  }, []);

  // ---------- Auth ----------
  const login = useCallback(
    (email: string, password: string, remember: boolean) => {
      const normalized = email.trim().toLowerCase();
      const user = state.users.find((u) => u.email.toLowerCase() === normalized);
      if (!user || user.passwordHash !== simpleHash(password)) {
        setState((prev) => ({
          ...prev,
          alerts: [
            {
              id: uid('al'),
              propertyId: prev.activePropertyId,
              title: 'Failed Login Attempt',
              description: `Unsuccessful dashboard sign-in attempted for ${email || 'unknown account'}.`,
              category: 'Failed Login',
              severity: 'Medium',
              timestamp: new Date().toISOString(),
              read: false,
              resolved: false,
            },
            ...prev.alerts,
          ],
        }));
        return { ok: false, error: 'Invalid email or password. Tip: You can also use "Demo Quick Access" below.' };
      }
      setState((prev) => ({ ...prev, currentUserId: user.id, rememberMe: remember }));
      notify(`Welcome back, ${user.name}`, 'Dashboard security session active (simulation).', 'success');
      navigate('dashboard', 'overview');
      return { ok: true };
    },
    [state.users, navigate, notify]
  );

  const loginDemoOwner = useCallback(() => {
    const owner = state.users[0];
    if (!owner) return;
    setState((prev) => ({ ...prev, currentUserId: owner.id, rememberMe: true }));
    notify(`Signed in as ${owner.name}`, 'Exploring SMART DOOR interactive simulation.', 'success');
    navigate('dashboard', 'overview');
  }, [state.users, navigate, notify]);

  const register = useCallback(
    (payload: { name: string; email: string; phone: string; password: string }) => {
      const normalized = payload.email.trim().toLowerCase();
      if (state.users.some((u) => u.email.toLowerCase() === normalized)) {
        return { ok: false, error: 'An account with this email already exists.' };
      }
      const initials = payload.name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((s) => s[0].toUpperCase())
        .join('') || 'SD';
      const newUser: UserAccount = {
        id: uid('user'),
        name: payload.name.trim(),
        email: normalized,
        phone: payload.phone.trim(),
        role: 'Home Owner',
        avatar: makeAvatarDataUrl(initials, '#176BFF', '#00D9FF'),
        address: 'Smart Residence · Demo Zone',
        joinedDate: new Date().toISOString().split('T')[0],
        bio: 'SMART DOOR resident managing simulated smart-home access.',
        passwordHash: simpleHash(payload.password),
      };
      setState((prev) => ({
        ...prev,
        users: [...prev.users, newUser],
        currentUserId: newUser.id,
      }));
      notify('Account created!', `Welcome to SMART DOOR, ${newUser.name}.`, 'success');
      navigate('dashboard', 'overview');
      return { ok: true };
    },
    [state.users, navigate, notify]
  );

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, currentUserId: null }));
    notify('Signed out', 'Your simulation session has been closed.', 'info');
    navigate('landing');
  }, [navigate, notify]);

  const resetPasswordSim = useCallback((email: string) => {
    const normalized = email.trim().toLowerCase();
    const exists = state.users.some((u) => u.email.toLowerCase() === normalized);
    if (!exists) {
      return {
        ok: false,
        message: 'No demo account matched that email. Try registering a new account or using the owner demo email.',
      };
    }
    return {
      ok: true,
      message: `Simulation reset link prepared for ${normalized}. No real email was sent in demo mode.`,
    };
  }, [state.users]);

  const updateProfile = useCallback(
    (patch: Partial<Pick<UserAccount, 'name' | 'email' | 'phone' | 'address' | 'bio' | 'avatar'>>) => {
      if (!state.currentUserId) return;
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === prev.currentUserId ? { ...u, ...patch } : u)),
      }));
      notify('Profile updated', 'Your homeowner details were saved locally.', 'success');
    },
    [state.currentUserId, notify]
  );

  // ---------- Properties ----------
  const setActiveProperty = useCallback(
    (propertyId: string) => {
      const prop = state.properties.find((p) => p.id === propertyId);
      if (!prop) return;
      setState((prev) => ({ ...prev, activePropertyId: propertyId }));
      notify(`Switched to ${prop.name}`, prop.address, 'info');
    },
    [state.properties, notify]
  );

  const addProperty = useCallback(
    (payload: Omit<PropertyHome, 'id'>) => {
      const propId = uid('prop');
      const newProp: PropertyHome = { ...payload, id: propId };
      const starterDoor: VirtualDoor = {
        id: uid('door'),
        propertyId: propId,
        name: 'Primary Entry Door',
        location: `${payload.name} · Main Entrance`,
        locked: true,
        open: false,
        autoLockEnabled: true,
        autoLockSeconds: 30,
        scheduledLockEnabled: true,
        scheduledLockTime: '22:00',
        scheduledUnlockTime: '07:00',
        batteryPercent: 100,
        signalStrength: 96,
        firmware: 'v4.9.0-pro',
        lastAction: 'Property initialized & locked',
        lastUpdated: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        properties: [...prev.properties, newProp],
        doors: [...prev.doors, starterDoor],
        activePropertyId: propId,
      }));
      notify('Property added', `${newProp.name} is now active with a smart door.`, 'success');
    },
    [notify]
  );

  const deleteProperty = useCallback(
    (propertyId: string) => {
      if (state.properties.length <= 1) {
        notify('Cannot remove property', 'At least one virtual property must remain active.', 'warning');
        return;
      }
      setState((prev) => {
        const remaining = prev.properties.filter((p) => p.id !== propertyId);
        return {
          ...prev,
          properties: remaining,
          activePropertyId: prev.activePropertyId === propertyId ? remaining[0].id : prev.activePropertyId,
          doors: prev.doors.filter((d) => d.propertyId !== propertyId),
        };
      });
      notify('Property removed', 'Virtual residence deleted from local storage.', 'info');
    },
    [state.properties.length, notify]
  );

  // ---------- Doors ----------
  const setDoorLock = useCallback(
    (doorId: string, locked: boolean, source: ActivityLog['method'] = 'App') => {
      const target = state.doors.find((d) => d.id === doorId);
      if (!target) return;
      if (timersRef.current[doorId]) {
        window.clearTimeout(timersRef.current[doorId]);
        delete timersRef.current[doorId];
      }
      const actor = source === 'Auto-Lock' ? 'Auto-Lock Engine' : currentUser?.name || 'SHALINI S A';
      const nowIso = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        doors: prev.doors.map((d) =>
          d.id === doorId
            ? {
                ...d,
                locked,
                open: locked ? false : d.open,
                lastAction: locked ? `Locked via ${source}` : `Unlocked via ${source}`,
                lastUpdated: nowIso,
              }
            : d
        ),
        logs: [
          {
            id: uid('log'),
            propertyId: target.propertyId,
            doorName: target.name,
            actor,
            role: source === 'Auto-Lock' ? 'System' : currentUser?.role || 'Home Owner',
            action: locked ? 'Door Locked' : 'Door Unlocked',
            method: source,
            status: 'Success' as const,
            timestamp: nowIso,
          },
          ...prev.logs,
        ].slice(0, 120),
      }));
      playFeedbackTone(locked ? 'lock' : 'unlock', state.theme.notifications.soundEffects);
      notify(
        `${target.name} ${locked ? 'LOCKED' : 'UNLOCKED'}`,
        locked ? 'Deadbolt engaged securely (simulated).' : 'Access ready — handle unlocked (simulated).',
        locked ? 'success' : 'info'
      );

      // Schedule auto-lock if unlocking and enabled
      if (!locked && (target.autoLockEnabled || state.vacation.enabled)) {
        const delaySec = state.vacation.enabled && state.vacation.autoLockImmediate ? 10 : target.autoLockSeconds;
        timersRef.current[doorId] = window.setTimeout(() => {
          setState((prev) => {
            const currentDoor = prev.doors.find((d) => d.id === doorId);
            if (!currentDoor || currentDoor.locked) return prev;
            const t = new Date().toISOString();
            return {
              ...prev,
              doors: prev.doors.map((d) =>
                d.id === doorId
                  ? { ...d, locked: true, open: false, lastAction: `Auto-locked (${delaySec}s timer)`, lastUpdated: t }
                  : d
              ),
              logs: [
                {
                  id: uid('log'),
                  propertyId: currentDoor.propertyId,
                  doorName: currentDoor.name,
                  actor: 'Auto-Lock Engine',
                  role: 'System',
                  action: `Auto-Locked after ${delaySec}s`,
                  method: 'Auto-Lock' as const,
                  status: 'Success' as const,
                  timestamp: t,
                },
                ...prev.logs,
              ].slice(0, 120),
            };
          });
          notify(`${target.name} Auto-Locked`, `Re-secured automatically after ${delaySec}s.`, 'success');
        }, Math.min(delaySec, 60) * 1000);
      }
    },
    [state.doors, state.theme.notifications.soundEffects, state.vacation, currentUser, notify]
  );

  const setDoorOpen = useCallback(
    (doorId: string, open: boolean, source: ActivityLog['method'] = 'App') => {
      const target = state.doors.find((d) => d.id === doorId);
      if (!target) return;
      const nowIso = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        doors: prev.doors.map((d) =>
          d.id === doorId
            ? {
                ...d,
                open,
                locked: open ? false : d.locked,
                lastAction: open ? `Opened via ${source}` : `Closed via ${source}`,
                lastUpdated: nowIso,
              }
            : d
        ),
        logs: [
          {
            id: uid('log'),
            propertyId: target.propertyId,
            doorName: target.name,
            actor: currentUser?.name || 'SHALINI S A',
            role: currentUser?.role || 'Home Owner',
            action: open ? 'Door Opened' : 'Door Closed',
            method: source,
            status: 'Success' as const,
            timestamp: nowIso,
          },
          ...prev.logs,
        ].slice(0, 120),
      }));
      playFeedbackTone('open', state.theme.notifications.soundEffects);
      notify(
        `${target.name} ${open ? 'OPENED' : 'CLOSED'}`,
        open ? 'Entryway is now open in the 3D simulator.' : 'Door leaf returned flush to frame.',
        open ? 'warning' : 'success'
      );
    },
    [state.doors, state.theme.notifications.soundEffects, currentUser, notify]
  );

  const updateDoorSettings = useCallback(
    (doorId: string, patch: Partial<VirtualDoor>) => {
      setState((prev) => ({
        ...prev,
        doors: prev.doors.map((d) => (d.id === doorId ? { ...d, ...patch, lastUpdated: new Date().toISOString() } : d)),
      }));
      notify('Door settings saved', 'Automation preferences updated locally.', 'success');
    },
    [notify]
  );

  const triggerEmergencyLockdown = useCallback(() => {
    const nowIso = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      properties: prev.properties.map((p) =>
        p.id === prev.activePropertyId ? { ...p, securityMode: 'Lockdown' } : p
      ),
      doors: prev.doors.map((d) =>
        d.propertyId === prev.activePropertyId
          ? { ...d, locked: true, open: false, lastAction: 'Emergency Lockdown Engaged', lastUpdated: nowIso }
          : d
      ),
      alerts: [
        {
          id: uid('al'),
          propertyId: prev.activePropertyId,
          title: 'EMERGENCY LOCKDOWN ACTIVATED',
          description: `All doors in ${activeProperty.name} were locked and closed. Simulated emergency contacts notified.`,
          category: 'Emergency',
          severity: 'Critical',
          timestamp: nowIso,
          read: false,
          resolved: false,
        },
        ...prev.alerts,
      ],
      logs: [
        {
          id: uid('log'),
          propertyId: prev.activePropertyId,
          doorName: 'All Property Doors',
          actor: currentUser?.name || 'SHALINI S A',
          role: currentUser?.role || 'Home Owner',
          action: 'Emergency Lockdown Triggered',
          method: 'Emergency',
          status: 'Warning',
          timestamp: nowIso,
        },
        ...prev.logs,
      ],
    }));
    playFeedbackTone('alert', state.theme.notifications.soundEffects);
    notify('EMERGENCY LOCKDOWN ACTIVE', 'All doors locked & closed. Contacts alerted (simulation).', 'error');
  }, [activeProperty.name, currentUser, state.theme.notifications.soundEffects, notify]);

  const releaseEmergencyLockdown = useCallback(() => {
    const nowIso = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      properties: prev.properties.map((p) =>
        p.id === prev.activePropertyId ? { ...p, securityMode: prev.vacation.enabled ? 'Vacation' : 'Armed' } : p
      ),
      logs: [
        {
          id: uid('log'),
          propertyId: prev.activePropertyId,
          doorName: 'All Property Doors',
          actor: currentUser?.name || 'SHALINI S A',
          role: currentUser?.role || 'Home Owner',
          action: 'Emergency Lockdown Released',
          method: 'Emergency',
          status: 'Success',
          timestamp: nowIso,
        },
        ...prev.logs,
      ],
    }));
    notify('Lockdown released', 'Property returned to normal armed security mode.', 'success');
  }, [currentUser, notify]);

  const addVirtualDoor = useCallback(
    (payload: { name: string; location: string }) => {
      const door: VirtualDoor = {
        id: uid('door'),
        propertyId: state.activePropertyId,
        name: payload.name,
        location: payload.location,
        locked: true,
        open: false,
        autoLockEnabled: true,
        autoLockSeconds: 30,
        scheduledLockEnabled: false,
        scheduledLockTime: '22:00',
        scheduledUnlockTime: '07:00',
        batteryPercent: 100,
        signalStrength: 95,
        firmware: 'v4.9.0-pro',
        lastAction: 'Virtual door paired',
        lastUpdated: new Date().toISOString(),
      };
      setState((prev) => ({ ...prev, doors: [...prev.doors, door] }));
      notify('Virtual door added', `${door.name} is ready for control.`, 'success');
    },
    [state.activePropertyId, notify]
  );

  // ---------- Visitors ----------
  const addVisitor = useCallback(
    (payload: Omit<Visitor, 'id' | 'createdAt' | 'propertyId'>) => {
      const newVisitor: Visitor = {
        ...payload,
        id: uid('vis'),
        propertyId: state.activePropertyId,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({ ...prev, visitors: [newVisitor, ...prev.visitors] }));
      notify('Visitor added', `${newVisitor.name} registered for ${newVisitor.expectedDate}.`, 'success');
    },
    [state.activePropertyId, notify]
  );

  const updateVisitor = useCallback(
    (id: string, patch: Partial<Visitor>) => {
      setState((prev) => ({
        ...prev,
        visitors: prev.visitors.map((v) => (v.id === id ? { ...v, ...patch } : v)),
      }));
      notify('Visitor updated', patch.status ? `Status changed to ${patch.status}.` : 'Record saved.', 'info');
    },
    [notify]
  );

  const deleteVisitor = useCallback(
    (id: string) => {
      setState((prev) => ({ ...prev, visitors: prev.visitors.filter((v) => v.id !== id) }));
      notify('Visitor deleted', 'Entry removed from visitor management.', 'info');
    },
    [notify]
  );

  // ---------- Guest Passes ----------
  const createGuestPass = useCallback(
    (payload: {
      doorId: string;
      guestName: string;
      guestPhone: string;
      type: 'One-Time' | 'Temporary';
      expiresAt: string;
      notes: string;
    }) => {
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      const guestId = `SD-${Math.floor(1000 + Math.random() * 9000)}-${Math.random().toString(36).slice(2, 4).toUpperCase()}`;
      const newPass: GuestPass = {
        id: uid('gp'),
        guestId,
        propertyId: state.activePropertyId,
        doorId: payload.doorId,
        guestName: payload.guestName,
        guestPhone: payload.guestPhone,
        accessCode: code,
        type: payload.type,
        expiresAt: payload.expiresAt,
        status: 'Active',
        createdAt: new Date().toISOString(),
        notes: payload.notes,
      };
      setState((prev) => ({ ...prev, guestPasses: [newPass, ...prev.guestPasses] }));
      notify('Digital Guest Pass generated', `Code ${code} ready with QR verification.`, 'success');
      return newPass;
    },
    [state.activePropertyId, notify]
  );

  const revokeGuestPass = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        guestPasses: prev.guestPasses.map((g) => (g.id === id ? { ...g, status: 'Revoked' } : g)),
      }));
      notify('Guest Pass revoked', 'The temporary code and QR pass are now inactive.', 'warning');
    },
    [notify]
  );

  const deleteGuestPass = useCallback(
    (id: string) => {
      setState((prev) => ({ ...prev, guestPasses: prev.guestPasses.filter((g) => g.id !== id) }));
      notify('Guest Pass deleted', 'Removed from history.', 'info');
    },
    [notify]
  );

  const verifyGuestPassCode = useCallback(
    (code: string) => {
      const trimmed = code.trim().toUpperCase();
      const found = state.guestPasses.find(
        (g) => g.accessCode === trimmed || g.guestId.toUpperCase() === trimmed
      );
      if (!found) {
        setState((prev) => ({
          ...prev,
          logs: [
            {
              id: uid('log'),
              propertyId: prev.activePropertyId,
              doorName: 'Pass Verifier',
              actor: 'Unverified Guest',
              role: 'Guest',
              action: `Invalid Pass Code (${trimmed || 'empty'})`,
              method: 'QR Pass',
              status: 'Failed',
              timestamp: new Date().toISOString(),
            },
            ...prev.logs,
          ],
        }));
        return { ok: false, message: 'No matching guest pass found for that code or ID.' };
      }
      if (state.vacation.enabled && state.vacation.restrictGuestPasses) {
        return { ok: false, message: 'Vacation Mode is active — guest pass verification is temporarily restricted.', pass: found };
      }
      if (found.status === 'Revoked') {
        return { ok: false, message: `Pass ${found.guestId} has been revoked by the homeowner.`, pass: found };
      }
      if (found.status === 'Expired' || new Date(found.expiresAt).getTime() < Date.now()) {
        setState((prev) => ({
          ...prev,
          guestPasses: prev.guestPasses.map((g) => (g.id === found.id ? { ...g, status: 'Expired' } : g)),
        }));
        return { ok: false, message: `Pass ${found.guestId} has expired.`, pass: found };
      }
      if (found.status === 'Used') {
        return { ok: false, message: `One-Time Pass ${found.guestId} has already been used.`, pass: found };
      }
      const door = state.doors.find((d) => d.id === found.doorId);
      setState((prev) => ({
        ...prev,
        guestPasses: prev.guestPasses.map((g) =>
          g.id === found.id && g.type === 'One-Time' ? { ...g, status: 'Used' } : g
        ),
        logs: [
          {
            id: uid('log'),
            propertyId: found.propertyId,
            doorName: door?.name || 'Smart Door',
            actor: found.guestName,
            role: 'Guest',
            action: `Guest Pass Verified (${found.guestId})`,
            method: 'QR Pass',
            status: 'Success',
            timestamp: new Date().toISOString(),
          },
          ...prev.logs,
        ],
      }));
      playFeedbackTone('unlock', state.theme.notifications.soundEffects);
      return {
        ok: true,
        message: `Access granted for ${found.guestName} on ${door?.name || 'Smart Door'}.`,
        pass: found,
      };
    },
    [state.guestPasses, state.vacation, state.doors, state.theme.notifications.soundEffects]
  );

  // ---------- Alerts ----------
  const markAlertRead = useCallback((id: string) => {
    setState((prev) => ({ ...prev, alerts: prev.alerts.map((a) => (a.id === id ? { ...a, read: true } : a)) }));
  }, []);

  const markAllAlertsRead = useCallback(() => {
    setState((prev) => ({ ...prev, alerts: prev.alerts.map((a) => ({ ...a, read: true })) }));
    notify('All alerts marked read', 'Your notification center is caught up.', 'success');
  }, [notify]);

  const resolveAlert = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        alerts: prev.alerts.map((a) => (a.id === id ? { ...a, resolved: true, read: true } : a)),
      }));
      notify('Incident resolved', 'Security score recalculated.', 'success');
    },
    [notify]
  );

  const deleteAlert = useCallback(
    (id: string) => {
      setState((prev) => ({ ...prev, alerts: prev.alerts.filter((a) => a.id !== id) }));
      notify('Alert deleted', 'Removed from alert center.', 'info');
    },
    [notify]
  );

  const simulateSecurityAlert = useCallback(
    (category: SecurityAlert['category']) => {
      const templates: Record<SecurityAlert['category'], { title: string; desc: string; sev: SecurityAlert['severity'] }> = {
        Unauthorized: {
          title: 'Simulated Unauthorized Entry Attempt',
          desc: 'Unrecognized RFID/PIN signature blocked at Main Entrance deadbolt sensor.',
          sev: 'Critical',
        },
        'Failed Login': {
          title: 'Simulated Failed Portal Login',
          desc: 'Repeated wrong password attempt from simulated remote IP 203.0.113.42.',
          sev: 'High',
        },
        Suspicious: {
          title: 'Simulated Suspicious Motion Alert',
          desc: 'Lingering motion detected outside Glass Patio Door after quiet hours.',
          sev: 'High',
        },
        'Door Open': {
          title: 'Simulated Door Left Open Warning',
          desc: 'Garage Smart Portal detected open for over 3 minutes.',
          sev: 'Medium',
        },
        Emergency: {
          title: 'Simulated Emergency Trigger',
          desc: 'Test panic alert dispatched to homeowner emergency roster.',
          sev: 'Critical',
        },
        System: {
          title: 'System Integrity Check Complete',
          desc: 'All virtual smart locks passed AES-256 simulation diagnostics.',
          sev: 'Low',
        },
      };
      const t = templates[category];
      setState((prev) => ({
        ...prev,
        alerts: [
          {
            id: uid('al'),
            propertyId: prev.activePropertyId,
            title: t.title,
            description: t.desc,
            category,
            severity: t.sev,
            timestamp: new Date().toISOString(),
            read: false,
            resolved: category === 'System',
          },
          ...prev.alerts,
        ],
      }));
      playFeedbackTone('alert', state.theme.notifications.soundEffects);
      notify(t.title, t.desc, t.sev === 'Critical' ? 'error' : t.sev === 'Low' ? 'info' : 'warning');
    },
    [state.theme.notifications.soundEffects, notify]
  );

  // ---------- Family ----------
  const addFamilyMember = useCallback(
    (payload: Omit<FamilyMember, 'id' | 'propertyId' | 'lastAccess' | 'accessCount'>) => {
      const m: FamilyMember = {
        ...payload,
        id: uid('fam'),
        propertyId: state.activePropertyId,
        lastAccess: new Date().toISOString(),
        accessCount: 0,
      };
      setState((prev) => ({ ...prev, family: [...prev.family, m] }));
      notify('Family member added', `${m.name} assigned role ${m.role}.`, 'success');
    },
    [state.activePropertyId, notify]
  );

  const updateFamilyMember = useCallback(
    (id: string, patch: Partial<FamilyMember>) => {
      setState((prev) => ({
        ...prev,
        family: prev.family.map((f) => (f.id === id ? { ...f, ...patch } : f)),
      }));
      notify('Member updated', 'Permissions and access schedule saved.', 'success');
    },
    [notify]
  );

  const removeFamilyMember = useCallback(
    (id: string) => {
      setState((prev) => ({ ...prev, family: prev.family.filter((f) => f.id !== id) }));
      notify('Member removed', 'Access revoked immediately.', 'info');
    },
    [notify]
  );

  // ---------- Calendar ----------
  const addCalendarEvent = useCallback(
    (payload: Omit<CalendarEvent, 'id' | 'propertyId'>) => {
      const ev: CalendarEvent = { ...payload, id: uid('ev'), propertyId: state.activePropertyId };
      setState((prev) => ({ ...prev, events: [ev, ...prev.events] }));
      notify('Event scheduled', `${ev.title} added for ${ev.date}.`, 'success');
    },
    [state.activePropertyId, notify]
  );

  const deleteCalendarEvent = useCallback(
    (id: string) => {
      setState((prev) => ({ ...prev, events: prev.events.filter((e) => e.id !== id) }));
      notify('Event removed', 'Calendar updated.', 'info');
    },
    [notify]
  );

  // ---------- Maintenance ----------
  const addMaintenance = useCallback(
    (payload: Omit<MaintenanceRecord, 'id' | 'propertyId'>) => {
      const rec: MaintenanceRecord = { ...payload, id: uid('mnt'), propertyId: state.activePropertyId };
      setState((prev) => ({ ...prev, maintenance: [rec, ...prev.maintenance] }));
      notify('Maintenance recorded', `${rec.title} logged.`, 'success');
    },
    [state.activePropertyId, notify]
  );

  const updateMaintenanceStatus = useCallback(
    (id: string, status: MaintenanceRecord['status']) => {
      setState((prev) => ({
        ...prev,
        maintenance: prev.maintenance.map((m) => (m.id === id ? { ...m, status } : m)),
      }));
      notify('Maintenance status updated', `Marked as ${status}.`, 'info');
    },
    [notify]
  );

  const deleteMaintenance = useCallback(
    (id: string) => {
      setState((prev) => ({ ...prev, maintenance: prev.maintenance.filter((m) => m.id !== id) }));
      notify('Record deleted', 'Maintenance log updated.', 'info');
    },
    [notify]
  );

  // ---------- Emergency Contacts ----------
  const addEmergencyContact = useCallback(
    (payload: Omit<EmergencyContact, 'id'>) => {
      setState((prev) => ({ ...prev, emergencyContacts: [...prev.emergencyContacts, { ...payload, id: uid('ec') }] }));
      notify('Emergency contact added', `${payload.name} saved.`, 'success');
    },
    [notify]
  );

  const deleteEmergencyContact = useCallback(
    (id: string) => {
      setState((prev) => ({ ...prev, emergencyContacts: prev.emergencyContacts.filter((c) => c.id !== id) }));
      notify('Emergency contact removed', undefined, 'info');
    },
    [notify]
  );

  // ---------- Contact form ----------
  const submitContactForm = useCallback(
    (payload: Omit<ContactSubmission, 'id' | 'submittedAt'>) => {
      const entry: ContactSubmission = { ...payload, id: uid('msg'), submittedAt: new Date().toISOString() };
      setState((prev) => ({ ...prev, contactSubmissions: [entry, ...prev.contactSubmissions] }));
      notify('Message received!', 'Thank you for contacting SMART DOOR (saved locally).', 'success');
    },
    [notify]
  );

  // ---------- Vacation / Theme / Tips ----------
  const updateVacation = useCallback(
    (patch: Partial<VacationConfig>) => {
      setState((prev) => {
        const nextVac = { ...prev.vacation, ...patch };
        return {
          ...prev,
          vacation: nextVac,
          properties: prev.properties.map((p) =>
            p.id === prev.activePropertyId && p.securityMode !== 'Lockdown'
              ? { ...p, securityMode: nextVac.enabled ? 'Vacation' : 'Armed' }
              : p
          ),
        };
      });
      if (patch.enabled === true) {
        notify('Vacation Mode enabled', 'Enhanced protection active and guest passes restricted.', 'warning');
      } else if (patch.enabled === false) {
        notify('Vacation Mode disabled', 'Returned to normal armed status.', 'success');
      } else {
        notify('Vacation settings updated', undefined, 'info');
      }
    },
    [notify]
  );

  const updateTheme = useCallback((patch: Partial<ThemeSettings>) => {
    setState((prev) => ({ ...prev, theme: { ...prev.theme, ...patch } }));
  }, []);

  const updateNotifications = useCallback((patch: Partial<ThemeSettings['notifications']>) => {
    setState((prev) => ({
      ...prev,
      theme: { ...prev.theme, notifications: { ...prev.theme.notifications, ...patch } },
    }));
  }, []);

  const toggleSecurityTip = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      securityTips: prev.securityTips.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState({ ...INITIAL_STATE, currentUserId: state.currentUserId });
    notify('Demo data restored', 'All records reset to fresh showcase values.', 'info');
  }, [state.currentUserId, notify]);

  const value: AppContextValue = {
    state,
    currentUser,
    activeProperty,
    activeDoors,
    activeVisitors,
    activePasses,
    activeAlerts,
    activeFamily,
    activeLogs,
    activeEvents,
    activeMaintenance,
    securityScore,
    page,
    section,
    navigate,
    setSection,
    toasts,
    notify,
    dismissToast,
    login,
    loginDemoOwner,
    register,
    logout,
    resetPasswordSim,
    updateProfile,
    setActiveProperty,
    addProperty,
    deleteProperty,
    setDoorLock,
    setDoorOpen,
    updateDoorSettings,
    triggerEmergencyLockdown,
    releaseEmergencyLockdown,
    addVirtualDoor,
    addVisitor,
    updateVisitor,
    deleteVisitor,
    createGuestPass,
    revokeGuestPass,
    verifyGuestPassCode,
    deleteGuestPass,
    markAlertRead,
    markAllAlertsRead,
    resolveAlert,
    deleteAlert,
    simulateSecurityAlert,
    addFamilyMember,
    updateFamilyMember,
    removeFamilyMember,
    addCalendarEvent,
    deleteCalendarEvent,
    addMaintenance,
    updateMaintenanceStatus,
    deleteMaintenance,
    addEmergencyContact,
    deleteEmergencyContact,
    submitContactForm,
    updateVacation,
    updateTheme,
    updateNotifications,
    toggleSecurityTip,
    resetDemoData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
