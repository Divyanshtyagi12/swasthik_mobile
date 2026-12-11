import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

import { apiFetch } from '@/lib/api/apiFetch';
import { Coordinates } from '@/lib/geo/distance';
import { comparePrices, TestPrices } from '@/lib/shops/comparePrices';
import { ShopsResponse } from '@/types/publicShop';

/*
 * The current price of every test at every approved centre. Centres can
 * change prices at any time, so this loads again whenever the screen comes
 * back into view. Waits until `enabled`, so the saved location can be read
 * before the first request.
 */

export function useTestPrices(location: Coordinates | null, enabled: boolean) {
  const [prices, setPrices] = useState<{ tests: TestPrices[]; checkedAt: Date } | null>(null);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  // Only the newest request may change anything.
  const latestRequest = useRef(0);

  const load = useCallback(async () => {
    if (!enabled) {
      return;
    }

    const request = ++latestRequest.current;

    const query = location ? `?lat=${location.latitude}&lng=${location.longitude}` : '';

    let tests: TestPrices[] | null = null;

    try {
      const result = await apiFetch<ShopsResponse>(`/api/shops${query}`);

      tests = comparePrices(result.shops);
    } catch (error) {
      console.warn('Error loading prices:', error);
    }

    if (request !== latestRequest.current) {
      return;
    }

    if (tests) {
      setPrices({ tests, checkedAt: new Date() });
      setError('');
    } else {
      setError('Unable to load the latest prices.');
    }

    setRefreshing(false);
  }, [location, enabled]);

  useFocusEffect(
    useCallback(() => {
      load();

      return () => {
        latestRequest.current++;
      };
    }, [load])
  );

  const reload = () => {
    setRefreshing(true);
    load();
  };

  return { prices, error, refreshing, reload };
}
