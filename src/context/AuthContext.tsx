import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut as firebaseSignOut, type User } from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase';

interface AuthContextValue {
  user: User | null;
  idToken: string | null;
  loading: boolean;
  sandboxMode: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  enterSandboxMode: () => void;
  exitAdminSession: () => Promise<void>;
  refreshToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  idToken: null,
  loading: true,
  sandboxMode: false,
  authError: null,
  signInWithGoogle: async () => {},
  enterSandboxMode: () => {},
  exitAdminSession: async () => {},
  refreshToken: async () => null,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [idToken, setIdToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [sandboxMode, setSandboxMode] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        try {
          const token = await nextUser.getIdToken();
          setIdToken(token);
          setSandboxMode(false);
          setAuthError(null);
        } catch {
          setIdToken(null);
        }
      } else {
        setIdToken(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async () => {
    setAuthError(null);
    try {
      const result = await signInWithPopup(auth, googleAuthProvider);
      const token = await result.user.getIdToken();
      setIdToken(token);
      setSandboxMode(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to complete Google Sign-In.';
      setAuthError(msg);
    }
  };

  const enterSandboxMode = () => {
    setAuthError(null);
    setSandboxMode(true);
  };

  const exitAdminSession = async () => {
    setSandboxMode(false);
    if (user) {
      await firebaseSignOut(auth);
      setIdToken(null);
    }
  };

  const refreshToken = async () => {
    if (!auth.currentUser) return null;
    const token = await auth.currentUser.getIdToken(true);
    setIdToken(token);
    return token;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        idToken,
        loading,
        sandboxMode,
        authError,
        signInWithGoogle,
        enterSandboxMode,
        exitAdminSession,
        refreshToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
