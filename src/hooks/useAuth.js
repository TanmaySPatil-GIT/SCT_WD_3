import { useState, useEffect, useCallback } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signInAnonymously,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { auth } from '../config/firebase';

/**
 * Maps raw Firebase auth error codes to friendly display messages.
 */
export function getFriendlyAuthErrorMessage(error) {
  if (!error) return null;
  const code = error.code || '';
  const message = error.message || '';

  switch (code) {
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Invalid email or password. Please try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email address already exists.';
    case 'auth/weak-password':
      return 'Password is too weak. Please use at least 6 characters.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before completing.';
    case 'auth/popup-blocked':
      return 'Google sign-in popup was blocked by your browser. Please allow popups.';
    case 'auth/operation-not-allowed':
      return 'This sign-in method is not enabled in Firebase Console.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection.';
    case 'auth/too-many-requests':
      return 'Too many unsuccessful attempts. Please try again later.';
    default:
      if (message.includes('password')) return 'Password issue. Min 6 characters required.';
      if (message.includes('email')) return 'Invalid email format provided.';
      return 'Authentication failed. Please check your details and try again.';
  }
}

export function useAuth() {
  const [user, setUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  // Monitor persistent authentication state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (currentUser) => {
        setUser(currentUser);
        setIsAuthLoading(false);
      },
      (err) => {
        console.error("Auth state change error:", err);
        setAuthError(getFriendlyAuthErrorMessage(err));
        setIsAuthLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // Compute clean display name
  const getDisplayName = useCallback(() => {
    if (!user) return 'Guest';
    if (user.isAnonymous) return 'Guest';
    if (user.displayName) return user.displayName;
    if (user.email) return user.email.split('@')[0];
    return 'Guest';
  }, [user]);

  const displayName = getDisplayName();
  const isGuest = Boolean(user && user.isAnonymous);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  // Sign up with Email + Password
  const signUpWithEmail = useCallback(async (email, password, confirmPassword, name) => {
    setAuthError(null);
    const cleanEmail = (email || '').trim();

    if (!cleanEmail || !cleanEmail.includes('@')) {
      setAuthError('Please enter a valid email address.');
      return false;
    }
    if (!password || password.length < 6) {
      setAuthError('Password must be at least 6 characters long.');
      return false;
    }
    if (password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return false;
    }

    try {
      const userCred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
      const chosenName = (name || '').trim() || cleanEmail.split('@')[0];
      await updateProfile(userCred.user, { displayName: chosenName });
      setUser({ ...userCred.user, displayName: chosenName });
      return true;
    } catch (err) {
      console.error("Sign up error:", err);
      setAuthError(getFriendlyAuthErrorMessage(err));
      return false;
    }
  }, []);

  // Sign in with Email + Password
  const signInWithEmail = useCallback(async (email, password) => {
    setAuthError(null);
    const cleanEmail = (email || '').trim();

    if (!cleanEmail) {
      setAuthError('Please enter your email address.');
      return false;
    }
    if (!password) {
      setAuthError('Please enter your password.');
      return false;
    }

    try {
      await signInWithEmailAndPassword(auth, cleanEmail, password);
      return true;
    } catch (err) {
      console.error("Sign in error:", err);
      setAuthError(getFriendlyAuthErrorMessage(err));
      return false;
    }
  }, []);

  // Sign in with Google
  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      return true;
    } catch (err) {
      console.error("Google sign-in error:", err);
      setAuthError(getFriendlyAuthErrorMessage(err));
      return false;
    }
  }, []);

  // Sign in as Guest (Anonymous)
  const signInAsGuest = useCallback(async () => {
    setAuthError(null);
    try {
      await signInAnonymously(auth);
      return true;
    } catch (err) {
      console.error("Guest sign-in error:", err);
      setAuthError(getFriendlyAuthErrorMessage(err));
      return false;
    }
  }, []);

  // Logout
  const logout = useCallback(async () => {
    setAuthError(null);
    try {
      await signOut(auth);
      setUser(null);
      return true;
    } catch (err) {
      console.error("Sign out error:", err);
      setAuthError("Failed to sign out. Please try again.");
      return false;
    }
  }, []);

  return {
    user,
    displayName,
    isAuthLoading,
    authError,
    isGuest,
    signUpWithEmail,
    signInWithEmail,
    signInWithGoogle,
    signInAsGuest,
    logout,
    clearAuthError,
  };
}
