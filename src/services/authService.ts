import type { UserProfile } from '../types/user';
import { buildAvatarDataUri } from '../utils/formatters';
import { storageService } from './storageService';

export interface SignInCredentials {
  name: string;
  email: string;
}

/**
 * Authentication service abstraction.
 * Allows swapping the MVP DemoAuthService for a production backend/OAuth provider
 * without changing UI components or context consumers.
 */
export interface AuthService {
  getSession(): Promise<UserProfile | null>;
  signInDemo(credentials?: Partial<SignInCredentials>): Promise<UserProfile>;
  signOut(): Promise<void>;
}

const DEMO_SESSION_KEY = 'cinepulse.auth.demo_session';

const DEFAULT_DEMO_USER = {
  id: 'demo-user-01',
  name: 'Alex Morgan',
  email: 'alex.morgan@cinepulse.demo',
};

/**
 * MVP Demo Authentication Implementation.
 * Intentionally stores only non-sensitive display profile fields (never passwords or secrets)
 * and marks sessions explicitly with `authMode: 'demo'`.
 */
class DemoAuthService implements AuthService {
  async getSession(): Promise<UserProfile | null> {
    const raw = await storageService.getItem(DEMO_SESSION_KEY);
    if (!raw) {
      // First-time launch starts authenticated in the demo session for immediate app preview.
      return this.signInDemo();
    }

    if (raw === 'signed_out') {
      return null;
    }

    try {
      const parsed = JSON.parse(raw) as Partial<UserProfile>;
      if (parsed.id && parsed.name && parsed.email) {
        return {
          id: parsed.id,
          name: parsed.name,
          email: parsed.email,
          avatarUrl: parsed.avatarUrl || buildAvatarDataUri(parsed.name),
          authMode: 'demo',
        };
      }
    } catch {
      // Ignore malformed stored session and reset cleanly.
    }

    return null;
  }

  async signInDemo(credentials?: Partial<SignInCredentials>): Promise<UserProfile> {
    const name = credentials?.name?.trim() || DEFAULT_DEMO_USER.name;
    const email = credentials?.email?.trim() || DEFAULT_DEMO_USER.email;

    const user: UserProfile = {
      id: DEFAULT_DEMO_USER.id,
      name,
      email,
      avatarUrl: buildAvatarDataUri(name),
      authMode: 'demo',
    };

    // Persist only safe public profile attributes—never passwords or sensitive tokens.
    await storageService.setItem(DEMO_SESSION_KEY, JSON.stringify(user));
    return user;
  }

  async signOut(): Promise<void> {
    await storageService.setItem(DEMO_SESSION_KEY, 'signed_out');
  }
}

/**
 * Placeholder factory showing where a production AuthService (e.g., OIDC / Firebase / backend JWT)
 * would be wired based on environment configuration.
 */
function createAuthService(): AuthService {
  return new DemoAuthService();
}

export const authService: AuthService = createAuthService();
