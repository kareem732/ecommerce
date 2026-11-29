import { TokenPayload } from '../models/token.model';

export interface AuthSnapshot {
  loggedIn: boolean;
  isAdmin: boolean;
  role: string | null;
}

const LOGGED_OUT: AuthSnapshot = { loggedIn: false, isAdmin: false, role: null };

export function readAuthSnapshot(cookieName: string): AuthSnapshot {
  if (typeof document === 'undefined') return LOGGED_OUT;

  const prefix = `${cookieName}=`;
  const entry = document.cookie.split('; ').find((c) => c.startsWith(prefix));
  if (!entry) return LOGGED_OUT;

  try {
    const token = decodeURIComponent(entry.slice(prefix.length));
    const part = token.split('.')[1];
    if (!part) return LOGGED_OUT;

    const base64 = part.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const payload = JSON.parse(atob(padded)) as TokenPayload;

    if (typeof payload.exp !== 'number' || payload.exp * 1000 <= Date.now()) {
      return LOGGED_OUT;
    }

    const role = (payload.role as string | undefined) ?? null;
    return { loggedIn: true, isAdmin: role === 'ADMIN', role };
  } catch {
    return LOGGED_OUT;
  }
}
