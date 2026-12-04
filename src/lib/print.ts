import { printAsync } from 'expo-print';
import { Platform } from 'react-native';

// Opens the phone's print screen, which can also save a PDF.
export async function printHtml(html: string) {
  try {
    await printAsync({ html });
  } catch (error) {
    // iOS also rejects when the user closes the screen without printing.
    if (Platform.OS !== 'ios') {
      throw error;
    }
  }
}
