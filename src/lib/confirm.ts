import { Alert } from 'react-native';

// Asks the user to confirm something that can't easily be undone.
export function confirm(message: string, action: string) {
  return new Promise<boolean>((resolve) =>
    Alert.alert(
      'Are you sure?',
      message,
      [
        { text: 'Go back', style: 'cancel', onPress: () => resolve(false) },
        { text: action, style: 'destructive', onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) }
    )
  );
}
