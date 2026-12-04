// Only paths inside the app, so a login link can't send people elsewhere.
export function safeRedirect(next: string | string[] | undefined) {
  return typeof next === 'string' &&
    next.startsWith('/') &&
    !next.startsWith('//') &&
    !next.startsWith('/\\')
    ? next
    : '/';
}
