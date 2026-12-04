import { useEffect, useState } from 'react';

import { apiFetch } from '@/lib/api/apiFetch';
import { ShopServiceDetails, ShopServiceResponse } from '@/types/publicShop';

/*
 * One test at one centre, with its price.
 */

export function useShopService(shopId: string, serviceId: string) {
  const [data, setData] = useState<ShopServiceDetails | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const load = async () => {
      try {
        const result = await apiFetch<ShopServiceResponse>(
          `/api/shops/${encodeURIComponent(shopId)}/services/${encodeURIComponent(serviceId)}`,
          { signal: controller.signal }
        );

        if (controller.signal.aborted) {
          return;
        }

        setData(result.data);
        setError('');
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        console.warn('Error fetching test details:', error);
        setError('Unable to load this test. It may no longer be available.');
      }

      setLoading(false);
    };

    load();

    return () => controller.abort();
  }, [shopId, serviceId, reloadCount]);

  const reload = () => {
    setLoading(true);
    setReloadCount((count) => count + 1);
  };

  return { data, error, loading, reload };
}
