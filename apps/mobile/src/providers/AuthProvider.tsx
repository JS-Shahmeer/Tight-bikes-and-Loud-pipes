import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Role, User } from '@tblp/shared';

const STORAGE_KEY = 'tblp.session.v1';

const DEMO_USER: User = {
  name: 'Dizzy Malik',
  handle: '@throttle_dizzy',
  phone: '+1 415 555 0139',
  email: 'dizzy@loudpipes.io',
  avatar: 'https://images.unsplash.com/photo-1591260035149-2829f11fdefe?crop=entropy&cs=srgb&fm=jpg&q=85&w=400',
};

type Session = { isAuthed: boolean; role: Role; user: User };

type AuthContextValue = {
  hydrated: boolean;
  isAuthed: boolean;
  role: Role;
  user: User;
  setRole: (role: Role) => void;
  toggleRole: () => void;
  signIn: (patch?: Partial<User>) => void;
  signOut: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Holds the signed-in session and the active mode (passenger or rider).
 * Step 1 keeps it on the device; Step 3 swaps in real tokens from the API.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [session, setSession] = useState<Session>({ isAuthed: false, role: 'passenger', user: DEMO_USER });

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) setSession(JSON.parse(raw));
      } catch {
        // A missing or corrupt session just means a fresh start.
      }
      setHydrated(true);
    })();
  }, []);

  const save = useCallback((next: Session) => {
    setSession(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
  }, []);

  const setRole = useCallback((role: Role) => save({ ...session, role }), [save, session]);
  const toggleRole = useCallback(
    () => save({ ...session, role: session.role === 'passenger' ? 'rider' : 'passenger' }),
    [save, session],
  );
  const signIn = useCallback(
    (patch?: Partial<User>) => save({ ...session, isAuthed: true, user: { ...session.user, ...patch } }),
    [save, session],
  );
  const signOut = useCallback(() => save({ ...session, isAuthed: false }), [save, session]);

  const value = useMemo<AuthContextValue>(
    () => ({ hydrated, ...session, setRole, toggleRole, signIn, signOut }),
    [hydrated, session, setRole, toggleRole, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

/** Home route for the active mode. */
export const homeFor = (role: Role) => (role === 'rider' ? '/(rider)/(tabs)/dashboard' : '/(passenger)/(tabs)/home');
