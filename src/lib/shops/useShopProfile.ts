import { useEffect, useState } from 'react';

import { apiFetch } from '@/lib/api/apiFetch';
import { ShopProfile, ShopProfileResponse } from '@/types/publicShop';

/*
 * One centre and the tests it offers, for its profile page.
 */

export function useShopProfile(shopId: string) {
  const [shop, setShop] = useState<ShopProfile | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const load = async () => {
      try {
        const result = await apiFetch<ShopProfileResponse>(
          `/api/shops/${encodeURIComponent(shopId)}`,
          { signal: controller.signal }
        );

        if (controller.signal.aborted) {
          return;
        }

        setShop(result.shop);
        setError('');
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        console.warn('Error fetching centre:', error);
        setError('Unable to load this centre. It may no longer be listed.');
      }

      setLoading(false);
    };

    load();

    return () => controller.abort();
  }, [shopId, reloadCount]);

  const reload = () => {
    setLoading(true);
    setReloadCount((count) => count + 1);
  };

  return { shop, error, loading, reload };
}
