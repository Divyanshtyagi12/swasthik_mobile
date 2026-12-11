import { useSegments } from 'expo-router';

// Whether a bottom tab is showing, with no other screen on top of it. From
// there, dismissTo() does nothing for another tab, and navigate() switches.
export function useOnTab() {
  const [first] = useSegments();

  return first === '(tabs)';
}
