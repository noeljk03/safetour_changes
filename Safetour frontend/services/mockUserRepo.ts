// ============================================================
// SafeTour — Mock User Repository
// ============================================================
// Simulates user data persistence (sync, aadhar check, upload)
// without any database or storage backend.
// ============================================================

import type { IUserRepository } from './IUserRepository';
import type { AppUser, SyncResult, UploadResult } from './types';

/**
 * Set to `true` to simulate a user who has already uploaded Aadhar.
 * Set to `false` to test the onboarding/upload flow.
 */
const MOCK_AADHAR_UPLOADED = true;

export class MockUserRepository implements IUserRepository {
  async syncUser(user: AppUser): Promise<SyncResult> {
    console.log('[MockUserRepo] syncUser:', user.email);
    return {
      success: true,
      action: 'updated',
      data: {
        id: user.id,
        email: user.email,
        first_name: user.firstName,
        last_name: user.lastName,
        image_url: user.imageUrl,
        updated_at: new Date().toISOString(),
      },
    };
  }

  async getUserAadharStatus(userId: string): Promise<boolean> {
    console.log('[MockUserRepo] getUserAadharStatus:', userId);
    return MOCK_AADHAR_UPLOADED;
  }

  async uploadAadhar(
    userId: string,
    fileUri: string,
    filename: string,
    mimeType: string,
  ): Promise<UploadResult> {
    console.log('[MockUserRepo] uploadAadhar:', userId, filename);
    // Simulate a short upload delay
    await new Promise(r => setTimeout(r, 800));
    return {
      success: true,
      publicUrl: `https://mock-storage.safetour.app/aadhar/${userId}/${filename}`,
    };
  }
}
