import { useEffect, useEffectEvent, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { authFetch } from '@/lib/auth/authFetch';
import { logOut } from '@/lib/firebase/auth';
import { AuthUser } from '@/lib/firebase/types';
import { UserProfile } from '@/types/user';

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : 'Something went wrong';

/*
 * After Firebase has signed the user in: creates or updates their
 * Swasthik account, and asks for a name if it doesn't have one.
 */

export function FinishLogin({ user, onDone }: { user: AuthUser; onDone: () => void }) {
  const [step, setStep] = useState<'syncing' | 'failed' | 'name'>('syncing');
  const [attempt, setAttempt] = useState(0);

  const [name, setName] = useState(user.displayName || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSynced = useEffectEvent((profile: UserProfile) => {
    if (profile.name) {
      onDone();
    } else {
      setStep('name');
    }
  });

  useEffect(() => {
    let cancelled = false;

    const sync = async () => {
      try {
        const result = await authFetch<{ user: UserProfile }>(user, '/api/auth/sync', {
          method: 'POST',
        });

        if (!cancelled) {
          handleSynced(result.user);
        }
      } catch (error) {
        if (!cancelled) {
          setError(errorMessage(error));
          setStep('failed');
        }
      }
    };

    sync();

    return () => {
      cancelled = true;
    };
  }, [user, attempt]);

  const retry = () => {
    setError('');
    setStep('syncing');
    setAttempt((count) => count + 1);
  };

  const saveName = async () => {
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }

    setSaving(true);
    setError('');

    try {
      await authFetch(user, '/api/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify({ name: name.trim() }),
      });

      onDone();
    } catch (error) {
      setError(errorMessage(error));
      setSaving(false);
    }
  };

  if (step === 'syncing') {
    return (
      <View className="items-center gap-3 py-6">
        <ActivityIndicator color="#2563eb" />
        <Text className="text-base text-gray-600">Logging you in...</Text>
      </View>
    );
  }

  return (
    <View className="gap-4">
      {step === 'name' && (
        <TextField
          label="What's your name?"
          value={name}
          onChangeText={setName}
          onSubmitEditing={saveName}
          placeholder="Your full name"
          autoComplete="name"
          maxLength={100}
        />
      )}

      {error !== '' && (
        <Text role="alert" className="text-sm text-red-600">
          {error}
        </Text>
      )}

      {step === 'name' ? (
        <Button title={saving ? 'Saving...' : 'Continue'} onPress={saveName} disabled={saving} />
      ) : (
        <Button title="Try again" onPress={retry} />
      )}

      <Button variant="link" title="Use a different account" onPress={logOut} disabled={saving} />
    </View>
  );
}
