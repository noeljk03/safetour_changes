// ============================================================
// SafeTour — Mock API Service
// ============================================================
// Returns realistic dummy data for every API method.
// Swap this out for a real implementation when the new backend
// is ready. No network calls are made.
// ============================================================

import type { IApiService } from './IApiService';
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

/** Simulates a short network delay (ms) */
const SIMULATED_DELAY = 300;
const delay = (ms = SIMULATED_DELAY) => new Promise(r => setTimeout(r, ms));

export class MockApiService implements IApiService {
  // ---- User Management ----

  async getUser(userId: string): Promise<User | null> {
    await delay();
    console.log('[MockAPI] getUser:', userId);
    return {
      id: userId,
      name: 'SafeTour User',
      email: 'user@safetour.app',
      phone: '+91 98765 43210',
      emergencyContacts: [
        { id: 1, name: 'Mom', phone: '+91 98765 43211', relation: 'Mother' },
        { id: 2, name: 'Dad', phone: '+91 98765 43212', relation: 'Father' },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  async saveUser(user: Partial<User>): Promise<boolean> {
    await delay();
    console.log('[MockAPI] saveUser:', user);
    return true;
  }

  async updateUser(userId: string, updates: Partial<User>): Promise<boolean> {
    await delay();
    console.log('[MockAPI] updateUser:', userId, updates);
    return true;
  }

  // ---- Emergency Services ----

  async sendSOS(request: SOSRequest): Promise<SOSResponse> {
    await delay(500);
    console.log('[MockAPI] sendSOS:', request);
    return {
      success: true,
      message: `[Mock] Emergency alert sent to ${request.contacts.length} contact(s)`,
      results: request.contacts.map(c => ({
        contact: c.name,
        phone: c.phone,
        call: { success: true, sid: 'mock-call-sid' },
        sms: { success: true, sid: 'mock-sms-sid' },
      })),
    };
  }

  async callContact(
    contact: EmergencyContact,
    userName: string,
    location: string,
  ): Promise<ActionResult> {
    await delay(500);
    console.log('[MockAPI] callContact:', contact.name);
    return {
      success: true,
      message: `[Mock] Calling ${contact.name} at ${contact.phone}`,
    };
  }

  async sendSMS(
    contact: EmergencyContact,
    userName: string,
    location: string,
    message?: string,
  ): Promise<ActionResult> {
    await delay(500);
    console.log('[MockAPI] sendSMS:', contact.name);
    return {
      success: true,
      message: `[Mock] SMS sent to ${contact.name} at ${contact.phone}`,
    };
  }

  async testSMS(phone: string): Promise<ActionResult & { details?: any }> {
    await delay(500);
    console.log('[MockAPI] testSMS:', phone);
    return {
      success: true,
      message: `[Mock] Test SMS sent to ${phone}`,
      details: { formattedPhone: phone },
    };
  }

  // ---- Health & Monitoring ----

  async healthCheck(): Promise<boolean> {
    await delay(100);
    console.log('[MockAPI] healthCheck: OK');
    return true;
  }

  // ---- Dashboard & Location Data ----

  async fetchDashboard(latitude: number, longitude: number): Promise<DashboardData> {
    await delay();
    console.log('[MockAPI] fetchDashboard:', latitude, longitude);
    return {
      city: 'Mumbai',
      safety_score: 85,
      crowd_level: 'Moderate Crowd',
      nearby_alerts: 2,
      danger_zones_count: 1,
      urgent_alerts: 0,
      warning_alerts: 2,
      last_updated: new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }),
    };
  }

  async fetchAlerts(latitude: number, longitude: number): Promise<AlertsData> {
    await delay();
    console.log('[MockAPI] fetchAlerts:', latitude, longitude);
    return {
      city: 'Mumbai',
      alerts: [
        {
          id: 1,
          type: 'warning',
          title: 'Traffic Congestion - Medium Risk',
          location: 'Andheri West',
          time: '10 min ago',
          message: 'Heavy traffic reported near Western Express Highway. Consider alternate routes.',
          severity: 'Medium',
          risk_type: 'Traffic',
          dismissed: false,
        },
        {
          id: 2,
          type: 'info',
          title: 'Weather Advisory - Low Risk',
          location: 'Mumbai Suburban',
          time: '30 min ago',
          message: 'Light rain expected in the next 2 hours. Carry an umbrella.',
          severity: 'Low',
          risk_type: 'Weather',
          dismissed: false,
        },
        {
          id: 3,
          type: 'urgent',
          title: 'Flood Warning - High Risk',
          location: 'Dadar',
          time: '5 min ago',
          message: 'Waterlogging reported near Hindmata Junction. Avoid this area.',
          severity: 'High',
          risk_type: 'Flood',
          dismissed: false,
        },
      ],
      alert_counts: { urgent: 1, warning: 1, info: 1 },
      total_alerts: 3,
    };
  }

  async fetchDangerZones(latitude: number, longitude: number): Promise<DangerZonesData> {
    await delay();
    console.log('[MockAPI] fetchDangerZones:', latitude, longitude);
    return {
      city: 'Mumbai',
      user_lat: latitude,
      user_lon: longitude,
      danger_zones: [
        {
          location: 'Hindmata Junction, Dadar',
          risk_type: 'Flood',
          severity: 'High',
          description: 'Waterlogging reported due to heavy rain',
          latitude: latitude + 0.01,
          longitude: longitude + 0.008,
          radius: 500,
          distance_km: 1.2,
          related_headlines: ['Heavy rainfall causes waterlogging in Dadar area'],
        },
        {
          location: 'Andheri Subway',
          risk_type: 'Traffic',
          severity: 'Medium',
          description: 'Subway closed due to waterlogging',
          latitude: latitude - 0.015,
          longitude: longitude + 0.012,
          radius: 300,
          distance_km: 2.1,
          related_headlines: ['Andheri subway shut as water level rises'],
        },
      ],
      total_zones: 2,
    };
  }
}
