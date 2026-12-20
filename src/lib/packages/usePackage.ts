import { useEffect, useState } from 'react';

import { apiFetch } from '@/lib/api/apiFetch';
import { PackageDetails, PackageDetailsResponse } from '@/types/package';

/*
 * One package at one centre, for booking it.
 */

export function usePackage(shopId: string, packageId: string) {
  const [data, setData] = useState<PackageDetails | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const load = async () => {
      try {
        const result = await apiFetch<PackageDetailsResponse>(
          `/api/shops/${encodeURIComponent(shopId)}/packages/${encodeURIComponent(packageId)}`,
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

        console.warn('Error fetching package:', error);
        setError('Unable to load this package. The offer may have ended.');
      }

      setLoading(false);
    };

    load();

    return () => controller.abort();
  }, [shopId, packageId, reloadCount]);

  const reload = () => {
    setLoading(true);
    setReloadCount((count) => count + 1);
  };

  return { data, error, loading, reload };
}
