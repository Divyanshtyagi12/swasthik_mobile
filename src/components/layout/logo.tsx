import { Image } from 'expo-image';
import { Text, View } from 'react-native';

// The Swasthik mark and name: a blood sample with a heartbeat.
export function Logo() {
  return (
    <View className="flex-row items-center gap-2">
      
      <Text role="heading" className="text-xl font-bold text-gray-900">
        Swasthik
      </Text>
      <Image
        source={require('@/assets/images/swasthik-heart-hand-logo.svg')}
        style={{ width: 33, height: 28 }}
        contentFit="contain"
        // The name beside it says the same.
        alt=""
        accessible={false}
      />
    </View>
  );
}
