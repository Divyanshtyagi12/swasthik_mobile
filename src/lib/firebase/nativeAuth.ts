import {
  getAuth,
  getIdToken,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithCredential,
  signInWithPhoneNumber,
  signOut,
} from '@react-native-firebase/auth';
import { GoogleSignin, isSuccessResponse } from '@react-native-google-signin/google-signin';

import { GOOGLE_WEB_CLIENT_ID } from '@/lib/firebase/config';
import { AuthUser, OtpConfirmation } from '@/lib/firebase/types';

/*
 * Login on Android and iOS. Import it through auth.ts, because this
 * crashes in Expo Go. auth.web.ts has the same functions for the website,
 * so keep the two in step.
 */

GoogleSignin.configure({ webClientId: GOOGLE_WEB_CLIENT_ID });

export function subscribeToAuth(listener: (user: AuthUser | null) => void) {
  return onAuthStateChanged(getAuth(), (user) =>
    listener(
      user && {
        uid: user.uid,
        displayName: user.displayName,
        getIdToken: () => getIdToken(user),
      }
    )
  );
}

// Does nothing if the user closes the Google account picker.
export async function signInWithGoogle() {
  await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });

  const response = await GoogleSignin.signIn();

  if (!isSuccessResponse(response)) {
    return;
  }

  await signInWithCredential(getAuth(), GoogleAuthProvider.credential(response.data.idToken));
}

export async function sendOtp(phoneNumber: string): Promise<OtpConfirmation> {
  const confirmation = await signInWithPhoneNumber(getAuth(), phoneNumber);

  return {
    confirm: async (code) => {
      await confirmation.confirm(code);
    },
  };
}

export async function logOut() {
  await signOut(getAuth());

  // So the next Google login asks which account to use.
  await GoogleSignin.signOut().catch(() => {});
}
