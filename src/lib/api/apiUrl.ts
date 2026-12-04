import Constants from 'expo-constants';
import { Platform } from 'react-native';

const DEV_API_PORT = 3000;

/*
 * The address of the Next.js API. A phone can't reach the computer's
 * "localhost", so in development use the host the app was loaded from.
 */

function getBaseUrl() {
  const configured = process.env.EXPO_PUBLIC_API_URL;

  if (configured) {
    return configured.replace(/\/+$/, '');
  }

  if (__DEV__) {
    const host =
      Platform.OS === 'web'
        ? window.location.hostname
        : Constants.expoConfig?.hostUri?.split(':')[0];

    return `http://${host || 'localhost'}:${DEV_API_PORT}`;
  }

  throw new Error('EXPO_PUBLIC_API_URL is not set');
}

export function apiUrl(path: string) {
  return `${getBaseUrl()}${path}`;
}
