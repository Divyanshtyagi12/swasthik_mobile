import { type ReactNode, useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

// Grey shapes in place of content that is still loading. They pulse
// gently, unless "reduce motion" is on.
export function Pulse({ children }: { children: ReactNode }) {
  const reduceMotion = useReducedMotion();
  const opacity = useSharedValue(1);

  useEffect(() => {
    if (reduceMotion) {
      opacity.set(1);
      return;
    }

    opacity.set(
      withRepeat(withTiming(0.5, { duration: 800, easing: Easing.inOut(Easing.ease) }), -1, true)
    );
  }, [reduceMotion, opacity]);

  const style = useAnimatedStyle(() => ({ opacity: opacity.get() }));

  return (
    // Screen readers hear "Loading" once, not each shape.
    <Animated.View
      accessible
      accessibilityLabel="Loading"
      aria-busy
      style={[{ width: '100%' }, style]}>
      {children}
    </Animated.View>
  );
}

// One grey shape. Size it with className, e.g. "h-4 w-1/2".
export function Bone({ className = '' }: { className?: string }) {
  return <View className={`rounded-md bg-gray-200 ${className}`} />;
}

// A plain card: a title and two lines of text.
export function CardSkeleton() {
  return (
    <View className="gap-3 rounded-xl bg-white p-5 shadow-sm">
      <Bone className="h-5 w-2/3" />
      <Bone className="h-3.5 w-full" />
      <Bone className="h-3.5 w-1/2" />
    </View>
  );
}
