# SafeTour Frontend — Backend Decoupling Guide

A phased, educational guide for removing all backend dependencies from the SafeTour mobile frontend while preserving UI logic, architecture, and folder structure.

---

## Your Architecture at a Glance

```mermaid
graph TD
  subgraph "Frontend (React Native / Expo Router)"
    A["app/_layout.tsx"]
    B["app/index.tsx"]
    C["app/(auth)/*"]
    D["app/(tabs)/*"]
    E["app/onboarding/*"]
    F["components/*"]
  end

  subgraph "Backend Coupling Layers"
    G["services/api.ts — REST API Client"]
    H["lib/supabase.ts — Supabase Client"]
    I["lib/userSync.ts — Clerk→Supabase Sync"]
    J["hooks/useClerkSupabaseSync.ts"]
    K["@clerk/clerk-expo — Auth Provider"]
  end

  A -->|wraps entire app| K
  A -->|calls on mount| J
  J -->|syncs user| I
  I -->|reads/writes| H
  B -->|checks auth| K
  C -->|OAuth + Supabase| H
  C -->|user sync| I
  D -->|API calls| G
  E -->|file upload| H
  F -->|OAuth flow| K
```

---

## Backend Dependency Map

I analyzed every file in your frontend. Here is the **complete inventory** of backend coupling, grouped by integration type. **This is your checklist** — every item below must be addressed during the refactor.

### Layer 1 — REST API Service ([services/api.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/api.ts))

