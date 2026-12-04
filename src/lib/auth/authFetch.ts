import { apiFetch } from '@/lib/api/apiFetch';
import { AuthUser } from '@/lib/firebase/types';

/*
 * apiFetch() that sends the user's Firebase token.
 */

export async function authFetch<T = Record<string, unknown>>(
  user: AuthUser,
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const headers = new Headers(init.headers);

  headers.set('Authorization', `Bearer ${await user.getIdToken()}`);

  // FormData sets its own multipart Content-Type.
  if (init.body && !(init.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  return apiFetch<T>(path, { ...init, headers });
}
