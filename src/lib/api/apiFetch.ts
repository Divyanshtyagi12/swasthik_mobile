import { apiUrl } from '@/lib/api/apiUrl';

/*
 * fetch() for the Swasthik API. Takes a path such as "/api/shops" and
 * throws the API's error message when the request fails.
 */

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(apiUrl(path), init);

  const result = await response.json().catch(() => null);

  if (!response.ok || !result || result.success === false) {
    throw new Error(result?.message || 'Something went wrong');
  }

  return result as T;
}
