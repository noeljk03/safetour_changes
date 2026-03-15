// ============================================================
// SafeTour — API Service Interface
// ============================================================
// This interface defines ALL capabilities the frontend needs
// from the backend API. Any backend implementation (REST, GraphQL,
// Firebase, etc.) must satisfy this contract.
//
// Current consumers:
//   - app/(tabs)/home.tsx
//   - app/(tabs)/profile.tsx
//   - app/(tabs)/saved.tsx
//   - app/(tabs)/geofencing.tsx
// ============================================================

import type {
  User,
  EmergencyContact,
  SOSRequest,
  SOSResponse,
  ActionResult,
  DashboardData,
  AlertsData,
  DangerZonesData,
} from './types';

export interface IApiService {
  // ---- User Management ----

  /** Fetch a user's profile by their ID. Returns null if not found. */
  getUser(userId: string): Promise<User | null>;

  /** Create or save a user profile. */
  saveUser(user: Partial<User>): Promise<boolean>;

  /** Update specific fields of a user's profile. */
  updateUser(userId: string, updates: Partial<User>): Promise<boolean>;

  // ---- Emergency Services ----

  /** Trigger an SOS alert to multiple emergency contacts. */
  sendSOS(request: SOSRequest): Promise<SOSResponse>;

  /** Call a specific emergency contact. */
  callContact(
    contact: EmergencyContact,
    userName: string,
    location: string,
  ): Promise<ActionResult>;

  /** Send an SMS to a specific emergency contact. */
  sendSMS(
    contact: EmergencyContact,
    userName: string,
    location: string,
    message?: string,
  ): Promise<ActionResult>;

  /** Send a test SMS to verify SMS functionality. */
  testSMS(phone: string): Promise<ActionResult & { details?: any }>;

  // ---- Health & Monitoring ----

  /** Check if the backend is reachable and healthy. */
  healthCheck(): Promise<boolean>;

  // ---- Dashboard & Location Data ----

  /** Fetch the home dashboard (safety score, crowd level, etc.). */
  fetchDashboard(latitude: number, longitude: number): Promise<DashboardData>;

  /** Fetch safety alerts for a given location. */
  fetchAlerts(latitude: number, longitude: number): Promise<AlertsData>;

  /** Fetch danger zones near the user's location (for geofencing map). */
  fetchDangerZones(latitude: number, longitude: number): Promise<DangerZonesData>;
}
