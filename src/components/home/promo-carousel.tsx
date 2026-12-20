import { Image, type ImageSource } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  FlatList,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  Pressable,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

/*
 * The slides at the top of the home screen. Each one is also a shortcut,
 * so it earns the space it takes above the list of centres. Phones swipe
 * through them; wide screens show them all side by side.
 */

type Action = 'find-test' | 'home' | 'compare' | 'records' | 'checkup';

interface Slide {
  title: string;
  text: string;
  button: string;
  image: ImageSource;
  action: Action;
  // Full class names, so Uniwind finds them.
  cardClass: string;
  titleClass: string;
  buttonClass: string;
}

const SLIDES: Slide[] = [
  {
    title: 'Book tests near you',
    text: 'Blood tests and health checkups at trusted centres.',
    button: 'Find a test',
    image: require('@/assets/images/promo-book-tests.svg'),
    action: 'find-test',
    cardClass: 'border-blue-100 bg-blue-50',
    titleClass: 'text-blue-900',
    buttonClass: 'bg-blue-600',
  },
  {
    title: 'Tests at your doorstep',
    text: 'Get your sample collected at home. No travel, no queue.',
    button: 'See who collects',
    image: require('@/assets/images/promo-home-collection.svg'),
    action: 'home',
    cardClass: 'border-orange-100 bg-orange-50',
    titleClass: 'text-orange-900',
    buttonClass: 'bg-orange-700',
  },
  {
    title: 'Compare and save',
    text: 'See the lowest price for the same test.',
    button: 'Compare prices',
    image: require('@/assets/images/promo-compare-prices.svg'),
    action: 'compare',
    cardClass: 'border-teal-100 bg-teal-50',
    titleClass: 'text-teal-900',
    buttonClass: 'bg-teal-700',
  },
  {
    title: 'Track your checkups',
    text: 'Reports and invoices, all in one place.',
    button: 'View records',
    image: require('@/assets/images/promo-track-checkups.svg'),
    action: 'records',
    cardClass: 'border-violet-100 bg-violet-50',
    titleClass: 'text-violet-900',
    buttonClass: 'bg-violet-600',
  },
  {
    title: 'Stay healthy, stay ahead',
    text: 'Regular checkups catch problems early.',
    button: 'Book a checkup',
    image: require('@/assets/images/promo-stay-healthy.svg'),
    action: 'checkup',
    cardClass: 'border-green-100 bg-green-50',
    titleClass: 'text-green-900',
    buttonClass: 'bg-green-700',
  },
];

// What the checkup slide searches for. It's one of the popular tests.
const CHECKUP_SEARCH = 'Health Checkup';

const AUTOPLAY_MS = 8000;

// Wider than this, the slides sit side by side instead.
const WIDE = 768;

export function PromoCarousel({
  onFindTest,
  onSearch,
  homeCollection,
  onHomeCollection,
}: {
  onFindTest: () => void;
  onSearch: (text: string) => void;
  // Some centre offers home collection. Without one, its slide is left
  // out, so the app never promotes something that can't be booked.
  homeCollection: boolean;
  onHomeCollection: () => void;
}) {
  const { width: screenWidth } = useWindowDimensions();

  const slides = homeCollection ? SLIDES : SLIDES.filter((slide) => slide.action !== 'home');

  const act = (action: Action) => {
    switch (action) {
      case 'find-test':
        onFindTest();
        break;
      case 'home':
        onHomeCollection();
        break;
      case 'compare':
        router.push('/compare');
        break;
      case 'records':
        // Records is a bottom tab, so switch to it.
        router.navigate('/records');
        break;
      case 'checkup':
        onSearch(CHECKUP_SEARCH);
        break;
    }
  };

  if (screenWidth >= WIDE) {
    // All in one row on big screens.
    const columns = screenWidth >= 1024 ? slides.length : 2;

    return (
      <View className="-m-1.5 flex-row flex-wrap">
        {slides.map((slide) => (
          <View key={slide.title} style={{ width: `${100 / columns}%` }} className="p-1.5">
            <SlideCard slide={slide} compact={columns > 2} onPress={() => act(slide.action)} />
          </View>
        ))}
      </View>
    );
  }

  // A new key when a slide comes or goes, so it starts again on slide 1.
  return <Swiper key={slides.length} slides={slides} onAction={act} />;
}

