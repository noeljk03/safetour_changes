// ============================================================
// SafeTour — Auth Service Interface
// ============================================================
// This interface abstracts authentication away from any specific
// provider (Clerk, Firebase Auth, Auth0, custom JWT, etc.).
//
// Current consumers:
//   - app/_layout.tsx        (provider wrapper)
//   - app/index.tsx           (isSignedIn check)
//   - app/(auth)/sign-in.tsx  (sign-in flow)
//   - app/(auth)/sign-up.tsx  (sign-up flow)
//   - app/(auth)/_layout.tsx  (auth guard)
//   - app/onboarding/*       (user ID access)
//   - app/(tabs)/home.tsx     (user data)
//   - app/(tabs)/profile.tsx  (user data + sign-out)
//   - components/OAuthButton.tsx  (SSO flow)
//   - components/SignOutButton.tsx (sign-out)
// ============================================================

import type { AppUser, SignInResult, SignUpResult, SSOResult } from './types';

export interface IAuthService {
  // ---- State ----

  /** Whether the auth system has finished initializing. */
  isLoaded: boolean;

  /** Whether the current user is authenticated. */
  isSignedIn: boolean;

  /** The currently authenticated user, or null if signed out. */
  user: AppUser | null;

  // ---- Actions ----

  /**
   * Sign in with email/password (or email/code).
   * The implementation should handle provider-specific flows internally.
   */
  signIn(email: string, password: string): Promise<SignInResult>;

  /**
   * Create a new account.
   * The implementation should handle email verification internally.
   */
  signUp(data: {
    email: string;
    password: string;
    firstName?: string;
    lastName?: string;
  }): Promise<SignUpResult>;

  /**
   * Sign out the current user and clear local session data.
   */
  signOut(): Promise<void>;

  /**
   * Start a Single Sign-On (OAuth) flow (e.g. Google, GitHub).
   * @param strategy - The OAuth provider identifier (e.g. 'oauth_google')
   */
  ssoFlow(strategy: string): Promise<SSOResult>;

  /**
   * Verify an email/OTP code during sign-up or sign-in.
   * Used when the auth flow requires a second step.
   */
  verifyCode(code: string): Promise<SignInResult>;
}
