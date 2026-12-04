const MESSAGES: Record<string, string> = {
  'auth/invalid-phone-number': 'Please enter a valid phone number.',
  'auth/missing-phone-number': 'Please enter your phone number.',
  'auth/too-many-requests': 'Too many attempts. Please try again later.',
  'auth/quota-exceeded': 'OTP limit reached. Please try again later.',
  'auth/invalid-verification-code': 'Incorrect OTP. Please try again.',
  'auth/code-expired': 'This OTP has expired. Please request a new one.',
  'auth/session-expired': 'This OTP has expired. Please request a new one.',
  'auth/captcha-check-failed': 'reCAPTCHA check failed. Please try again.',
  'auth/operation-not-allowed': 'This login method is not enabled for this app.',
  'auth/billing-not-enabled': 'SMS is not enabled for this app.',
  'auth/unauthorized-domain': 'This website is not authorized for login.',
  'auth/popup-blocked': 'Please allow popups to continue with Google.',
  'auth/network-request-failed': 'No internet connection. Please try again.',
  'auth/account-exists-with-different-credential':
    'This email is already registered with a different login method.',
  // From expoGoAuth.ts.
  'expo-go': 'Login does not work in Expo Go. Use the full Swasthik app or the website.',
  // Google Sign-In on Android.
  PLAY_SERVICES_NOT_AVAILABLE: 'Google Play services is needed to continue with Google.',
};

export function authErrorMessage(error: unknown, fallback: string) {
  const code = (error as { code?: unknown } | null)?.code;

  return code ? MESSAGES[String(code)] || `${fallback} (${code})` : fallback;
}