function Swiper({ slides, onAction }: { slides: Slide[]; onAction: (action: Action) => void }) {
  const listRef = useRef<FlatList<Slide>>(null);
  const indexRef = useRef(0);

  const [width, setWidth] = useState(0);
  const [index, setIndex] = useState(0);

  // Moving slides are hard to follow with a screen reader, and unwanted
  // with "reduce motion", so those users swipe themselves. Once someone
  // swipes or picks a slide, it stops moving on its own too.
  const reduceMotion = useReducedMotion();
  const [screenReader, setScreenReader] = useState(false);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    // Browsers can't tell if a screen reader is on, so React Native Web
    // always says yes. On the web, only "reduce motion" stops the slides.
    if (Platform.OS === 'web') {
      return;
    }

    AccessibilityInfo.isScreenReaderEnabled().then(setScreenReader);

    const subscription = AccessibilityInfo.addEventListener('screenReaderChanged', setScreenReader);

    return () => subscription.remove();
  }, []);

  const autoplay = width > 0 && !reduceMotion && !screenReader && !touched;

  const showSlide = (next: number, animated: boolean) => {
    listRef.current?.scrollToOffset({ offset: next * width, animated });
  };

  // Only while the home screen is showing.
  useFocusEffect(
    useCallback(() => {
      if (!autoplay) {
        return;
      }

      const timer = setInterval(() => {
        listRef.current?.scrollToOffset({
          offset: ((indexRef.current + 1) % slides.length) * width,
          animated: true,
        });
      }, AUTOPLAY_MS);

      return () => clearInterval(timer);
    }, [autoplay, width, slides.length])
  );

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const current = Math.min(
      slides.length - 1,
      Math.max(0, Math.round(event.nativeEvent.contentOffset.x / width))
    );

    if (current !== indexRef.current) {
      indexRef.current = current;
      setIndex(current);
    }
  };

  return (
    <View className="gap-2">
      <View
        onLayout={(event) => setWidth(Math.round(event.nativeEvent.layout.width))}
        className="min-h-40">
        {width > 0 && (
          <FlatList
            ref={listRef}
            data={slides}
            keyExtractor={(slide) => slide.title}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={onScroll}
            scrollEventThrottle={16}
            onScrollBeginDrag={() => setTouched(true)}
            getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
            renderItem={({ item }) => (
              <View style={{ width }}>
                <SlideCard slide={item} onPress={() => onAction(item.action)} />
              </View>
            )}
          />
        )}
      </View>

      <View className="flex-row justify-center">
        {slides.map((slide, i) => (
          <Pressable
            key={slide.title}
            role="button"
            accessibilityLabel={`Slide ${i + 1} of ${slides.length}: ${slide.title}`}
            accessibilityState={{ selected: i === index }}
            onPress={() => {
              setTouched(true);
              showSlide(i, !reduceMotion);
            }}
            hitSlop={8}
            className="h-6 w-6 items-center justify-center">
            <View
              className={
                i === index ? 'h-2 w-5 rounded-full bg-blue-600' : 'h-2 w-2 rounded-full bg-gray-300'
              }
            />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function SlideCard({
  slide,
  compact = false,
  onPress,
}: {
  slide: Slide;
  compact?: boolean;
  onPress: () => void;
}) {
  const imageSize = compact ? 64 : 104;

  return (
    <View className={`flex-1 flex-row items-center gap-3 rounded-2xl border p-4 ${slide.cardClass}`}>
      <View className="flex-1 items-start gap-1">
        <Text className={`text-lg font-bold ${slide.titleClass}`}>{slide.title}</Text>
        <Text className="text-sm text-gray-700">{slide.text}</Text>

        <Pressable
          role="button"
          accessibilityLabel={slide.button}
          onPress={onPress}
          className={`mt-2 min-h-11 justify-center rounded-lg px-4 active:opacity-80 ${slide.buttonClass}`}>
          <Text className="text-sm font-semibold text-white">{slide.button} →</Text>
        </Pressable>
      </View>

      <Image
        source={slide.image}
        style={{ width: imageSize, height: imageSize }}
        contentFit="contain"
        // Only decoration, so screen readers skip it.
        alt=""
        accessible={false}
      />
    </View>
  );
}
