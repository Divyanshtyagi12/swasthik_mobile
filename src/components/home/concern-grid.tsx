import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { type ReactNode } from 'react';
import { Pressable, type PressableProps, Text, useWindowDimensions, View } from 'react-native';

import { type Concern, CONCERN_INFO } from '@/lib/catalogue/concerns';

// Wider than this, every tile fits on one row.
const WIDE = 768;

// Link passes its press handling in through the other props.
function Tile({
  label,
  tileClass,
  children,
  ...props
}: Omit<PressableProps, 'children'> & {
  label: string;
  tileClass: string;
  children: ReactNode;
}) {
  return (
    <Pressable
      {...props}
      role="link"
      className="items-center gap-1.5 rounded-2xl p-1 active:opacity-70">
      <View className={`h-16 w-16 items-center justify-center rounded-2xl ${tileClass}`}>
        {children}
      </View>
      <Text numberOfLines={2} className="text-center text-xs font-medium leading-4 text-gray-800">
        {label}
      </Text>
    </Pressable>
  );
}

/*
 * Shortcuts to the tests for each health concern. Only concerns that some
 * centre offers a test for are shown, so no tile leads to an empty page.
 */
export function ConcernGrid({ concerns }: { concerns: Concern[] }) {
  const { width } = useWindowDimensions();

  if (concerns.length === 0) {
    return null;
  }

  // The last tile opens every test.
  const count = concerns.length + 1;
  const columns = width >= WIDE ? Math.min(count, 9) : 4;

  return (
    <View className="gap-2">
      <Text role="heading" className="text-base font-semibold text-gray-900">
        Browse by category
      </Text>

      <View className="-mx-1 flex-row flex-wrap">
        {concerns.map((concern) => {
          const info = CONCERN_INFO[concern];

          return (
            <View key={concern} style={{ width: `${100 / columns}%` }} className="px-1 py-1">
              <Link href={{ pathname: '/categories/[concern]', params: { concern } }} asChild>
                <Tile label={info.label} tileClass={info.tileClass}>
                  <Image
                    source={info.icon}
                    style={{ width: 36, height: 36 }}
                    contentFit="contain"
                    // The label says what it is.
                    alt=""
                    accessible={false}
                  />
                </Tile>
              </Link>
            </View>
          );
        })}

        <View style={{ width: `${100 / columns}%` }} className="px-1 py-1">
          <Link href="/compare" asChild>
            <Tile label="All tests" tileClass="bg-gray-100">
              <Text className="text-2xl font-bold text-gray-500">⋯</Text>
            </Tile>
          </Link>
        </View>
      </View>
    </View>
  );
}
