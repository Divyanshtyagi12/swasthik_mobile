import { type Href, Link } from 'expo-router';
import { View } from 'react-native';

import { useAuthUser } from '@/lib/auth/useAuthUser';

function HeaderLink({
  href,
  label,
  className = 'hidden md:flex',
}: {
  href: Href;
  label: string;
  className?: string;
}) {
  return (
    <Link href={href} className={`px-2 py-3 text-sm font-medium text-gray-900 ${className}`}>
      {label}
    </Link>
  );
}

// The website's top navigation. Narrow screens have tabs instead, so they
// only get the login link.
export function HeaderLinks() {
  const { user, loading } = useAuthUser();

  if (loading) {
    return null;
  }

  return (
    <View className="flex-row items-center gap-3 pr-2">
      <HeaderLink href="/partner" label="List your centre" />

      {user ? (
        <>
          <HeaderLink href="/" label="Home" />
          <HeaderLink href="/bookings" label="My Bookings" />
          <HeaderLink href="/records" label="Health Records" />
          <HeaderLink href="/profile" label="Profile" />
        </>
      ) : (
        <HeaderLink href="/login" label="Login" className="" />
      )}
    </View>
  );
}
