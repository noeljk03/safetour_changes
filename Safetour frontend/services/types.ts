// ============================================================
// SafeTour — Shared Types
// ============================================================
// These types define the data contracts between the frontend UI
// and any backend implementation. They are backend-agnostic.
// ============================================================

// ---- User & Contacts ----

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  emergencyContacts: EmergencyContact[];
  createdAt: string;
  updatedAt: string;
}

export interface EmergencyContact {
  id: number;
  name: string;
  phone: string;
  relation: string;
}

/**
 * Represents the currently authenticated user within the app.
 * This is the frontend's view of the user — not tied to any
 * specific auth provider (Clerk, Firebase, etc.).
 */
export interface AppUser {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  imageUrl: string | null;
  emailAddresses?: Array<{ emailAddress: string }>;
  publicMetadata?: Record<string, any>;
}

// ---- SOS / Emergency ----

export interface SOSRequest {
  contacts: EmergencyContact[];
  message?: string;
  userName: string;
  location: string;
  latitude?: number;
  longitude?: number;
  action: 'call' | 'sms' | 'both';
}

export interface SOSResponse {
  success: boolean;
  message: string;
  results?: any[];
}

export interface ActionResult {
  success: boolean;
  message: string;
}

// ---- Dashboard ----

export interface DashboardData {
  city: string;
  safety_score: number;
  crowd_level: string;
  nearby_alerts: number;
  danger_zones_count: number;
  urgent_alerts: number;
  warning_alerts: number;
  last_updated: string;
}

// ---- Alerts ----

export interface Alert {
  id: number;
  type: 'urgent' | 'warning' | 'info';
  title: string;
  location: string;
  time: string;
  message: string;
  severity: string;
  risk_type: string;
  dismissed: boolean;
  latitude?: number;
  longitude?: number;
}

export interface AlertsData {
  city: string;
  alerts: Alert[];
  alert_counts: { urgent: number; warning: number; info: number };
  total_alerts: number;
}

// ---- Danger Zones (Geofencing) ----

export interface DangerZone {
  location: string;
  risk_type: string;
  severity: 'High' | 'Medium' | 'Low';
  description: string;
  latitude: number;
  longitude: number;
  radius: number;
  distance_km: number;
  related_headlines: string[];
}

export interface DangerZonesData {
  city: string;
  user_lat: number;
  user_lon: number;
  danger_zones: DangerZone[];
  total_zones: number;
}

// ---- Auth ----

export interface SignInResult {
  success: boolean;
  error?: string;
  /** Whether the user needs additional verification (e.g. email code) */
  needsVerification?: boolean;
}

export interface SignUpResult {
  success: boolean;
  error?: string;
  needsVerification?: boolean;
  userId?: string;
}

export interface SSOResult {
  success: boolean;
  error?: string;
  userId?: string;
  /** If true, the user just signed up (vs. returning sign-in) */
  isNewUser?: boolean;
}

// ---- User Repository ----

export interface SyncResult {
  success: boolean;
  error?: any;
  action?: 'inserted' | 'updated';
  data?: any;
}

export interface UploadResult {
  success: boolean;
  publicUrl?: string;
  error?: string;
}
