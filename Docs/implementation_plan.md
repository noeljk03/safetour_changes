# Phase 1 — Define Abstraction Interfaces

Remove direct backend coupling by creating TypeScript interface contracts that decouple the frontend UI from any specific backend implementation.

## Proposed Changes

### Service Abstraction Layer

All new files go in `Safetour frontend/services/`.

---

#### [NEW] [types.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/types.ts)

Shared types extracted from `api.ts` plus new types for auth and user repository. Consolidates `User`, `EmergencyContact`, `SOSRequest` (already in `api.ts`), and adds `DashboardData`, `AlertsData`, `DangerZonesData`, `AppUser`, `SignInResult`, `SignUpResult`, `SSOResult`, `SyncResult`, `UploadResult`, and `ActionResult`.

These types are derived from:
- The existing exports in `api.ts` (lines 4–29)
- The response shapes from the backend's Flask routes (`app.py` lines 200–206, 288–293, 347–356)
- The Clerk user shape used across auth screens

---

#### [NEW] [IApiService.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/IApiService.ts)

Interface with one method per API capability currently used by screens:
- `getUser`, `saveUser`, `updateUser` (from `home.tsx`, `profile.tsx`)
- `sendSOS`, `callContact`, `sendSMS`, `testSMS` (from `home.tsx`, `profile.tsx`)
- `healthCheck` (from `home.tsx`, `profile.tsx`)
- `fetchDashboard` (from `home.tsx`)
- `fetchAlerts` (from `saved.tsx`)
- `fetchDangerZones` (new — extracted from `geofencing.tsx` inline fetch)

---

#### [NEW] [IAuthService.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/IAuthService.ts)

Interface abstracting Clerk's auth capabilities:
- `isSignedIn`, `isLoaded`, `user` — current auth state
- `signIn()`, `signUp()`, `signOut()`, `ssoFlow()` — auth actions

---

#### [NEW] [IUserRepository.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/IUserRepository.ts)

Interface abstracting Supabase data operations:
- `syncUser()` — replaces `syncUserToSupabase()` from `lib/userSync.ts`
- `getUserAadharStatus()` — replaces direct Supabase `select('aadhar_url')` queries
- `uploadAadhar()` — replaces Supabase Storage upload in `aadhar-upload.tsx`

## Verification Plan

### Automated Tests
No existing test infrastructure found in the project. Since these are pure TypeScript interface files (no runtime code), verification is:

```bash
cd "c:\Users\NOEL\Code\SafeTour-App-master\Safetour frontend"
npx tsc --noEmit
```

This ensures the new type definitions are valid TypeScript and don't break existing code. The new files are additive (no existing files are modified), so they cannot cause regressions — they only add new exports.

### Manual Verification
After files are created, visually confirm:
1. Each method in the interface maps to exactly one usage pattern in the current screens
2. Return types match the data shapes screens actually consume
