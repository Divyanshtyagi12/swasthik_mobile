import { Link, usePathname } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, Text, View } from 'react-native';

import { useMenu } from '@/components/layout/menu-provider';
import {
  centreLink,
  COMPARE_PRICES,
  FIND_TESTS,
  HEALTH_RECORDS,
  LOGIN,
  MY_BOOKINGS,
  NavLink,
} from '@/lib/navigation/links';
import { useOnTab } from '@/lib/navigation/useOnTab';

function HeaderLink({ link }: { link: NavLink }) {
  const active = usePathname() === link.href;
  const onTab = useOnTab();

  return (
    <Link
      href={link.href}
      dismissTo={link.tab && !onTab}
      aria-current={active ? 'page' : undefined}
      className={`px-2 py-3 text-sm font-medium ${active ? 'text-blue-700' : 'text-gray-900'}`}>
      {link.label}
    </Link>
  );
}

// The right side of the header: every link on wide screens, and a menu
// button on narrow ones.
export function HeaderLinks() {
  const { user, loading, role, open } = useMenu();

  const links = [
    FIND_TESTS,
    COMPARE_PRICES,
    ...(user ? [MY_BOOKINGS, HEALTH_RECORDS] : []),
    centreLink(role),
  ];

  return (
    <View className="flex-row items-center">
      <View className="hidden flex-row items-center gap-3 pr-2 lg:flex">
        {links.map((link) => (
          <HeaderLink key={link.label} link={link} />
        ))}

        {user ? (
          <Pressable
            role="button"
            aria-haspopup="menu"
            onPress={() => open('account')}
            className="min-h-11 justify-center rounded-lg border border-gray-300 px-4 active:bg-gray-100">
            <Text className="text-sm font-medium text-gray-900">Account ▾</Text>
          </Pressable>
        ) : (
          !loading && <HeaderLink link={LOGIN} />
        )}
      </View>

      <View className="flex-row items-center lg:hidden">
        {!user && !loading && <HeaderLink link={LOGIN} />}

        <Pressable
          role="button"
          accessibilityLabel="Open menu"
          onPress={() => open('all')}
          className="h-11 w-11 items-center justify-center rounded-full active:bg-gray-100">
          <SymbolView
            name={{ ios: 'line.3.horizontal', android: 'menu', web: 'menu' }}
            tintColor="#111827"
            size={24}
          />
        </Pressable>
      </View>
    </View>
  );
}
