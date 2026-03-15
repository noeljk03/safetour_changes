// ============================================================
// SafeTour — Mock Auth Service
// ============================================================
// Simulates authentication without any external provider.
// The mock user is always "signed in" so all screens render.
// Toggle MOCK_SIGNED_IN to test signed-out flows.
// ============================================================

import type { IAuthService } from './IAuthService';
import type { AppUser, SignInResult, SignUpResult, SSOResult } from './types';

/**
 * Set to `true` to simulate a signed-in user.
 * Set to `false` to test the landing/sign-in flow.
 */
const MOCK_SIGNED_IN = true;

const MOCK_USER: AppUser = {
  id: 'mock-user-001',
  email: 'user@safetour.app',
  firstName: 'SafeTour',
  lastName: 'User',
  imageUrl: null,
  emailAddresses: [{ emailAddress: 'user@safetour.app' }],
};

export class MockAuthService implements IAuthService {
  // ---- State ----

  isLoaded: boolean = true;
  isSignedIn: boolean = MOCK_SIGNED_IN;
  user: AppUser | null = MOCK_SIGNED_IN ? MOCK_USER : null;

  // ---- Actions ----

  async signIn(email: string, password: string): Promise<SignInResult> {
    console.log('[MockAuth] signIn:', email);
    // Simulate successful sign-in
    this.isSignedIn = true;
    this.user = { ...MOCK_USER, email };
    return { success: true };
  }

  async signUp(data: {
    email: string;
    password: string;
    firstName?: string;
    lastName?: string;
  }): Promise<SignUpResult> {
    console.log('[MockAuth] signUp:', data.email);
    this.isSignedIn = true;
    this.user = {
      ...MOCK_USER,
      email: data.email,
      firstName: data.firstName || MOCK_USER.firstName,
      lastName: data.lastName || MOCK_USER.lastName,
    };
    return { success: true, userId: MOCK_USER.id };
  }

  async signOut(): Promise<void> {
    console.log('[MockAuth] signOut');
    this.isSignedIn = false;
    this.user = null;
  }

  async ssoFlow(strategy: string): Promise<SSOResult> {
    console.log('[MockAuth] ssoFlow:', strategy);
    this.isSignedIn = true;
    this.user = MOCK_USER;
    return { success: true, userId: MOCK_USER.id, isNewUser: false };
  }

  async verifyCode(code: string): Promise<SignInResult> {
    console.log('[MockAuth] verifyCode:', code);
    return { success: true };
  }
}
