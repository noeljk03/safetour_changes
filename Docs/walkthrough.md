# SafeTour Frontend Decoupling — Walkthrough

## Objective
Decoupled the SafeTour mobile frontend from its existing backend (REST API + Supabase + Clerk Auth) while preserving all UI, navigation, and business logic. The frontend is now backend-agnostic and ready for new backend integration.

---

## Architecture Overview

```mermaid
graph TB
    subgraph "Screens & Components"
        A["app/_layout.tsx"]
        B["home.tsx / profile.tsx / saved.tsx / geofencing.tsx"]
        C["sign-in.tsx / sign-up.tsx / OAuthButton.tsx"]
        D["aadhar-upload.tsx / SignOutButton.tsx"]
    end

    subgraph "Service Layer (NEW)"
        E["ServiceProvider.tsx"]
        F["useServices() / useApi() / useAuth() / useUserRepo()"]
    end

    subgraph "Interfaces (NEW)"
        G["IApiService.ts"]
        H["IAuthService.ts"]
        I["IUserRepository.ts"]
        J["types.ts"]
    end

    subgraph "Mock Implementations (NEW)"
        K["mockApi.ts"]
        L["mockAuth.ts"]
        M["mockUserRepo.ts"]
    end

    subgraph "Future: Real Backend"
        N["realApi.ts"]
        O["realAuth.ts"]
        P["realUserRepo.ts"]
    end

    A --> E
    B --> F
    C --> F
    D --> F
    E --> G & H & I
    F --> E
    G -.-> K
    H -.-> L
    I -.-> M
    G -.-> N
    H -.-> O
    I -.-> P
```

---

## What Was Done

### Phase 1 — Abstraction Interfaces (4 new files)
Created backend-agnostic TypeScript interfaces in `services/`:

