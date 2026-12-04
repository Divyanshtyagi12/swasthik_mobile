import { type Href, Link, Slot } from 'expo-router';
import { type ReactNode } from 'react';
import { ScrollView, Text, View } from 'react-native';

import { KeyboardView } from '@/components/ui/page';

export interface AreaLink {
  href: Href;
  label: string;
  description: string;
  active: boolean;
  badge?: number;
  done?: boolean;
}

function NavLink({ link, withDescription }: { link: AreaLink; withDescription: boolean }) {
  return (
    <Link
      href={link.href}
      aria-current={link.active ? 'page' : undefined}
      className={`rounded-lg px-3 py-3 ${link.active ? 'bg-blue-50' : ''}`}>
      <Text className={`text-sm font-medium ${link.active ? 'text-blue-700' : 'text-gray-700'}`}>
        {link.label}
      </Text>
      {link.badge ? (
        <Text className="text-sm font-semibold text-red-600"> ({link.badge})</Text>
      ) : null}
      {link.done ? <Text className="text-sm text-green-700"> ✓</Text> : null}
      {withDescription && (
        <Text className="text-xs text-gray-500">
          {'\n'}
          {link.description}
        </Text>
      )}
    </Link>
  );
}

// The partner and admin areas: a row of links above the page on narrow
// screens, and a sidebar on wide ones.
export function AreaLayout({ heading, links }: { heading: ReactNode; links: AreaLink[] }) {
  return (
    <KeyboardView>
      <View className="mx-auto w-full max-w-6xl flex-1 md:flex-row">
        <View className="border-b border-gray-200 bg-white md:w-60 md:border-b-0 md:border-r">
          <View className="gap-2 px-4 pt-4">{heading}</View>

          <View className="md:hidden">
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="gap-1 p-2">
              {links.map((link) => (
                <NavLink key={link.label} link={link} withDescription={false} />
              ))}
            </ScrollView>
          </View>

          <View className="hidden gap-1 p-2 md:flex">
            {links.map((link) => (
              <NavLink key={link.label} link={link} withDescription />
            ))}
          </View>
        </View>

        <View className="flex-1">
          <Slot />
        </View>
      </View>
    </KeyboardView>
  );
}
