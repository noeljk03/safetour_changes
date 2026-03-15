// ============================================================
// SafeTour — User Repository Interface
// ============================================================
// This interface abstracts user data persistence away from any
// specific storage backend (Supabase, Firebase, custom DB, etc.).
//
// Current consumers:
//   - hooks/useClerkSupabaseSync.ts  (auto-sync on login)
//   - components/OAuthButton.tsx     (sync + aadhar check)
//   - app/(auth)/sign-in.tsx         (sync + aadhar check)
//   - app/(auth)/sign-up.tsx         (sync after signup)
//   - app/(auth)/_layout.tsx         (aadhar check)
//   - app/onboarding/aadhar-upload.tsx (file upload + DB update)
// ============================================================

import type { AppUser, SyncResult, UploadResult } from './types';

export interface IUserRepository {
  /**
   * Sync the authenticated user's profile to the data store.
   * If the user already exists, update their record.
   * If not, create a new record.
   *
   * Replaces: syncUserToSupabase() from lib/userSync.ts
   */
  syncUser(user: AppUser): Promise<SyncResult>;

  /**
   * Check whether a user has completed Aadhar verification.
   * Returns true if the user has an uploaded Aadhar document.
   *
   * Replaces: supabase.from('users').select('aadhar_url')...
   */
  getUserAadharStatus(userId: string): Promise<boolean>;

  /**
   * Upload an Aadhar document for identity verification.
   * Returns the public URL of the uploaded file on success.
   *
   * Replaces: supabase.storage upload + users table update
   * in app/onboarding/aadhar-upload.tsx
   */
  uploadAadhar(
    userId: string,
    fileUri: string,
    filename: string,
    mimeType: string,
  ): Promise<UploadResult>;
}
