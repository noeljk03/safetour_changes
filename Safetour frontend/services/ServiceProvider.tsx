// ============================================================
// SafeTour — Service Provider
// ============================================================
// Central dependency injection layer. Provides API, Auth, and
// UserRepository services to the entire app via React Context.
//
// To switch from mocks to a real backend, replace the mock
// classes below with real implementations — no screen code
// needs to change.
// ============================================================

import React, { createContext, useContext, useMemo } from 'react';

import type { IApiService } from './IApiService';
import type { IAuthService } from './IAuthService';
import type { IUserRepository } from './IUserRepository';

// Mock implementations (swap these for real ones later)
import { MockApiService } from './mockApi';
import { MockAuthService } from './mockAuth';
import { MockUserRepository } from './mockUserRepo';

// ---- Context Shape ----

interface ServiceContextType {
  api: IApiService;
  auth: IAuthService;
  userRepo: IUserRepository;
}

const ServiceContext = createContext<ServiceContextType | null>(null);

// ---- Provider Component ----

interface ServiceProviderProps {
  children: React.ReactNode;
  /** Optional overrides for testing or gradual migration */
  overrides?: Partial<ServiceContextType>;
}

/**
 * Wraps the app and provides all backend services via context.
 *
 * Usage in `app/_layout.tsx`:
 * ```tsx
 * import { ServiceProvider } from '@/services/ServiceProvider';
 *
 * export default function RootLayout() {
 *   return (
 *     <ServiceProvider>
 *       <AppContent />
 *     </ServiceProvider>
 *   );
 * }
 * ```
 */
export function ServiceProvider({ children, overrides }: ServiceProviderProps) {
  const services = useMemo<ServiceContextType>(
    () => ({
      api: overrides?.api ?? new MockApiService(),
      auth: overrides?.auth ?? new MockAuthService(),
      userRepo: overrides?.userRepo ?? new MockUserRepository(),
    }),
    [overrides],
  );

  return (
    <ServiceContext.Provider value={services}>
      {children}
    </ServiceContext.Provider>
  );
}

// ---- Consumer Hook ----

/**
 * Access all backend services from any component.
 *
 * Usage:
 * ```tsx
 * const { api, auth, userRepo } = useServices();
 * const user = await api.getUser(auth.user?.id);
 * ```
 *
 * @throws if used outside of `<ServiceProvider>`
 */
export function useServices(): ServiceContextType {
  const context = useContext(ServiceContext);
  if (!context) {
    throw new Error(
      'useServices() must be used within a <ServiceProvider>. ' +
      'Wrap your app with <ServiceProvider> in _layout.tsx.',
    );
  }
  return context;
}

// ---- Convenience hooks for specific services ----

/** Access only the API service */
export function useApi(): IApiService {
  return useServices().api;
}

/** Access only the auth service */
export function useAuth(): IAuthService {
  return useServices().auth;
}

/** Access only the user repository */
export function useUserRepo(): IUserRepository {
  return useServices().userRepo;
}
