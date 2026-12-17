// src/context/AuthContext.tsx — Firebase auth state management
import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, googleProvider, db } from '@/lib/firebase';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, pass: string) => Promise<void>;
  signUpWithEmail: (name: string, email: string, pass: string) => Promise<void>;
  logout: () => Promise<void>;
  error: string | null;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/** Persist / update user document in the "users" Firestore collection */
async function upsertUserDoc(user: User) {
  if (!db) return;
  try {
    const userRef = doc(db, 'users', user.uid);
    await setDoc(
      userRef,
      {
        uid: user.uid,
        displayName: user.displayName,
        email: user.email,
        photoURL: user.photoURL,
        lastLoginAt: serverTimestamp(),
      },
      { merge: true } // creates doc on first login, updates lastLoginAt on repeat logins
    );
  } catch (err) {
    console.error('Failed to upsert user document:', err);
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => setError(null), []);

  // Listen for auth state changes (persists across page refreshes)
  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = useCallback(async () => {
    if (!auth || !googleProvider) {
      setError('Firebase authentication is not configured.');
      return;
    }

    setError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      await upsertUserDoc(result.user);
    } catch (err: any) {
      if (err.code === 'auth/popup-closed-by-user') return;
      if (err.code === 'auth/popup-blocked') {
        setError('Pop-up was blocked by your browser. Please allow pop-ups for this site.');
        return;
      }
      if (err.code === 'auth/network-request-failed') {
        setError('Network error. Please check your internet connection and try again.');
        return;
      }
      if (err.code === 'auth/cancelled-popup-request') return;
      console.error('Google sign-in error:', err);
      setError(err.message || 'Sign-in failed. Please try again.');
    }
  }, []);

  const signInWithEmail = useCallback(async (email: string, pass: string) => {
    if (!auth) return;
    setError(null);
    try {
      const result = await signInWithEmailAndPassword(auth, email, pass);
      await upsertUserDoc(result.user);
    } catch (err: any) {
      console.error('Email sign-in error:', err);
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        setError('Invalid email or password.');
      } else {
        setError(err.message || 'Sign-in failed. Please try again.');
      }
      throw err;
    }
  }, []);

  const signUpWithEmail = useCallback(async (name: string, email: string, pass: string) => {
    if (!auth) return;
    setError(null);
    try {
      const result = await createUserWithEmailAndPassword(auth, email, pass);
      if (auth.currentUser) {
        await updateProfile(auth.currentUser, { displayName: name });
        // Force refresh user state so the new display name is captured immediately
        setUser({ ...auth.currentUser });
      }
      await upsertUserDoc(result.user);
    } catch (err: any) {
      console.error('Email sign-up error:', err);
      if (err.code === 'auth/email-already-in-use') {
        setError('An account with this email already exists.');
      } else if (err.code === 'auth/weak-password') {
        setError('Password should be at least 6 characters.');
      } else {
        setError(err.message || 'Sign-up failed. Please try again.');
      }
      throw err;
    }
  }, []);

  const logout = useCallback(async () => {
    if (!auth) return;
    setError(null);
    try {
      await signOut(auth);
    } catch (err: any) {
      console.error('Logout error:', err);
      setError(err.message || 'Logout failed. Please try again.');
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        logout,
        error,
        clearError
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