| File | Purpose |
|---|---|
| [types.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/types.ts) | Shared types: [AppUser](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/types.ts#32-41), [EmergencyContact](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/types.ts#20-26), [DangerZone](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/types.ts#103-114), [Alert](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/types.ts#80-93), [SOSRequest](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/types.ts#44-53), etc. |
| [IApiService.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/IApiService.ts) | API contract: [fetchDashboard()](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/mockApi.ts#121-139), [fetchAlerts()](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/IApiService.ts#71-73), [fetchDangerZones()](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/IApiService.ts#74-76), [sendSOS()](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/mockApi.ts#59-73), etc. |
| [IAuthService.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/IAuthService.ts) | Auth contract: [signIn()](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/IAuthService.ts#36-41), [signUp()](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/IAuthService.ts#42-52), [signOut()](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/IAuthService.ts#53-57), [ssoFlow()](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/mockAuth.ts#67-73), [verifyCode()](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/mockAuth.ts#74-78) |
| [IUserRepository.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/IUserRepository.ts) | User data contract: [syncUser()](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/IUserRepository.ts#19-27), [getUserAadharStatus()](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/mockUserRepo.ts#34-38), [uploadAadhar()](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/mockUserRepo.ts#39-53) |

### Phase 2 — Mock Implementations (3 new files)
Created mock services returning realistic dummy data:

| File | Purpose |
|---|---|
| [mockApi.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/mockApi.ts) | Returns mock safety scores, alerts, danger zones, SOS results |
| [mockAuth.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/mockAuth.ts) | Auto-signs in with a mock user, simulates auth flows |
| [mockUserRepo.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/mockUserRepo.ts) | Returns mock Aadhar status, simulates uploads |

### Phase 3 — Service Provider (1 new file)
| File | Purpose |
|---|---|
| [ServiceProvider.tsx](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/ServiceProvider.tsx) | React Context with DI — wraps the app, exposes [useServices()](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/ServiceProvider.tsx#76-97), [useApi()](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/ServiceProvider.tsx#100-104), [useAuth()](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/ServiceProvider.tsx#105-109), [useUserRepo()](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/ServiceProvider.tsx#110-114). Accepts `overrides` prop for swapping in real services. |

### Phase 4 — Rewired 13 Files

| File | Old Dependencies | New Dependencies |
|---|---|---|
| [app/_layout.tsx](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour-provider/app/_layout.tsx) | `ClerkProvider`, `expo-secure-store` | [ServiceProvider](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/ServiceProvider.tsx#41-73) |
| [app/index.tsx](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/app/index.tsx) | Clerk [useAuth](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/ServiceProvider.tsx#105-109) | [useAuth()](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/ServiceProvider.tsx#105-109) |
| `app/(auth)/_layout.tsx` | Clerk [useAuth](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/ServiceProvider.tsx#105-109), Supabase query | [useAuth()](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/ServiceProvider.tsx#105-109), [useUserRepo()](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/ServiceProvider.tsx#110-114) |
| `app/(auth)/sign-in.tsx` | Clerk `useSignIn`, Supabase sync | `auth.signIn()`, `userRepo.syncUser()` |
| `app/(auth)/sign-up.tsx` | Clerk `useSignUp` | `auth.signUp()`, `auth.verifyCode()` |
| [app/onboarding/_layout.tsx](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/app/onboarding/_layout.tsx) | Clerk [useAuth](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/ServiceProvider.tsx#105-109) | [useAuth()](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/ServiceProvider.tsx#105-109) |
| [app/onboarding/aadhar-upload.tsx](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/app/onboarding/aadhar-upload.tsx) | Supabase storage, Clerk [useUser](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/ServiceProvider.tsx#110-114) | `userRepo.uploadAadhar()` |
| `app/(tabs)/home.tsx` | Clerk [useUser](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/ServiceProvider.tsx#110-114), `apiService` (6 calls) | [useServices()](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/ServiceProvider.tsx#76-97) |
| `app/(tabs)/profile.tsx` | Clerk [useUser](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/ServiceProvider.tsx#110-114)/`useClerk`, `apiService` (7 calls) | [useServices()](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/ServiceProvider.tsx#76-97) |
| `app/(tabs)/saved.tsx` | `apiService.fetchAlerts()` | [useApi().fetchAlerts()](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/ServiceProvider.tsx#100-104) |
| `app/(tabs)/geofencing.tsx` | `fetch("http://192.168.1.106:5000")` | [useApi().fetchDangerZones()](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/ServiceProvider.tsx#100-104) |
| [components/OAuthButton.tsx](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/components/OAuthButton.tsx) | Clerk SSO, `expo-web-browser` | `auth.ssoFlow()` |
| [components/SignOutButton.tsx](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/components/SignOutButton.tsx) | Clerk [signOut](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/IAuthService.ts#53-57) | `auth.signOut()` |

### Phase 5 — Removed Dead Code

**Files deleted (6):** [services/api.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/api.ts), [lib/supabase.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/lib/supabase.ts), [lib/userSync.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/lib/userSync.ts), [hooks/useClerkSupabaseSync.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/hooks/useClerkSupabaseSync.ts), [supabase_migration.sql](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/supabase_migration.sql), [interfaces/interfaces.d.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/interfaces/interfaces.d.ts)

**Directories removed (2):** `lib/`, `interfaces/`

**Packages uninstalled (9):** `@clerk/clerk-expo`, `@supabase/supabase-js`, `expo-secure-store`, `web3.storage`, `react-native-url-polyfill`, `base-64`, `buffer`, `react-native-fs`, `axios`

**Config fixed:** [app.json](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour-provider/app.json) scheme `movie_app` → `safetour`

---

## Verification Results

| Check | Result |
|---|---|
| Grep for `@clerk/clerk-expo` in source | ✅ 0 matches |
| Grep for `@supabase/supabase-js` in source | ✅ 0 matches |
| Grep for `192.168` in source | ✅ 0 matches (only in node_modules) |
| Grep for old `services/api` imports | ✅ 0 matches |
| Grep for `expo-secure-store` in source | ✅ 0 matches |
| Services directory structure (8 files) | ✅ Correct |
| Dead directories removed | ✅ `lib/`, `interfaces/` gone |
| Package.json clean | ✅ 9 packages removed |

---

## How to Integrate a New Backend

To connect a real backend, implement the three interfaces and pass them as overrides:

```tsx
// In app/_layout.tsx
import { RealApiService } from '@/services/realApi';
import { RealAuthService } from '@/services/realAuth';
import { RealUserRepository } from '@/services/realUserRepo';

<ServiceProvider overrides={{
  api: new RealApiService(),
  auth: new RealAuthService(),
  userRepo: new RealUserRepository(),
}}>
  {/* app content */}
</ServiceProvider>
```
