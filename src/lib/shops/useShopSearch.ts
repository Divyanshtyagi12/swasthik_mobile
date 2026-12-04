import { useEffect, useState } from 'react';

import { apiFetch } from '@/lib/api/apiFetch';
import { Coordinates } from '@/lib/geo/distance';
import { PublicShop, ShopsResponse } from '@/types/publicShop';

interface Results {
  // The search these results are for.
  query: string;
  shops: PublicShop[];
  popular: string[];
}

/*
 * Approved shops matching a search, nearest first when there is a
 * location. Waits until `enabled`, so the saved location can be read
 * before the first request.
 */

export function useShopSearch(query: string, location: Coordinates | null, enabled: boolean) {
  const [results, setResults] = useState<Results | null>(null);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    // Ignore a slow response that arrives after a newer search.
    const controller = new AbortController();

    const params = new URLSearchParams();

    if (query) {
      params.set('q', query);
    }

    if (location) {
      params.set('lat', String(location.latitude));
      params.set('lng', String(location.longitude));
    }

    const fetchShops = async () => {
      try {
        const data = await apiFetch<ShopsResponse>(`/api/shops?${params.toString()}`, {
          signal: controller.signal,
        });

        if (controller.signal.aborted) {
          return;
        }

        setResults({ query, shops: data.shops, popular: data.popular || [] });
        setError('');
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        console.warn('Error fetching shops:', error);
        setError('Unable to load healthcare providers.');
      }

      setRefreshing(false);
    };

    fetchShops();

    return () => controller.abort();
  }, [query, location, enabled, reloadCount]);

  const reload = () => {
    setRefreshing(true);
    setReloadCount((count) => count + 1);
  };

  return { results, error, refreshing, reload };
}
