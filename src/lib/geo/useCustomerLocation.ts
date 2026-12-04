import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useSyncExternalStore } from 'react';

import { errorMessage } from '@/lib/errorMessage';
import { Coordinates, isValidCoordinates } from '@/lib/geo/distance';
import { findPosition } from '@/lib/geo/findPosition';

/*
 * The customer's location, remembered on this device only. Rounded to
 * about 100 m: close enough for "2.4 km away", without keeping a precise
 * position around.
 */

const STORAGE_KEY = 'swasthik:location';

interface Store {
  // False until the saved location has been read from storage.
  ready: boolean;
  location: Coordinates | null;
}

const INITIAL: Store = { ready: false, location: null };

let store = INITIAL;
let loadStarted = false;

const listeners = new Set<() => void>();

function setStore(location: Coordinates | null) {
  store = { ready: true, location };
  listeners.forEach((listener) => listener());
}

function parse(raw: string | null): Coordinates | null {
  try {
    const value = raw ? JSON.parse(raw) : null;

    return value && isValidCoordinates(value.latitude, value.longitude)
      ? { latitude: value.latitude, longitude: value.longitude }
      : null;
  } catch {
    return null;
  }
}

async function load() {
  const raw = await AsyncStorage.getItem(STORAGE_KEY).catch(() => null);

  // A location found while this was loading is newer.
  if (!store.ready) {
    setStore(parse(raw));
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  if (!loadStarted) {
    loadStarted = true;
    load();
  }

  return () => {
    listeners.delete(listener);
  };
}

const round = (value: number) => Math.round(value * 1000) / 1000;

export function useCustomerLocation() {
  const { ready, location } = useSyncExternalStore(
    subscribe,
    () => store,
    () => INITIAL
  );

  const [locating, setLocating] = useState(false);
  const [error, setError] = useState('');

  const locate = async () => {
    setLocating(true);
    setError('');

    try {
      // A city-level fix is enough.
      const coords = await findPosition({ precise: false });

      const found = {
        latitude: round(coords.latitude),
        longitude: round(coords.longitude),
      };

      setStore(found);
      // Still usable for this session if it can't be saved.
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(found)).catch(() => {});
    } catch (error) {
      setError(errorMessage(error, "Your location couldn't be found."));
    }

    setLocating(false);
  };

  const clear = () => {
    setError('');
    setStore(null);
    AsyncStorage.removeItem(STORAGE_KEY).catch(() => {});
  };

  return { ready, location, locating, error, locate, clear };
}
