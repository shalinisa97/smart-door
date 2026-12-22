export type PageRoute =
  | 'landing'
  | 'about'
  | 'contact'
  | 'login'
  | 'register'
  | 'forgot-password'
  | 'dashboard';

export type DashboardSection =
  | 'overview'
  | 'doors'
  | 'visitors'
  | 'passes'
  | 'history'
  | 'alerts'
  | 'family'
  | 'reports'
  | 'calendar'
  | 'assistant'
  | 'vacation'
  | 'emergency'
  | 'settings'
  | 'profile';

export type AccentPreset = 'cyan' | 'emerald' | 'violet' | 'amber' | 'rose';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'Home Owner' | 'Administrator' | 'Family Member' | 'Guest';
  avatar: string;
  address: string;
  joinedDate: string;
  bio: string;
  passwordHash: string; // simple client-side demo hash, never displayed
}

export interface PropertyHome {
  id: string;
  name: string;
  address: string;
  type: 'Primary Residence' | 'Vacation Home' | 'Office Suite' | 'Smart Apartment';
  securityMode: 'Armed' | 'Home' | 'Vacation' | 'Lockdown';
  timezone: string;
}

export interface VirtualDoor {
  id: string;
  propertyId: string;
  name: string;
  location: string;
  locked: boolean;
  open: boolean;
  autoLockEnabled: boolean;
  autoLockSeconds: number;
  scheduledLockEnabled: boolean;
  scheduledLockTime: string;
  scheduledUnlockTime: string;
  batteryPercent: number;
  signalStrength: number;
  firmware: string;
  lastAction: string;
  lastUpdated: string;
}

export type VisitorStatus = 'Pending' | 'Approved' | 'Rejected' | 'Checked In' | 'Checked Out' | 'Blocked';

export interface Visitor {
  id: string;
  propertyId: string;
  name: string;
  phone: string;
  email: string;
  purpose: string;
  expectedDate: string;
  expectedTime: string;
  status: VisitorStatus;
  photo: string;
  notes: string;
  checkInTime?: string;
  checkOutTime?: string;
  createdAt: string;
}

export interface GuestPass {
  id: string;
  guestId: string;
  propertyId: string;
  doorId: string;
  guestName: string;
  guestPhone: string;
  accessCode: string;
  type: 'One-Time' | 'Temporary';
  expiresAt: string;
  status: 'Active' | 'Used' | 'Expired' | 'Revoked';
  createdAt: string;
  notes: string;
}

export type AlertSeverity = 'Critical' | 'High' | 'Medium' | 'Low';

export interface SecurityAlert {
  id: string;
  propertyId: string;
  title: string;
  description: string;
  category: 'Unauthorized' | 'Failed Login' | 'Suspicious' | 'Door Open' | 'Emergency' | 'System';
  severity: AlertSeverity;
  timestamp: string;
  read: boolean;
  resolved: boolean;
}

export interface FamilyMember {
  id: string;
  propertyId: string;
  name: string;
  email: string;
  phone: string;
  role: 'Home Owner' | 'Administrator' | 'Family Member' | 'Guest';
  avatar: string;
  accessStatus: 'Active' | 'Temporary' | 'Revoked';
  schedule: string;
  permissions: {
    lockUnlock: boolean;
    manageVisitors: boolean;
    createPasses: boolean;
    viewAlerts: boolean;
    manageSettings: boolean;
  };
  lastAccess: string;
  accessCount: number;
}

export interface ActivityLog {
  id: string;
  propertyId: string;
  doorName: string;
  actor: string;
  role: string;
  action: string;
  method: 'App' | 'PIN' | 'QR Pass' | 'Biometric' | 'Auto-Lock' | 'Schedule' | 'Emergency' | 'System';
  status: 'Success' | 'Failed' | 'Warning';
  timestamp: string;
}

export interface CalendarEvent {
  id: string;
  propertyId: string;
  title: string;
  person: string;
  date: string;
  time: string;
  type: 'Visitor' | 'Delivery' | 'Maintenance' | 'Schedule' | 'Guest Pass';
  notes: string;
}

export interface MaintenanceRecord {
  id: string;
  propertyId: string;
  title: string;
  doorName: string;
  category: 'Battery' | 'Lock Bolt' | 'Firmware' | 'Biometric Sensor' | 'Camera Lens' | 'Inspection';
  date: string;
  nextReminder: string;
  status: 'Completed' | 'Scheduled' | 'Overdue';
  notes: string;
}

export interface EmergencyContact {
  id: string;
  name: string;
  relation: string;
  phone: string;
  email: string;
  priority: number;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  submittedAt: string;
}

export interface VacationConfig {
  enabled: boolean;
  startDate: string;
  endDate: string;
  restrictGuestPasses: boolean;
  autoLockImmediate: boolean;
  motionSensitivity: 'Standard' | 'High' | 'Maximum';
  simulatedAwayLights: boolean;
  notifyOnAnyAccess: boolean;
}

export interface ThemeSettings {
  mode: 'dark' | 'light';
  accent: AccentPreset;
  notifications: {
    push: boolean;
    email: boolean;
    sms: boolean;
    doorOpenAlert: boolean;
    failedAttemptAlert: boolean;
    soundEffects: boolean;
  };
}

export interface SecurityTipState {
  id: string;
  title: string;
  description: string;
  category: string;
  completed: boolean;
}

export interface ToastMessage {
  id: string;
  title: string;
  message?: string;
  type: 'success' | 'error' | 'warning' | 'info';
}

export interface AppDataState {
  users: UserAccount[];
  currentUserId: string | null;
  rememberMe: boolean;
  properties: PropertyHome[];
  activePropertyId: string;
  doors: VirtualDoor[];
  visitors: Visitor[];
  guestPasses: GuestPass[];
  alerts: SecurityAlert[];
  family: FamilyMember[];
  logs: ActivityLog[];
  events: CalendarEvent[];
  maintenance: MaintenanceRecord[];
  emergencyContacts: EmergencyContact[];
  contactSubmissions: ContactSubmission[];
  vacation: VacationConfig;
  theme: ThemeSettings;
  securityTips: SecurityTipState[];
}
