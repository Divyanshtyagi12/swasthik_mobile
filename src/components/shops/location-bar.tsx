import { Text, View } from 'react-native';

import { Button } from '@/components/ui/button';

export function LocationBar({
  hasLocation,
  locating,
  error,
  onLocate,
  onClear,
}: {
  hasLocation: boolean;
  locating: boolean;
  error: string;
  onLocate: () => void;
  onClear: () => void;
}) {
  return (
    <View className="gap-3 rounded-xl bg-white p-4 shadow-sm">
      {hasLocation ? (
        <>
          <Text className="text-sm text-gray-700">
            📍 Showing the nearest centres first. Distances are in a straight line, so the trip by
            road may be a little longer.
          </Text>

          <View className="flex-row flex-wrap gap-x-5">
            <Button
              variant="link"
              title={locating ? 'Updating...' : 'Update my location'}
              onPress={onLocate}
              disabled={locating}
            />
            <Button variant="link" title="Stop using my location" onPress={onClear} />
          </View>
        </>
      ) : (
        <>
          <Text className="text-sm text-gray-700">
            Share your location to see how far each centre is and find the nearest one.
          </Text>

          <Button
            title={locating ? 'Finding you...' : 'Use my location'}
            onPress={onLocate}
            disabled={locating}
            className="self-start"
          />
        </>
      )}

      {error !== '' && (
        <Text role="alert" className="text-sm text-red-600">
          {error}
        </Text>
      )}
    </View>
  );
}
