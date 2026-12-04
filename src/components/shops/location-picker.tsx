import { useState } from 'react';
import { Linking, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { ErrorText } from '@/components/ui/feedback';
import { TextField } from '@/components/ui/text-field';
import { errorMessage } from '@/lib/errorMessage';
import { Coordinates, googleMapsUrl, isValidCoordinates } from '@/lib/geo/distance';
import { findPosition } from '@/lib/geo/findPosition';

/*
 * Pin a centre on the map: from the device's GPS (best done while at the
 * centre) or by pasting coordinates copied from Google Maps.
 */

export function LocationPicker({
  value,
  editable,
  onSave,
}: {
  value?: Partial<Coordinates>;
  editable: boolean;
  onSave: (coordinates: Coordinates) => Promise<void>;
}) {
  const [latitude, setLatitude] = useState(value?.latitude?.toString() || '');
  const [longitude, setLongitude] = useState(value?.longitude?.toString() || '');

  const [locating, setLocating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  const coordinates = { latitude: Number(latitude), longitude: Number(longitude) };

  const valid =
    latitude.trim() !== '' &&
    longitude.trim() !== '' &&
    isValidCoordinates(coordinates.latitude, coordinates.longitude);

  // Google Maps copies coordinates as "28.98, 77.70"; accept that pasted
  // into either box.
  const change = (text: string, setOne: (text: string) => void) => {
    const pair = text.match(/(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/);

    setSaved(false);

    if (pair) {
      setLatitude(pair[1]);
      setLongitude(pair[2]);
    } else {
      setOne(text);
    }
  };

  const locate = async () => {
    setLocating(true);
    setError('');
    setSaved(false);

    try {
      const coords = await findPosition({ precise: true });

      setLatitude(coords.latitude.toFixed(6));
      setLongitude(coords.longitude.toFixed(6));
    } catch (error) {
      setError(errorMessage(error));
    }

    setLocating(false);
  };

  const save = async () => {
    setSaving(true);
    setError('');

    try {
      await onSave(coordinates);
      setSaved(true);
    } catch (error) {
      setError(errorMessage(error, 'Failed to save'));
    }

    setSaving(false);
  };

  return (
    <View className="gap-4">
      {editable && (
        <Text className="text-sm text-gray-600">
          Customers see how far your centre is from them. Either press &quot;Use my current
          location&quot; while you are at the centre, or copy the coordinates from Google Maps and
          paste them below.
        </Text>
      )}

      <View className="flex-row gap-3">
        <TextField
          label="Latitude"
          className="flex-1"
          value={latitude}
          editable={editable && !saving}
          onChangeText={(text) => change(text, setLatitude)}
          placeholder="28.984500"
        />
        <TextField
          label="Longitude"
          className="flex-1"
          value={longitude}
          editable={editable && !saving}
          onChangeText={(text) => change(text, setLongitude)}
          placeholder="77.706400"
        />
      </View>

      <View className="flex-row flex-wrap items-center gap-4">
        {editable && (
          <Button
            variant="secondary"
            title={locating ? 'Finding location...' : 'Use my current location'}
            disabled={locating || saving}
            onPress={locate}
          />
        )}
        {valid && (
          <Button
            variant="link"
            title="Check on Google Maps"
            onPress={() => Linking.openURL(googleMapsUrl(coordinates))}
          />
        )}
      </View>

      <ErrorText message={error} />

      {editable && (
        <Button
          title={saving ? 'Saving...' : 'Save location'}
          disabled={saving || !valid}
          onPress={save}
        />
      )}

      {saved && (
        <Text role="status" className="text-sm text-green-700">
          Saved
        </Text>
      )}
    </View>
  );
}
