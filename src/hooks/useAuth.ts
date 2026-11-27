import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { useCallback, useEffect, useState } from 'react';
import { auth, googleProvider, isFirebaseConfigured } from '../lib/firebase';
import { AuthUser } from '../types/ecommerce';

function mapFirebaseUser(fbUser: User): AuthUser {
  const fallbackName = fbUser.email ? fbUser.email.split('@')[0] : 'Member';
  return {
    uid: fbUser.uid,
    name: fbUser.displayName?.trim() || fallbackName,
    email: fbUser.email?.trim() || '',
    photoURL: fbUser.photoURL ?? null,
  };
}

function formatFirebaseAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';

  switch (code) {
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Incorrect email or password. Please check your credentials and try again.';
    case 'auth/user-not-found':
      return 'No account exists with this email address.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in instead.';
    case 'auth/weak-password':
      return 'Password is too weak. Please choose at least 6 characters.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in window was closed before completing.';
    case 'auth/popup-blocked':
      return 'Sign-in popup was blocked by your browser. Allow popups and try again.';
    case 'auth/operation-not-allowed':
      return 'This sign-in provider is not enabled in Firebase Authentication yet.';
    case 'auth/unauthorized-domain':
      return 'This domain is not authorized in Firebase Auth settings. Add it under Authorized domains.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please wait a moment and try again.';
    default:
      return error instanceof Error
        ? error.message
        : 'Authentication failed. Please try again.';
  }
}

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(!isFirebaseConfigured);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string>('');

  useEffect(() => {
    if (!auth) {
      setAuthReady(true);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      setUser(fbUser ? mapFirebaseUser(fbUser) : null);
      setAuthReady(true);
    });

    return () => unsubscribe();
  }, []);

  const clearAuthError = useCallback(() => {
    setAuthError('');
  }, []);

  const signInWithEmail = useCallback(
    async (email: string, password: string): Promise<AuthUser | null> => {
      if (!auth) {
        setAuthError(
          'Firebase is not configured yet. Add VITE_FIREBASE_* environment variables.'
        );
        return null;
      }

      setAuthError('');
      setIsSubmitting(true);
      try {
        const cred = await signInWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );
        const mapped = mapFirebaseUser(cred.user);
        setUser(mapped);
        return mapped;
      } catch (err) {
        setAuthError(formatFirebaseAuthError(err));
        return null;
      } finally {
        setIsSubmitting(false);
      }
    },
    []
  );

  const signUpWithEmail = useCallback(
    async (
      name: string,
      email: string,
      password: string
    ): Promise<AuthUser | null> => {
      if (!auth) {
        setAuthError(
          'Firebase is not configured yet. Add VITE_FIREBASE_* environment variables.'
        );
        return null;
      }

      setAuthError('');
      setIsSubmitting(true);
      try {
        const cred = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );
        const cleanName = name.trim();
        if (cleanName) {
          await updateProfile(cred.user, { displayName: cleanName });
        }
        const mapped = mapFirebaseUser(cred.user);
        setUser({ ...mapped, name: cleanName || mapped.name });
        return mapped;
      } catch (err) {
        setAuthError(formatFirebaseAuthError(err));
        return null;
      } finally {
        setIsSubmitting(false);
      }
    },
    []
  );

  const signInWithGoogle = useCallback(async (): Promise<AuthUser | null> => {
    if (!auth || !googleProvider) {
      setAuthError(
        'Firebase is not configured yet. Add VITE_FIREBASE_* environment variables.'
      );
      return null;
    }

    setAuthError('');
    setIsSubmitting(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const mapped = mapFirebaseUser(cred.user);
      setUser(mapped);
      return mapped;
    } catch (err) {
      setAuthError(formatFirebaseAuthError(err));
      return null;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    if (!auth) return;
    setAuthError('');
    await firebaseSignOut(auth);
    setUser(null);
  }, []);

  const getIdToken = useCallback(async (): Promise<string | null> => {
    if (!auth?.currentUser) {
      return null;
    }
    return auth.currentUser.getIdToken();
  }, []);

  return {
    user,
    isAuthenticated: user !== null,
    authReady,
    isSubmitting,
    authError,
    clearAuthError,
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    signOut,
    getIdToken,
  };
}
