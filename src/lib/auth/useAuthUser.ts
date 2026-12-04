import { useEffect, useState } from 'react';

import { subscribeToAuth } from '@/lib/firebase/auth';
import { AuthUser } from '@/lib/firebase/types';

// Firebase restores the session asynchronously, so `user` is only
// meaningful once `loading` is false.
export function useAuthUser() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(
    () =>
      subscribeToAuth((authUser) => {
        setUser(authUser);
        setLoading(false);
      }),
    []
  );

  return { user, loading };
}
