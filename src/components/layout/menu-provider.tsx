import { router } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Logo } from '@/components/layout/logo';
import { authFetch } from '@/lib/auth/authFetch';
import { useAuthUser } from '@/lib/auth/useAuthUser';
import { logOut } from '@/lib/firebase/auth';
import { AuthUser } from '@/lib/firebase/types';
import { accountLinks, FIND_TESTS, menuSections, NavLink } from '@/lib/navigation/links';
import { useOnTab } from '@/lib/navigation/useOnTab';
import { UserProfile } from '@/types/user';

type OpenMenu = 'all' | 'account' | null;

const OPEN = { duration: 380, easing: Easing.out(Easing.cubic) };
const CLOSE = { duration: 300, easing: Easing.in(Easing.cubic) };

// Until the side menu is measured. Its full width is w-80.
const DRAWER_WIDTH = 320;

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

  // 0 is closed, 1 is open. The menu stays on screen until it has slid
  // away. With "reduce motion" on, Reanimated skips straight to the end.
  const progress = useSharedValue(0);
  const drawerWidth = useSharedValue(DRAWER_WIDTH);

  const open = (menu: 'all' | 'account') => {
    setOpenMenu(menu);
    progress.set(withTiming(1, OPEN));
  };

  const close = () => {
    progress.set(
      withTiming(0, CLOSE, (finished) => {
        // Not finished if it was opened again on the way out.
        if (finished) {
          scheduleOnRN(setOpenMenu, null);
        }
      })
    );
  };

  const backdropStyle = useAnimatedStyle(() => ({ opacity: progress.get() }));

  const drawerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: (1 - progress.get()) * drawerWidth.get() }],
  }));

  const popoverStyle = useAnimatedStyle(() => ({
    opacity: progress.get(),
    transform: [{ translateY: (1 - progress.get()) * -8 }, { scale: 0.95 + progress.get() * 0.05 }],
  }));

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
    <MenuContext.Provider value={{ user, loading, role, open }}>
      {children}

      <Modal
        visible={isOpen}
        transparent
        // The menu animates itself below.
        animationType="none"
        // Cover the whole screen on Android, including behind the system bars.
        statusBarTranslucent
        navigationBarTranslucent
        onRequestClose={close}>
        <View className="flex-1 items-end">
          {openMenu === 'all' && (
            <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, backdropStyle]} />
          )}

          <Pressable accessibilityLabel="Close menu" onPress={close} className="absolute inset-0" />

          {openMenu === 'account' ? (
            <Animated.View style={[styles.popover, popoverStyle]}>
              <View className="w-60 rounded-xl border border-gray-200 bg-white p-2 shadow-lg">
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
            </Animated.View>
          ) : (
            <Animated.View
              onLayout={(event) => drawerWidth.set(event.nativeEvent.layout.width)}
              style={[
                styles.drawer,
                { paddingTop: insets.top, paddingRight: insets.right },
                drawerStyle,
              ]}>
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
            </Animated.View>
          )}
        </View>
      </Modal>
    </MenuContext.Provider>
  );
}

// Plain styles, as these are animated views.
const styles = StyleSheet.create({
  backdrop: { backgroundColor: 'rgba(0, 0, 0, 0.4)' },
  // mr-4 mt-14, growing from the Account button's corner.
  popover: { marginRight: 16, marginTop: 56, transformOrigin: 'top right' },
  // h-full w-80 max-w-[85%] bg-white
  drawer: { height: '100%', width: 320, maxWidth: '85%', backgroundColor: '#ffffff' },
});
