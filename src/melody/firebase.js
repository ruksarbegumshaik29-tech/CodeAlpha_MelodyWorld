// MELODY WORLD — Firebase Auth & Firestore SDK Initialization + Structured Error Handling

import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  browserLocalPersistence,
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

// Keep user sessions active across page refreshes
setPersistence(auth, browserLocalPersistence).catch(() => {});

// Startup Firestore connectivity check
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
testConnection();

export const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
};

export function handleFirestoreError(error, operationType, path) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function mapAuthError(error) {
  const code = error?.code || '';
  switch (code) {
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in instead.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/weak-password':
      return 'Password is too weak. Use at least 8 characters with letters and numbers.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
    case 'auth/invalid-login-credentials':
      return 'Incorrect email or password. Check your details or reset your password.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Contact support for help.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Google Sign-In was closed before completing.';
    case 'auth/popup-blocked':
      return 'Pop-up was blocked by your browser. Please allow pop-ups and try again.';
    case 'auth/account-exists-with-different-credential':
      return 'An account already exists with this email using a different sign-in method.';
    case 'auth/requires-recent-login':
      return 'Please sign out and sign in again to complete this security-sensitive change.';
    case 'auth/operation-not-allowed':
      return 'This sign-in method is not enabled in the Firebase Console for this project.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection.';
    default:
      return error?.message || 'Authentication failed. Please try again.';
  }
}

export function validatePasswordStrength(password) {
  const pwd = String(password || '');
  if (pwd.length < 8) {
    return { valid: false, message: 'Password must be at least 8 characters long.' };
  }
  if (pwd.length > 128) {
    return { valid: false, message: 'Password must be 128 characters or fewer.' };
  }
  if (!/[a-zA-Z]/.test(pwd) || !/[0-9]/.test(pwd)) {
    return { valid: false, message: 'Password must include at least one letter and one number.' };
  }
  return { valid: true, message: '' };
}

export async function signUpWithEmail({ name, email, password, confirmPassword }) {
  const cleanName = (name || '').trim();
  const cleanEmail = (email || '').trim().toLowerCase();

  if (cleanName.length < 2 || cleanName.length > 100) {
    return { ok: false, error: 'Please enter your full name (2 to 100 characters).' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }
  const strength = validatePasswordStrength(password);
  if (!strength.valid) {
    return { ok: false, error: strength.message };
  }
  if (password !== confirmPassword) {
    return { ok: false, error: 'Passwords do not match. Please confirm your password.' };
  }

  try {
    const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
    await updateProfile(cred.user, { displayName: cleanName });
    let verificationSent = false;
    try {
      await sendEmailVerification(cred.user);
      verificationSent = true;
    } catch {
      verificationSent = false;
    }
    return {
      ok: true,
      user: cred.user,
      verificationSent,
      message: verificationSent
        ? `Account created! We sent a verification link to ${cleanEmail}.`
        : `Account created for ${cleanEmail}. Click "Resend Verification Email" below to verify your inbox.`,
    };
  } catch (error) {
    return { ok: false, error: mapAuthError(error) };
  }
}

export async function loginWithEmail({ email, password }) {
  const cleanEmail = (email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }
  if (!password) {
    return { ok: false, error: 'Please enter your password.' };
  }

  try {
    const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
    return { ok: true, user: cred.user };
  } catch (error) {
    return { ok: false, error: mapAuthError(error) };
  }
}

export async function loginWithGoogle() {
  try {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const cred = await signInWithPopup(auth, provider);
    return { ok: true, user: cred.user };
  } catch (error) {
    return { ok: false, error: mapAuthError(error) };
  }
}

export async function sendResetPasswordEmail(email) {
  const cleanEmail = (email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { ok: false, error: 'Enter a valid email address to receive a password reset link.' };
  }
  try {
    await sendPasswordResetEmail(auth, cleanEmail);
    return {
      ok: true,
      message: `Password reset email sent to ${cleanEmail}. Check your inbox or spam folder.`,
    };
  } catch (error) {
    return { ok: false, error: mapAuthError(error) };
  }
}

export async function resendVerificationEmail() {
  if (!auth.currentUser) {
    return { ok: false, error: 'No active account found.' };
  }
  try {
    await sendEmailVerification(auth.currentUser);
    return {
      ok: true,
      message: `Verification email resent to ${auth.currentUser.email}.`,
    };
  } catch (error) {
    return { ok: false, error: mapAuthError(error) };
  }
}

export async function reloadVerifiedUser() {
  if (!auth.currentUser) {
    return { ok: false, verified: false, error: 'No active session.' };
  }
  try {
    await auth.currentUser.reload();
    await auth.currentUser.getIdToken(true);
    return {
      ok: true,
      verified: Boolean(auth.currentUser.emailVerified),
      user: auth.currentUser,
    };
  } catch (error) {
    return { ok: false, verified: false, error: mapAuthError(error) };
  }
}

export async function updateFirebaseAuthProfile({ name, photoURL }) {
  if (!auth.currentUser) return { ok: false, error: 'Not signed in.' };
  try {
    await updateProfile(auth.currentUser, {
      displayName: name,
      photoURL: photoURL || null,
    });
    return { ok: true, user: auth.currentUser };
  } catch (error) {
    return { ok: false, error: mapAuthError(error) };
  }
}

export async function logoutFirebase() {
  await signOut(auth);
}

export function subscribeToAuth(callback) {
  return onAuthStateChanged(auth, callback);
}
