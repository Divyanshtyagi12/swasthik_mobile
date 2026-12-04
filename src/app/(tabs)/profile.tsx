import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { SignedIn } from '@/components/auth/signed-in';
import { Button } from '@/components/ui/button';
import { ErrorText, LoadStatus } from '@/components/ui/feedback';
import { KeyboardView, Page } from '@/components/ui/page';
import { Detail, Section } from '@/components/ui/section';
import { TextField } from '@/components/ui/text-field';
import { authFetch } from '@/lib/auth/authFetch';
import { useAuthData } from '@/lib/auth/useAuthData';
import { errorMessage } from '@/lib/errorMessage';
import { logOut } from '@/lib/firebase/auth';
import { AuthUser } from '@/lib/firebase/types';
import { formatDate } from '@/lib/format';
import { UserProfile } from '@/types/user';

function NameForm({
  user,
  name: savedName,
  onSaved,
  onClose,
}: {
  user: AuthUser;
  name: string;
  onSaved: (profile: UserProfile) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(savedName);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const save = async () => {
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }

    setSaving(true);
    setError('');

    try {
      const result = await authFetch<{ user: UserProfile }>(user, '/api/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify({ name: name.trim() }),
      });

      onSaved(result.user);
      onClose();
    } catch (error) {
      setError(errorMessage(error, 'Failed to save your name'));
      setSaving(false);
    }
  };

  return (
    <View className="gap-3">
      <TextField
        label="Name"
        value={name}
        onChangeText={setName}
        onSubmitEditing={save}
        autoComplete="name"
        maxLength={100}
        autoFocus
      />
      <ErrorText message={error} />
      <View className="flex-row gap-3">
        <Button title={saving ? 'Saving...' : 'Save'} onPress={save} disabled={saving} />
        <Button variant="secondary" title="Cancel" onPress={onClose} disabled={saving} />
      </View>
    </View>
  );
}

function Profile({ user }: { user: AuthUser }) {
  const { data, error, refreshing, reload, setData } = useAuthData<{ user: UserProfile }>(
    user,
    '/api/auth/profile'
  );

  const [editingName, setEditingName] = useState(false);

  const profile = data?.user;

  return (
    <KeyboardView>
      <Page refreshing={refreshing} onRefresh={reload}>
        {profile ? (
          <>
            <Section title="Your Information">
              {editingName ? (
                <NameForm
                  user={user}
                  name={profile.name || ''}
                  onSaved={(saved) => setData(() => ({ user: saved }))}
                  onClose={() => setEditingName(false)}
                />
              ) : (
                <View className="flex-row items-center justify-between gap-3">
                  <Detail label="Name" value={profile.name || 'Not added'} />
                  <Button
                    variant="link"
                    title="Edit"
                    accessibilityLabel="Edit name"
                    onPress={() => setEditingName(true)}
                    className="px-2"
                  />
                </View>
              )}

              {profile.phoneNumber && <Detail label="Phone" value={profile.phoneNumber} />}
              {profile.email && <Detail label="Email" value={profile.email} />}
              <Detail label="Member since" value={formatDate(profile.createdAt)} />
            </Section>

            <Section>
              <Button
                variant="secondary"
                title={profile.role === 'shop_owner' ? 'Manage my centre' : 'List your centre'}
                onPress={() => router.push('/partner')}
              />

              {profile.role === 'admin' && (
                <Button
                  variant="secondary"
                  title="Admin panel"
                  onPress={() => router.push('/admin')}
                />
              )}
            </Section>
          </>
        ) : (
          <LoadStatus error={error} refreshing={refreshing} onRetry={reload} />
        )}

        <Button variant="dangerOutline" title="Logout" onPress={logOut} />
      </Page>
    </KeyboardView>
  );
}

export default function ProfileScreen() {
  return (
    <SignedIn message="Log in to see your profile." next="/profile">
      {(user) => <Profile user={user} />}
    </SignedIn>
  );
}
