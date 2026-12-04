import { useState } from 'react';
import { Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { authErrorMessage } from '@/lib/auth/authErrorMessage';
import { normalizePhoneNumber } from '@/lib/auth/phoneNumber';
import { sendOtp, signInWithGoogle } from '@/lib/firebase/auth';
import { OtpConfirmation } from '@/lib/firebase/types';

/*
 * Signs in to Firebase. The login screen notices the signed-in user and
 * takes over, which also covers Android reading the SMS by itself.
 */

export function LoginForm() {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [confirmation, setConfirmation] = useState<OtpConfirmation | null>(null);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const run = async (action: () => Promise<void>, fallback: string) => {
    setBusy(true);
    setError('');

    try {
      await action();
    } catch (error) {
      console.warn(fallback, error);
      setError(authErrorMessage(error, fallback));
    }

    setBusy(false);
  };

  const requestOtp = () => {
    const normalized = normalizePhoneNumber(phoneNumber);

    if (!normalized) {
      setError('Please enter a valid phone number.');
      return;
    }

    run(async () => setConfirmation(await sendOtp(normalized)), 'Failed to send OTP.');
  };

  const verifyOtp = () => {
    if (confirmation && otp.trim()) {
      run(() => confirmation.confirm(otp.trim()), 'Failed to verify the OTP.');
    }
  };

  const changeNumber = () => {
    setConfirmation(null);
    setOtp('');
    setError('');
  };

  return (
    <View className="gap-4">
      {confirmation ? (
        <>
          <Text className="text-sm text-gray-600">
            We sent an OTP to {normalizePhoneNumber(phoneNumber)}.
          </Text>

          <TextField
            label="OTP"
            value={otp}
            onChangeText={setOtp}
            onSubmitEditing={verifyOtp}
            placeholder="Enter OTP"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            autoFocus
          />

          <Button
            title={busy ? 'Verifying...' : 'Verify OTP'}
            onPress={verifyOtp}
            disabled={busy || !otp.trim()}
          />
          <Button variant="link" title="Change number" onPress={changeNumber} disabled={busy} />
        </>
      ) : (
        <>
          <Button
            variant="secondary"
            title="Continue with Google"
            onPress={() => run(signInWithGoogle, 'Failed to sign in with Google.')}
            disabled={busy}
          />

          <Text className="text-center text-sm text-gray-500">or</Text>

          <TextField
            label="Phone number"
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            onSubmitEditing={requestOtp}
            placeholder="98765 43210"
            inputMode="tel"
            autoComplete="tel"
          />

          <Button
            title={busy ? 'Please wait...' : 'Send OTP'}
            onPress={requestOtp}
            disabled={busy}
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
