import { isRunningInExpoGo } from 'expo';

/*
 * Login on Android and iOS. The website uses auth.web.ts instead.
 *
 * Uses require() because an import would load the native Firebase code in
 * Expo Go too, where it doesn't exist and crashes every screen.
 */

/* eslint-disable @typescript-eslint/no-require-imports */
const auth: typeof import('./nativeAuth') = isRunningInExpoGo()
  ? require('./expoGoAuth')
  : require('./nativeAuth');
/* eslint-enable @typescript-eslint/no-require-imports */

export const { subscribeToAuth, signInWithGoogle, sendOtp, logOut } = auth;
