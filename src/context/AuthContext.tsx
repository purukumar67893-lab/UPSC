import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase.ts';
import type { UserProfileRecord } from '../types/platform.ts';

interface AuthContextValue {
  firebaseUser: User | null;
  profile: UserProfileRecord | null;
  idToken: string | null;
  isAuthLoading: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  authFetch: (url: string, init?: RequestInit) => Promise<Response>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [idToken, setIdToken] = useState<string | null>(null);
  const [profile, setProfile] = useState<UserProfileRecord | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const syncBackendProfile = useCallback(async (token: string) => {
    try {
      const res = await fetch('/api/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setProfile(data.user ?? null);
      }
    } catch {
      // Ignore silent background sync errors
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        try {
          const token = await user.getIdToken();
          setIdToken(token);
          await syncBackendProfile(token);
        } catch (err) {
          console.error('Failed to get Firebase ID token:', err);
          setIdToken(null);
          setProfile(null);
        }
      } else {
        setIdToken(null);
        setProfile(null);
      }
      setIsAuthLoading(false);
    });
    return () => unsubscribe();
  }, [syncBackendProfile]);

  const signInWithGoogle = async () => {
    setAuthError(null);
    try {
      const cred = await signInWithPopup(auth, googleAuthProvider);
      const token = await cred.user.getIdToken();
      setIdToken(token);
      await syncBackendProfile(token);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Google Sign-In could not be completed.';
      setAuthError(message);
    }
  };

  const logout = async () => {
    await signOut(auth);
    setIdToken(null);
    setProfile(null);
  };

  const refreshProfile = async () => {
    if (!firebaseUser) return;
    const token = await firebaseUser.getIdToken(true);
    setIdToken(token);
    await syncBackendProfile(token);
  };

  const authFetch = useCallback(
    async (url: string, init: RequestInit = {}) => {
      let token = idToken;
      if (firebaseUser) {
        token = await firebaseUser.getIdToken();
        setIdToken(token);
      }
      const headers = new Headers(init.headers);
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      if (init.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      return fetch(url, { ...init, headers });
    },
    [firebaseUser, idToken]
  );

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        profile,
        idToken,
        isAuthLoading,
        authError,
        signInWithGoogle,
        logout,
        refreshProfile,
        authFetch,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
