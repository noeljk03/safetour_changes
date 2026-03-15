# SafeTour Frontend — Backend Decoupling Tasks

## Pre-work
- [x] Analyze frontend directory structure
- [x] Map all backend dependencies (5 layers)
- [x] Scan other folders (backend, provider, website) for cross-project coupling
- [x] Create decoupling guide

## Phase 1 — Define Abstraction Interfaces
- [x] Create [services/types.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/types.ts) — shared types (User, EmergencyContact, etc.)
- [x] Create [services/IApiService.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/IApiService.ts) — API service interface
- [x] Create [services/IAuthService.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/IAuthService.ts) — auth service interface
- [x] Create [services/IUserRepository.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/IUserRepository.ts) — user data repository interface

## Phase 2 — Create Mock Implementations
- [x] Create [services/mockApi.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/mockApi.ts)
- [x] Create [services/mockAuth.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/mockAuth.ts)
- [x] Create [services/mockUserRepo.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/mockUserRepo.ts)

## Phase 3 — Service Provider
- [x] Create [services/ServiceProvider.tsx](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/ServiceProvider.tsx)
- [x] Create [useServices](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/ServiceProvider.tsx#76-97) hook

## Phase 4 — Rewire Screens
- [x] Rewire [app/_layout.tsx](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour-provider/app/_layout.tsx)
- [x] Rewire [app/index.tsx](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/app/index.tsx)
- [x] Rewire `app/(tabs)/home.tsx`
- [x] Rewire `app/(tabs)/profile.tsx`
- [x] Rewire `app/(tabs)/saved.tsx`
- [x] Rewire `app/(tabs)/geofencing.tsx`
- [x] Rewire `app/(auth)/_layout.tsx`
- [x] Rewire `app/(auth)/sign-in.tsx`
- [x] Rewire `app/(auth)/sign-up.tsx`
- [x] Rewire [app/onboarding/aadhar-upload.tsx](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/app/onboarding/aadhar-upload.tsx)
- [x] Rewire [components/OAuthButton.tsx](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/components/OAuthButton.tsx)
- [x] Rewire [components/SignOutButton.tsx](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/components/SignOutButton.tsx)

## Phase 5 — Remove Dead Files & Dependencies
- [x] Delete [services/api.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/services/api.ts)
- [x] Delete [lib/supabase.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/lib/supabase.ts)
- [x] Delete [lib/userSync.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/lib/userSync.ts)
- [x] Delete [hooks/useClerkSupabaseSync.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/hooks/useClerkSupabaseSync.ts)
- [x] Delete [supabase_migration.sql](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/supabase_migration.sql)
- [x] Delete [interfaces/interfaces.d.ts](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour%20frontend/interfaces/interfaces.d.ts)
- [x] Remove empty `interfaces/` and `lib/` directories
- [x] Fix [app.json](file:///c:/Users/NOEL/Code/SafeTour-App-master/Safetour-provider/app.json) scheme (`movie_app` → `safetour`)
- [x] Uninstall 9 unused npm packages

## Phase 6 — Verify
- [x] No remaining references to hardcoded IPs, supabase, clerk
- [x] All service files correctly structured (8 files)
- [x] No dead imports or broken references
- [x] App ready for new backend integration