This is the most straightforward backend coupling. A single class [ApiService](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/api.ts#31-282) makes [fetch()](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/api.ts#236-281) calls to **two** hardcoded backend servers:

| Endpoint Base | Used For |
|---|---|
| `http://192.168.1.106:5001` | User CRUD, SOS/emergency calls, SMS, health check |
| `http://192.168.1.106:5000` | Dashboard data, alerts, danger zones |

**Files that import `apiService`:**

| File | What it uses |
|---|---|
| [home.tsx](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/app/(tabs)/home.tsx) | [healthCheck](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/api.ts#191-201), [getUser](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/api.ts#32-46), [saveUser](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/api.ts#47-62), [fetchDashboard](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/api.ts#202-235), [sendSOS](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/api.ts#79-103) |
| [profile.tsx](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/app/(tabs)/profile.tsx) | [healthCheck](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/api.ts#191-201), [getUser](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/api.ts#32-46), [saveUser](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/api.ts#47-62), [updateUser](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/api.ts#63-78), [callContact](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/api.ts#104-127), [sendSMS](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/api.ts#128-151), [testSMS](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/api.ts#152-190) |
| [saved.tsx](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/app/(tabs)/saved.tsx) | [fetchAlerts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/api.ts#236-281) |

**Standalone fetch (not using `apiService`):**

| File | What it does |
|---|---|
| [geofencing.tsx](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/app/(tabs)/geofencing.tsx) | Direct [fetch()](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/api.ts#236-281) to `http://192.168.1.106:5000/danger-zones` |

---

### Layer 2 — Supabase Database ([lib/supabase.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/lib/supabase.ts), [lib/userSync.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/lib/userSync.ts))

Supabase is used as a **second backend** for user profile storage and file uploads. The client is initialized via environment variables (`EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`).

**Files that use Supabase directly:**

| File | What it does |
|---|---|
| [userSync.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/lib/userSync.ts) | Upserts Clerk user data into `users` table |
| [OAuthButton.tsx](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/components/OAuthButton.tsx) | Syncs user, checks `aadhar_url` column |
| [sign-in.tsx](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/app/(auth)/sign-in.tsx) | Syncs user, checks aadhar status |
| [sign-up.tsx](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/app/(auth)/sign-up.tsx) | Syncs user after signup |
| [(auth)/_layout.tsx](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/app/(auth)/_layout.tsx) | Checks if user has uploaded aadhar |
| [aadhar-upload.tsx](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/app/onboarding/aadhar-upload.tsx) | Uploads file to Supabase Storage, updates user record |

---

### Layer 3 — Clerk Authentication (`@clerk/clerk-expo`)

Clerk is your auth provider. It is deeply integrated — **the entire app is wrapped in `<ClerkProvider>`** in [_layout.tsx](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/app/_layout.tsx), and almost every screen uses Clerk hooks.

**Files that import from `@clerk/clerk-expo`:**

| File | Hooks/Components Used |
|---|---|
| [_layout.tsx](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/app/_layout.tsx) | `ClerkProvider` |
| [index.tsx](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/app/index.tsx) | `useAuth` |
| [(auth)/_layout.tsx](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/app/(auth)/_layout.tsx) | `useAuth`, `useUser` |
| [sign-in.tsx](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/app/(auth)/sign-in.tsx) | `useSignIn` |
| [sign-up.tsx](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/app/(auth)/sign-up.tsx) | `useSignUp` |
| [onboarding/_layout.tsx](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/app/onboarding/_layout.tsx) | `useAuth` |
| [aadhar-upload.tsx](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/app/onboarding/aadhar-upload.tsx) | `useUser` |
| [home.tsx](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/app/(tabs)/home.tsx) | `useUser` |
| [profile.tsx](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/app/(tabs)/profile.tsx) | `useUser`, [useClerk](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/hooks/useClerkSupabaseSync.ts#5-26) |
| [OAuthButton.tsx](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/components/OAuthButton.tsx) | `useSSO` |
| [SignOutButton.tsx](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/components/SignOutButton.tsx) | [useClerk](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/hooks/useClerkSupabaseSync.ts#5-26) |
| [useClerkSupabaseSync.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/hooks/useClerkSupabaseSync.ts) | `useUser` |

---

### Layer 4 — NPM Dependencies to Remove

These [package.json](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/package.json) dependencies are backend-specific:

| Package | Why it's backend-coupled |
|---|---|
| `@clerk/clerk-expo` | Auth provider (will be replaced) |
| `@supabase/supabase-js` | Supabase client |
| `react-native-url-polyfill` | Required by Supabase |
| `axios` | HTTP client (not currently used in code, but installed) |
| `web3.storage` | Decentralized storage (not visibly used, but installed) |
| `expo-secure-store` | Used exclusively for Clerk token caching |

---

### Layer 5 — Environment Variables

These env vars (likely in a `.env` or [app.json](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/app.json) config) are backend references:

| Variable | Purpose |
|---|---|
| `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk auth key |
| `EXPO_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key |

---

### Bonus: Dead/Leftover Code

| File | Issue |
|---|---|
| [interfaces.d.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/interfaces/interfaces.d.ts) | Contains [Movie](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/interfaces/interfaces.d.ts#1-17), [TrendingMovie](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/interfaces/interfaces.d.ts#18-25), [MovieDetails](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/interfaces/interfaces.d.ts#26-73) types — appears to be from a tutorial/template, unrelated to SafeTour |
| [supabase_migration.sql](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/supabase_migration.sql) | Database migration file — should not be in the frontend |

---

## Phased Refactoring Methodology

> [!IMPORTANT]
> The phases below are ordered by **dependency isolation depth**. Do them in order — each phase builds on the previous one.

---

### Phase 1 — Define Abstraction Interfaces

**🎯 Goal:** Create TypeScript interfaces that describe *what* the frontend needs from *any* backend — without specifying *how*.

**🧠 Why this comes first:** Before you remove anything, you need contracts. If you rip out the API service without a replacement contract, every screen will break and you won't know what to reconnect later.

**What to do:**

1. **Open [services/api.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/api.ts)** and study every method in [ApiService](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/api.ts#31-282). Each method represents a *capability* the frontend needs. Extract these into an **interface**:

```typescript
// services/IApiService.ts (NEW FILE)
export interface IApiService {
  getUser(userId: string): Promise<User | null>;
  saveUser(user: Partial<User>): Promise<boolean>;
  updateUser(userId: string, updates: Partial<User>): Promise<boolean>;
  sendSOS(request: SOSRequest): Promise<SOSResponse>;
  callContact(contact: EmergencyContact, userName: string, location: string): Promise<ActionResult>;
  sendSMS(contact: EmergencyContact, userName: string, location: string, message?: string): Promise<ActionResult>;
  healthCheck(): Promise<boolean>;
  fetchDashboard(latitude: number, longitude: number): Promise<DashboardData>;
  fetchAlerts(latitude: number, longitude: number): Promise<AlertsData>;
  fetchDangerZones(latitude: number, longitude: number): Promise<DangerZonesData>;
}
```

2. **Do the same for auth.** Study how `useAuth`, `useUser`, [useClerk](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/hooks/useClerkSupabaseSync.ts#5-26), `useSSO`, `useSignIn`, `useSignUp` are used. Create:

```typescript
// services/IAuthService.ts (NEW FILE)
export interface IAuthService {
  isSignedIn: boolean;
  isLoaded: boolean;
  user: AppUser | null;
  signIn(email: string, password: string): Promise<SignInResult>;
  signUp(data: SignUpData): Promise<SignUpResult>;
  signOut(): Promise<void>;
  ssoFlow(strategy: string): Promise<SSOResult>;
}
```

3. **Do the same for user data storage** (currently Supabase):

```typescript
// services/IUserRepository.ts (NEW FILE)
export interface IUserRepository {
  syncUser(user: AppUser): Promise<SyncResult>;
  getUserAadharStatus(userId: string): Promise<boolean>;
  uploadAadhar(userId: string, file: Blob, filename: string): Promise<UploadResult>;
}
```

**🔍 How to identify what goes into each interface:** Look at the *call sites*, not the implementations. Open [home.tsx](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/app/%28tabs%29/home.tsx), [profile.tsx](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/app/%28tabs%29/profile.tsx), etc. and note what data each screen *consumes* and what actions it *triggers*. Those are your interface methods.

---

### Phase 2 — Create Mock Implementations

**🎯 Goal:** Create implementations of your new interfaces that return **realistic dummy data** without making any network calls.

**🧠 Why:** This is the "safety net." Once mocks exist, you can swap them in and the UI will still render with realistic-looking data.

**What to do:**

1. For `IApiService`, create `services/mockApi.ts` that returns hardcoded data matching your UI expectations. For example:

```typescript
// services/mockApi.ts
export class MockApiService implements IApiService {
  async getUser(userId: string): Promise<User | null> {
    return {
      id: userId,
      name: 'Test User',
      email: 'test@example.com',
      phone: '+91 98765 43210',
      emergencyContacts: [
        { id: 1, name: 'Mom', phone: '+91 98765 43211', relation: 'Mother' }
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }
  // ... implement every method with realistic mock data
}
```

2. Do the same for `IAuthService` → `mockAuth.ts` and `IUserRepository` → `mockUserRepo.ts`.

**💡 Tip:** Look at the `catch` blocks in [api.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/api.ts) — they already contain fallback data. For example, [fetchDashboard](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/api.ts#202-235) returns a fallback object on error. Use that pattern as a starting point for your mocks.

---

### Phase 3 — Introduce a Service Registry / Provider

**🎯 Goal:** Create a single place where the app gets its service implementations — so you can swap between mock and real with one line.

**🧠 Why:** Right now, screens import `apiService` directly (`import { apiService } from '../../services/api'`). This makes it impossible to swap implementations. You need an indirection layer.

**What to do:**

Create a React Context that provides your services:

```typescript
// services/ServiceProvider.tsx (NEW FILE)
const ServiceContext = createContext<{
  api: IApiService;
  auth: IAuthService;
  userRepo: IUserRepository;
}>(null!);

export function ServiceProvider({ children }: { children: React.ReactNode }) {
  // Switch these to real implementations when your new backend is ready
  const services = {
    api: new MockApiService(),
    auth: new MockAuthService(),
    userRepo: new MockUserRepository(),
  };

  return (
    <ServiceContext.Provider value={services}>
      {children}
    </ServiceContext.Provider>
  );
}

export const useServices = () => useContext(ServiceContext);
```

Then wrap your app in [_layout.tsx](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/app/_layout.tsx) with `<ServiceProvider>` instead of `<ClerkProvider>`.

---

### Phase 4 — Rewire Screen Components

**🎯 Goal:** Update every screen to use `useServices()` instead of direct imports.

**🧠 Why:** This is where you actually disconnect the wires. Each screen currently has a hard import to `apiService`, `supabase`, or `@clerk/clerk-expo`. You replace those with the service provider.

**What to do — file by file:**

#### 4a. `app/(tabs)/home.tsx`
- **Remove:** `import { apiService } from '../../services/api'`
- **Remove:** `import { useUser } from '@clerk/clerk-expo'`
- **Add:** `const { api, auth } = useServices()`
- **Replace:** `apiService.healthCheck()` → `api.healthCheck()`
- **Replace:** `user.id` (from Clerk's `useUser`) → `auth.user?.id`
- Repeat for every `apiService.xxx()` call

#### 4b. `app/(tabs)/profile.tsx`
- Same pattern as home. This file is large (~44KB) with many `apiService` calls.
- **Also remove:** `import { useUser, useClerk } from '@clerk/clerk-expo'`

#### 4c. `app/(tabs)/saved.tsx`
- **Replace:** `apiService.fetchAlerts()` → `api.fetchAlerts()`

#### 4d. `app/(tabs)/geofencing.tsx`
- This has an inline [fetch()](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/api.ts#236-281) — not using `apiService` at all.
- **Move** the danger-zones fetch into your `IApiService.fetchDangerZones()` method.
- **Replace** the inline fetch with `api.fetchDangerZones(lat, lon)`.

#### 4e. [app/index.tsx](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/app/index.tsx)
- **Replace:** `useAuth()` from Clerk → `auth.isSignedIn` from `useServices()`

#### 4f. Auth screens ([sign-in.tsx](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/app/%28auth%29/sign-in.tsx), [sign-up.tsx](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/app/%28auth%29/sign-up.tsx), [OAuthButton.tsx](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/components/OAuthButton.tsx))
- These are the trickiest. They use Clerk's `useSignIn`, `useSignUp`, `useSSO` hooks which have complex return types.
- **Replace:** the entire Clerk auth flow with calls to `auth.signIn()`, `auth.signUp()`, `auth.ssoFlow()` from your service.
- **Remove:** all [syncUserToSupabase()](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/lib/userSync.ts#11-88) calls — this responsibility moves into `IUserRepository.syncUser()` (called by the auth service internally, or explicitly by the screen).

#### 4g. [app/_layout.tsx](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/app/_layout.tsx)
- **Remove:** `<ClerkProvider>` wrapper
- **Remove:** [useClerkSupabaseSync()](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/hooks/useClerkSupabaseSync.ts#5-26) call
- **Add:** `<ServiceProvider>` wrapper

#### 4h. [components/SignOutButton.tsx](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/components/SignOutButton.tsx)
- **Replace:** [useClerk()](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/hooks/useClerkSupabaseSync.ts#5-26) → `auth.signOut()` from `useServices()`

---

### Phase 5 — Remove Dead Files and Dependencies

**🎯 Goal:** Clean up everything that's no longer referenced.

**What to delete:**

| Action | Target |
|---|---|
| **Delete file** | [services/api.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/api.ts) (replaced by interfaces + mocks) |
| **Delete file** | [lib/supabase.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/lib/supabase.ts) |
| **Delete file** | [lib/userSync.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/lib/userSync.ts) |
| **Delete file** | [hooks/useClerkSupabaseSync.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/hooks/useClerkSupabaseSync.ts) |
| **Delete file** | [supabase_migration.sql](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/supabase_migration.sql) |
| **Clean up** | [interfaces/interfaces.d.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/interfaces/interfaces.d.ts) — remove Movie types, add SafeTour-specific types |
| **Uninstall** | `@clerk/clerk-expo`, `@supabase/supabase-js`, `react-native-url-polyfill`, `axios`, `web3.storage` |
| **Remove** | `expo-secure-store` (only used for Clerk tokens) |
| **Remove** | Environment variables: `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY`, `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY` |

---

### Phase 6 — Stabilize and Verify

**🎯 Goal:** Make sure the app compiles, navigates, and renders with mock data.

**What to check:**

1. Run `npx expo start` — does the app build without errors?
2. Navigate to every screen — does the UI render?
3. Trigger actions (SOS button, profile save, sign in/out) — do they call mock methods and show expected responses?
4. Check the console — are there any leftover references to `192.168.x.x`, `supabase`, or `clerk`?

**How to search for leftover references:**

```bash
# In the frontend directory, run:
grep -rn "192.168" .
grep -rn "supabase" . --include="*.ts" --include="*.tsx"
grep -rn "@clerk" . --include="*.ts" --include="*.tsx"
grep -rn "fetch(" . --include="*.ts" --include="*.tsx"
```

All results should either be zero or pointing only to your mock files.

---

## How to Recognize Backend Coupling — Pattern Cheat Sheet

Use this when scanning **any** file to determine if it has backend dependencies:

| Signal | What it means | Example from your code |
|---|---|---|
| `import ... from '@clerk/...'` | Auth provider dependency | `import { useAuth } from '@clerk/clerk-expo'` |
| `import ... from '@supabase/...'` | Database dependency | `import { createClient } from '@supabase/supabase-js'` |
| [fetch(...)](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/api.ts#236-281) or `axios(...)` | Direct HTTP call to a backend | `await fetch(\`\${BASE_URL}/user/\${userId}\`)` |
| `process.env.EXPO_PUBLIC_*` | Environment config for a backend service | `process.env.EXPO_PUBLIC_SUPABASE_URL` |
| Hardcoded IP/URL strings | Backend server addresses | `http://192.168.1.106:5001` |
| Functions named `sync*`, `upload*`, `save*` | Write operations to a backend | [syncUserToSupabase(...)](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/lib/userSync.ts#11-88) |
| Error messages mentioning "backend" or "server" | Implicit backend dependency | `'Make sure Flask is running'` |
| `SecureStore` / token caching | Auth token management | `SecureStore.getItemAsync(key)` |

---

## Summary: What Stays, What Goes

| Stays ✅ | Goes ❌ |
|---|---|
| Expo Router navigation structure | All [fetch()](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/api.ts#236-281) calls to hardcoded IPs |
| NativeWind / Tailwind styling | `@clerk/clerk-expo` and all Clerk hooks |
| Screen components & UI rendering logic | `@supabase/supabase-js` and all Supabase queries |
| `expo-location`, `react-native-maps` | [lib/supabase.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/lib/supabase.ts), [lib/userSync.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/lib/userSync.ts) |
| Component structure (`LandingPage`, `SearchBar`) | [hooks/useClerkSupabaseSync.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/hooks/useClerkSupabaseSync.ts) |
| [hooks/useFrameworkReady.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/hooks/useFrameworkReady.ts) | [supabase_migration.sql](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/supabase_migration.sql) |
| [constants/icons.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/constants/icons.ts), [constants/images.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/constants/images.ts) | Movie-related interfaces in [interfaces.d.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/interfaces/interfaces.d.ts) |
| [types/images.d.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/types/images.d.ts) | Unused deps: `axios`, `web3.storage`, `base-64`, `buffer` |

---

> [!TIP]
> **Recommended order to start work:** Phase 1 → Phase 2 → Phase 3 → Phase 4a → Phase 4g → Phase 4e → remaining Phase 4 files → Phase 5 → Phase 6
> 
> This order lets you establish the abstraction layer first, then rewire the core layout and entry point, then work outward through tab screens.

When you're ready to begin Phase 1, we'll walk through each interface definition together, method by method.
