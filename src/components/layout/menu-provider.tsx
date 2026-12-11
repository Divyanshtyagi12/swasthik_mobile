import { router } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Logo } from '@/components/layout/logo';
import { authFetch } from '@/lib/auth/authFetch';
import { useAuthUser } from '@/lib/auth/useAuthUser';
import { logOut } from '@/lib/firebase/auth';
import { AuthUser } from '@/lib/firebase/types';
import { accountLinks, FIND_TESTS, menuSections, NavLink } from '@/lib/navigation/links';
import { useOnTab } from '@/lib/navigation/useOnTab';
import { UserProfile } from '@/types/user';

type OpenMenu = 'all' | 'account' | null;

interface Menu {
  user: AuthUser | null;
  loading: boolean;
  // Null until it is known. Only decides which links to show: the API
  // checks it again on each request.
  role: UserProfile['role'] | null;
  open: (menu: 'all' | 'account') => void;
}

const MenuContext = createContext<Menu | null>(null);

export function useMenu() {
  const menu = useContext(MenuContext);

  if (!menu) {
    throw new Error('useMenu must be used inside MenuProvider');
  }

  return menu;
}

function MenuRow({
  label,
  icon,
  onPress,
}: {
  label: string;
  icon: SymbolViewProps['name'];
  onPress: () => void;
}) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      className="min-h-12 flex-row items-center gap-4 rounded-lg px-3 active:bg-gray-100">
      <SymbolView name={icon} tintColor="#374151" size={22} />
      <Text className="shrink text-base text-gray-900">{label}</Text>
    </Pressable>
  );
}

// Holds the menu that the header buttons open over any screen.
export function MenuProvider({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const onTab = useOnTab();

  const { user, loading } = useAuthUser();

  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const [loaded, setLoaded] = useState<{ uid: string; role: UserProfile['role'] } | null>(null);

  const isOpen = openMenu !== null;

  // Again each time the menu opens, as the role changes when a centre is
  // approved.
  useEffect(() => {
    if (!user) {
      return;
    }

    let cancelled = false;

    const load = async () => {
      try {
        const result = await authFetch<{ user: UserProfile }>(user, '/api/auth/profile');

        if (!cancelled) {
          setLoaded({ uid: user.uid, role: result.user.role });
        }
      } catch {
        // The menu still works, without the links for owners and admins.
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [user, isOpen]);

  const role = loaded && loaded.uid === user?.uid ? loaded.role : null;

  const close = () => setOpenMenu(null);

  const go = (link: NavLink) => {
    close();

    if (link.tab && !onTab) {
      router.dismissTo(link.href);
    } else {
      router.navigate(link.href);
    }
  };

  const handleLogOut = async () => {
    go(FIND_TESTS);
    await logOut();
  };

  const logOutRow = user && (
    <MenuRow
      label="Logout"
      icon={{ ios: 'rectangle.portrait.and.arrow.right', android: 'logout', web: 'logout' }}
      onPress={handleLogOut}
    />
  );

  return (
    <MenuContext.Provider value={{ user, loading, role, open: setOpenMenu }}>
      {children}

      <Modal
        visible={isOpen}
        transparent
        animationType="fade"
        // Cover the whole screen on Android, including behind the system bars.
        statusBarTranslucent
        navigationBarTranslucent
        onRequestClose={close}>
        <View className={`flex-1 items-end ${openMenu === 'all' ? 'bg-black/40' : ''}`}>
          <Pressable
            accessibilityLabel="Close menu"
            onPress={close}
            className="absolute inset-0"
          />

          {openMenu === 'account' ? (
            <View className="mr-4 mt-14 w-60 rounded-xl border border-gray-200 bg-white p-2 shadow-lg">
              {accountLinks(role).map((link) => (
                <MenuRow
                  key={link.label}
                  label={link.label}
                  icon={link.icon}
                  onPress={() => go(link)}
                />
              ))}
              {logOutRow}
            </View>
          ) : (
            <View
              className="h-full w-80 max-w-[85%] bg-white"
              style={{ paddingTop: insets.top, paddingRight: insets.right }}>
              <View className="flex-row items-center justify-between border-b border-gray-200 py-2 pl-5 pr-2">
                <Logo />
                <Pressable
                  role="button"
                  accessibilityLabel="Close"
                  onPress={close}
                  className="h-11 w-11 items-center justify-center rounded-full active:bg-gray-100">
                  <SymbolView
                    name={{ ios: 'xmark', android: 'close', web: 'close' }}
                    tintColor="#374151"
                    size={22}
                  />
                </Pressable>
              </View>

              <ScrollView
                contentContainerClassName="gap-4 p-2"
                contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}>
                {menuSections(user !== null, role).map((section) => (
                  <View key={section.title}>
                    <Text role="heading" className="px-3 py-2 text-sm font-medium text-gray-500">
                      {section.title}
                    </Text>
                    {section.links.map((link) => (
                      <MenuRow
                        key={link.label}
                        label={link.label}
                        icon={link.icon}
                        onPress={() => go(link)}
                      />
                    ))}
                    {section.title === 'Account' && logOutRow}
                  </View>
                ))}
              </ScrollView>
            </View>
          )}
        </View>
      </Modal>
    </MenuContext.Provider>
  );
}
