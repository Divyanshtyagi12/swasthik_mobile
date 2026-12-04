import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

import { authFetch } from '@/lib/auth/authFetch';
import { errorMessage } from '@/lib/errorMessage';
import { AuthUser } from '@/lib/firebase/types';

/*
 * Loads a protected API path, and again whenever the screen comes back
 * into view, so a tab that stays open doesn't show old data. Waits while
 * there is no user.
 */

export function useAuthData<T>(user: AuthUser | null, path: string) {
  // What the data is for, so another account or path never shows it.
  const key = user ? `${user.uid} ${path}` : null;

  const [loaded, setLoaded] = useState<{ key: string; data: T } | null>(null);
  const [failed, setFailed] = useState<{ key: string; message: string } | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Only the newest request may change anything.
  const latestRequest = useRef(0);

  const load = useCallback(async () => {
    if (!user || !key) {
      return;
    }

    const request = ++latestRequest.current;

    let data: T | null = null;
    let message = '';

    try {
      data = await authFetch<T>(user, path);
    } catch (error) {
      message = errorMessage(error);
    }

    if (request !== latestRequest.current) {
      return;
    }

    if (data) {
      setLoaded({ key, data });
      setFailed(null);
    } else {
      setFailed({ key, message });
    }

    setRefreshing(false);
  }, [user, key, path]);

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

  const setData = (update: (data: T) => T) =>
    setLoaded((current) => current && { ...current, data: update(current.data) });

  return {
    data: loaded && loaded.key === key ? loaded.data : null,
    error: failed && failed.key === key ? failed.message : '',
    refreshing,
    reload,
    setData,
  };
}
