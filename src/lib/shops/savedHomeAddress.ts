import AsyncStorage from '@react-native-async-storage/async-storage';

import { HomeAddress } from '@/types/booking';

/*
 * The last address used for home collection, remembered on this device
 * only, so the next booking is quicker and typing it survives logging in.
 */

const STORAGE_KEY = 'swasthik:homeAddress';

export const EMPTY_HOME_ADDRESS: HomeAddress = {
  addressLine: '',
  landmark: '',
  pincode: '',
  phoneNumber: '',
};

export async function loadHomeAddress(): Promise<HomeAddress | null> {
  try {
    const value = JSON.parse((await AsyncStorage.getItem(STORAGE_KEY)) ?? 'null');

    return value && typeof value.addressLine === 'string'
      ? { ...EMPTY_HOME_ADDRESS, ...value }
      : null;
  } catch {
    return null;
  }
}

export function saveHomeAddress(address: HomeAddress) {
  return AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(address)).catch(() => {});
}

// Checked again by the API. Returns what to fix, or ''.
export function homeAddressProblem(address: HomeAddress, served: string[]) {
  const phone = address.phoneNumber.replace(/[\s-]/g, '');

  if (!address.addressLine.trim()) {
    return 'Enter your house number and street';
  }

  if (!/^\d{6}$/.test(address.pincode.trim())) {
    return 'Enter your 6-digit PIN code';
  }

  if (!served.includes(address.pincode.trim())) {
    return `This centre collects only in PIN code ${served.join(', ')}. Choose a centre visit instead, or another centre.`;
  }

  if (!/^(\+91)?[6-9]\d{9}$/.test(phone)) {
    return 'Enter a 10-digit mobile number the collector can call';
  }

  return '';
}
