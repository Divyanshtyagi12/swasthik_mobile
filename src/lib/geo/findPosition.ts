import * as Location from 'expo-location';
import { Platform } from 'react-native';

const TIMEOUT_MS = 15_000;

const PERMISSION_ERROR = Platform.select({
  web: 'Location permission is turned off. Allow it for this site in your browser settings.',
  default: 'Location permission is turned off. Allow it for this app in your phone settings.',
});

/*
 * Where the device is now, asking for permission if needed. Throws a
 * message to show the user.
 */

export async function findPosition({ precise }: { precise: boolean }) {
  const { granted } = await Location.requestForegroundPermissionsAsync();

  if (!granted) {
    throw new Error(PERMISSION_ERROR);
  }

  let timer: ReturnType<typeof setTimeout> | undefined;

  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () => reject(new Error('Finding your location took too long. Please try again.')),
      TIMEOUT_MS
    );
  });

  const withGps = () => Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });

  // Without GPS a fix arrives much faster. It fails on phones with Wi-Fi and
  // mobile network location off, so then use GPS.
  const position = (
    precise
      ? withGps()
      : Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }).catch(withGps)
  ).catch(() => {
    throw new Error(
      "Your location couldn't be found. Check that location is turned on, then try again."
    );
  });

  try {
    return (await Promise.race([position, timeout])).coords;
  } finally {
    clearTimeout(timer);
  }
}
