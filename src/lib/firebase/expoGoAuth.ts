import { AuthUser, OtpConfirmation } from '@/lib/firebase/types';

/*
 * Stands in for nativeAuth.ts in Expo Go, which doesn't include the native
 * Firebase code. Nobody is ever logged in, and the rest of the app works.
 */

// authErrorMessage.ts has the message for this code.
const unavailable = () =>
  Object.assign(new Error('Login is not available in Expo Go'), { code: 'expo-go' });

export function subscribeToAuth(listener: (user: AuthUser | null) => void) {
  const timer = setTimeout(() => listener(null));

  return () => clearTimeout(timer);
}

export async function signInWithGoogle(): Promise<void> {
  throw unavailable();
}

export async function sendOtp(_phoneNumber: string): Promise<OtpConfirmation> {
  throw unavailable();
}

export async function logOut() {}
