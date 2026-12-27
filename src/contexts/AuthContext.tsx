import {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  User,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  Timestamp,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import {
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isAdminEmail,
} from '../firebase';
import { UserProfile, UserRole } from '../types/learning';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  role: UserRole;
  isAdmin: boolean;
  authReady: boolean;
  registerWithEmail: (
    name: string,
    email: string,
    password: string,
  ) => Promise<UserRole>;
  loginWithEmail: (email: string, password: string) => Promise<UserRole>;
  loginWithGoogle: () => Promise<UserRole>;
  logout: () => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  refreshProfile: () => Promise<UserProfile | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function formatTs(value: unknown): string {
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (typeof value === 'string') return value;
  return new Date().toISOString();
}

async function resolveAdminMarker(firebaseUser: User): Promise<boolean> {
  if (isAdminEmail(firebaseUser.email, firebaseUser.emailVerified)) {
    return true;
  }
  if (!firebaseUser.emailVerified) {
    return false;
  }
  try {
    const marker = await getDoc(doc(db, 'admins', firebaseUser.uid));
    return marker.exists();
  } catch {
    return false;
  }
}

async function syncUserProfile(
  firebaseUser: User,
  overrideName?: string,
): Promise<UserProfile> {
  const userRef = doc(db, 'users', firebaseUser.uid);
  const path = `users/${firebaseUser.uid}`;
  const isMarkerAdmin = await resolveAdminMarker(firebaseUser);
  const effectiveRole: UserRole = isMarkerAdmin ? 'ADMIN' : 'USER';

  let snap;
  try {
    snap = await getDoc(userRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  if (snap.exists()) {
    const data = snap.data();
    const storedRole: UserRole = data.role === 'ADMIN' && isMarkerAdmin ? 'ADMIN' : 'USER';
    return {
      uid: String(data.uid ?? firebaseUser.uid),
      name: String(data.name ?? firebaseUser.displayName ?? 'Pengguna LearnSpace'),
      email: String(data.email ?? firebaseUser.email ?? ''),
      role: storedRole,
      createdAt: formatTs(data.createdAt),
    };
  }

  const safeName = (
    overrideName?.trim() ||
    firebaseUser.displayName?.trim() ||
    firebaseUser.email?.split('@')[0] ||
    'Pengguna'
  ).slice(0, 80);

  const email = (firebaseUser.email ?? '').slice(0, 160);
  // Self-registration strictly creates role: USER unless already verified admin marker
  const roleToCreate: UserRole = effectiveRole;

  try {
    await setDoc(userRef, {
      uid: firebaseUser.uid,
      name: safeName.length >= 2 ? safeName : 'Pengguna',
      email,
      role: roleToCreate,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return {
    uid: firebaseUser.uid,
    name: safeName.length >= 2 ? safeName : 'Pengguna',
    email,
    role: roleToCreate,
    createdAt: new Date().toISOString(),
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const loadProfileSafe = useCallback(
    async (firebaseUser: User, overrideName?: string): Promise<UserProfile> => {
      try {
        const synced = await syncUserProfile(firebaseUser, overrideName);
        setProfile(synced);
        return synced;
      } catch {
        const fallbackAdmin = isAdminEmail(
          firebaseUser.email,
          firebaseUser.emailVerified,
        );
        const fallback: UserProfile = {
          uid: firebaseUser.uid,
          name: (
            overrideName?.trim() ||
            firebaseUser.displayName?.trim() ||
            firebaseUser.email?.split('@')[0] ||
            'Pengguna'
          ).slice(0, 80),
          email: firebaseUser.email ?? '',
          role: fallbackAdmin ? 'ADMIN' : 'USER',
          createdAt: new Date().toISOString(),
        };
        setProfile(fallback);
        return fallback;
      }
    },
    [],
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        await loadProfileSafe(nextUser);
      } else {
        setProfile(null);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, [loadProfileSafe]);

  const registerWithEmail = useCallback(
    async (name: string, email: string, password: string): Promise<UserRole> => {
      const credential = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password,
      );
      const cleanName = name.trim().slice(0, 80);
      await updateProfile(credential.user, { displayName: cleanName });
      try {
        await sendEmailVerification(credential.user);
      } catch {
        // Verification email failure shouldn't block account creation
      }
      setUser(credential.user);
      const synced = await loadProfileSafe(credential.user, cleanName);
      return synced.role;
    },
    [loadProfileSafe],
  );

  const loginWithEmail = useCallback(
    async (email: string, password: string): Promise<UserRole> => {
      const credential = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password,
      );
      setUser(credential.user);
      const synced = await loadProfileSafe(credential.user);
      return synced.role;
    },
    [loadProfileSafe],
  );

  const loginWithGoogle = useCallback(async (): Promise<UserRole> => {
    const credential = await signInWithPopup(auth, googleProvider);
    setUser(credential.user);
    const synced = await loadProfileSafe(credential.user);
    return synced.role;
  }, [loadProfileSafe]);

  const logout = useCallback(async () => {
    await signOut(auth);
    setUser(null);
    setProfile(null);
  }, []);

  const resendVerificationEmail = useCallback(async () => {
    if (!auth.currentUser) return;
    await sendEmailVerification(auth.currentUser);
  }, []);

  const refreshProfile = useCallback(async (): Promise<UserProfile | null> => {
    if (!auth.currentUser) return null;
    await auth.currentUser.reload();
    setUser(auth.currentUser);
    return loadProfileSafe(auth.currentUser);
  }, [loadProfileSafe]);

  const isAdmin = Boolean(
    user &&
      user.emailVerified &&
      (isAdminEmail(user.email, user.emailVerified) || profile?.role === 'ADMIN'),
  );
  const role: UserRole = isAdmin ? 'ADMIN' : 'USER';

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      role,
      isAdmin,
      authReady,
      registerWithEmail,
      loginWithEmail,
      loginWithGoogle,
      logout,
      resendVerificationEmail,
      refreshProfile,
    }),
    [
      authReady,
      isAdmin,
      loginWithEmail,
      loginWithGoogle,
      logout,
      profile,
      refreshProfile,
      registerWithEmail,
      resendVerificationEmail,
      role,
      user,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider');
  }
  return ctx;
}
