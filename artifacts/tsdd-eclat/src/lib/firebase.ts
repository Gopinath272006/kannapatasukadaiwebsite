// src/lib/firebase.ts
import { initializeApp, getApps, getApp } from 'firebase/app';
import { initializeAppCheck, ReCaptchaV3Provider } from 'firebase/app-check';
import { getFirestore, serverTimestamp } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

/**
 * Vite env vars must be prefixed with VITE_...
 * Put these in .env at project root (artifacts/tsdd-kannan pattasu kadai/.env).
 */
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Check if all required config is present and not empty
const isConfigValid = !!(
  firebaseConfig.apiKey &&
  firebaseConfig.authDomain &&
  firebaseConfig.projectId &&
  firebaseConfig.storageBucket &&
  firebaseConfig.messagingSenderId &&
  firebaseConfig.appId
);

let app: any = null;

if (isConfigValid) {
  try {
    if (!getApps().length) {
      app = initializeApp(firebaseConfig);
      console.log('Firebase app initialized successfully');
    } else {
      app = getApp();
    }

    // App Check attests that requests come from this app on an approved domain.
    // When App Check is enforced in the Firebase console, backend access is
    // rejected for clients that cannot produce a valid token.
    const appCheckSiteKey = import.meta.env.VITE_APPCHECK_RECAPTCHA_KEY;
    if (app && appCheckSiteKey) {
      try {
        initializeAppCheck(app, {
          provider: new ReCaptchaV3Provider(appCheckSiteKey),
          isTokenAutoRefreshEnabled: true,
        });
      } catch (appCheckError) {
        console.error('Failed to initialize App Check:', appCheckError);
      }
    }
  } catch (error) {
    console.error('Failed to initialize Firebase app:', error);
    app = null;
  }
} else {
  console.warn('Firebase configuration is incomplete. Please check your environment variables.');
}

// Firestore & Storage - only initialize if app exists
export const db = app ? getFirestore(app) : null;

// Auth (exported)
export const auth = app ? getAuth(app) : null;

// Google provider helper (exported)
export const googleProvider = app ? new GoogleAuthProvider() : null;

// serverTimestamp helper (exported)
export const fsServerTimestamp = serverTimestamp;

// Safe accessor that callers should use when they need a Firestore instance.
export function getDB() {
  if (!app) {
    throw new Error('Firebase not initialized. Check VITE_FIREBASE_* environment variables.');
  }
  return getFirestore(app);
}



// default export (optional)
export default app;
