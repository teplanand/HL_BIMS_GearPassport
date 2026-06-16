export const AUTH_STORAGE_KEY = "gear-passport-auth";
export const AUTH_SESSION_CHANGE_EVENT = "gear-passport:auth-session-change";

export interface AuthUser {
  id?: string;
  name?: string;
  email?: string;
  username?: string;
  roles?: string[];
}

export interface AuthSession {
  accessToken: string;
  refreshToken?: string | null;
  user?: AuthUser | null;
  expiresAt?: string | null;
}

function canUseStorage() {
  return typeof window !== "undefined";
}

function notifySessionChange() {
  if (!canUseStorage()) {
    return;
  }

  window.dispatchEvent(new Event(AUTH_SESSION_CHANGE_EVENT));
}

export function getStoredSession(): AuthSession | null {
  if (!canUseStorage()) {
    return null;
  }

  const rawSession = window.localStorage.getItem(AUTH_STORAGE_KEY);
  if (!rawSession) {
    return null;
  }

  try {
    return JSON.parse(rawSession) as AuthSession;
  } catch {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    return null;
  }
}

export function saveStoredSession(session: AuthSession) {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
  notifySessionChange();
}

export function clearStoredSession() {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.removeItem(AUTH_STORAGE_KEY);
  notifySessionChange();
}

export function getAccessToken() {
  return getStoredSession()?.accessToken ?? null;
}
