import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  signInWithPopup,
  signOut,
} from 'firebase/auth';

import { firebaseWebConfig } from '@/lib/firebase/config';
import { AuthUser, OtpConfirmation } from '@/lib/firebase/types';

/*
 * Login on the website. auth.ts has the same functions for Android and
 * iOS, so keep the two in step.
 */

// Created on first use, so nothing runs while a page is rendered on the server.
const webAuth = () => getAuth(getApps().length > 0 ? getApp() : initializeApp(firebaseWebConfig));

// The user closed the Google popup, so there is nothing to report.
const IGNORED_POPUP_ERRORS = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request'];

export function subscribeToAuth(listener: (user: AuthUser | null) => void) {
  return onAuthStateChanged(webAuth(), (user) =>
    listener(
      user && {
        uid: user.uid,
        displayName: user.displayName,
        getIdToken: () => user.getIdToken(),
      }
    )
  );
}

export async function signInWithGoogle() {
  try {
    await signInWithPopup(webAuth(), new GoogleAuthProvider());
  } catch (error) {
    if (!IGNORED_POPUP_ERRORS.includes((error as { code?: string }).code ?? '')) {
      throw error;
    }
  }
}

export async function sendOtp(phoneNumber: string): Promise<OtpConfirmation> {
  // A verifier is single use, so every attempt gets a new one. It stays
  // invisible unless Google wants the user to solve a challenge.
  const container = document.createElement('div');
  document.body.appendChild(container);

  const verifier = new RecaptchaVerifier(webAuth(), container, { size: 'invisible' });

  try {
    const confirmation = await signInWithPhoneNumber(webAuth(), phoneNumber, verifier);

    return {
      confirm: async (code) => {
        await confirmation.confirm(code);
      },
    };
  } finally {
    verifier.clear();
    container.remove();
  }
}

export async function logOut() {
  await signOut(webAuth());
}
