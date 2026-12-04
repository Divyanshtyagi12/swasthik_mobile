import { useState } from 'react';
import { Text, View } from 'react-native';

import { adminScreen, useAdminUser } from '@/components/admin/admin-provider';
import { Button } from '@/components/ui/button';
import { Chips } from '@/components/ui/chips';
import { EmptyText, ErrorText, LoadStatus } from '@/components/ui/feedback';
import { Page } from '@/components/ui/page';
import { SearchBar } from '@/components/ui/search-bar';
import { PageHeading } from '@/components/ui/section';
import { authFetch } from '@/lib/auth/authFetch';
import { useAuthData } from '@/lib/auth/useAuthData';
import { confirm } from '@/lib/confirm';
import { errorMessage } from '@/lib/errorMessage';
import { formatDate } from '@/lib/format';
import { UserProfile } from '@/types/user';

interface AdminUser extends UserProfile {
  isActive: boolean;
}

type RoleFilter = 'all' | 'customer' | 'shop_owner' | 'admin';

const ROLE_FILTERS: [RoleFilter, string][] = [
  ['all', 'All'],
  ['customer', 'Customers'],
  ['shop_owner', 'Shop owners'],
  ['admin', 'Admins'],
];

const ROLE_LABELS: Record<UserProfile['role'], string> = {
  customer: 'Customer',
  shop_owner: 'Shop owner',
  shop_manager: 'Shop manager',
  shop_staff: 'Shop staff',
  admin: 'Admin',
};

const userLabel = (user: AdminUser) => user.name || user.email || user.phoneNumber || 'this user';

function AdminUsers() {
  const admin = useAdminUser();

  const [role, setRole] = useState<RoleFilter>('all');
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');

  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [updateError, setUpdateError] = useState('');

  const params = new URLSearchParams();

  if (role !== 'all') {
    params.set('role', role);
  }

  if (query) {
    params.set('q', query);
  }

  const { data, error, refreshing, reload, setData } = useAuthData<{
    users: AdminUser[];
    limit: number;
  }>(admin, `/api/admin/users?${params.toString()}`);

  const toggleActive = async (target: AdminUser) => {
    if (
      target.isActive &&
      !(await confirm(
        `Block ${userLabel(target)}? They won't be able to log in to Swasthik.`,
        'Block'
      ))
    ) {
      return;
    }

    setUpdatingId(target._id);
    setUpdateError('');

    try {
      const result = await authFetch<{ user: AdminUser }>(
        admin,
        `/api/admin/users/${target._id}`,
        { method: 'PATCH', body: JSON.stringify({ isActive: !target.isActive }) }
      );

      setData((current) => ({
        ...current,
        users: current.users.map((item) => (item._id === result.user._id ? result.user : item)),
      }));
    } catch (error) {
      setUpdateError(errorMessage(error, 'Update failed'));
    }

    setUpdatingId(null);
  };

  return (
    <Page refreshing={refreshing} onRefresh={reload}>
      <PageHeading title="Users" />

      <SearchBar
        value={search}
        onChangeText={setSearch}
        onSubmit={() => setQuery(search.trim())}
        onClear={() => {
          setSearch('');
          setQuery('');
        }}
        label="Search users"
        placeholder="Name, email or phone"
      />

      {search.trim() !== query && (
        <Button
          variant="secondary"
          title="Search"
          onPress={() => setQuery(search.trim())}
          className="self-start"
        />
      )}

      <Chips options={ROLE_FILTERS} value={role} onChange={setRole} />

      {!data ? (
        <LoadStatus error={error} refreshing={refreshing} onRetry={reload} />
      ) : (
        <>
          <ErrorText message={updateError || error} />

          {data.users.length === 0 && <EmptyText message="No users found." />}

          {data.users.map((item) => (
            <View
              key={item._id}
              className="flex-row items-center justify-between gap-3 rounded-xl bg-white p-4 shadow-sm">
              <View className="flex-1 gap-0.5">
                <Text className="text-base font-semibold text-gray-900">
                  {item.name || 'No name'}
                </Text>
                <Text className="text-sm text-gray-600">
                  {[item.email, item.phoneNumber].filter(Boolean).join(' · ')}
                </Text>
                <Text className="text-xs text-gray-500">
                  {ROLE_LABELS[item.role]} · Joined {formatDate(item.createdAt)}
                </Text>
                <Text
                  className={`text-sm font-medium ${
                    item.isActive ? 'text-green-700' : 'text-red-700'
                  }`}>
                  {item.isActive ? 'Active' : 'Blocked'}
                </Text>
              </View>

              {item.role !== 'admin' && (
                <Button
                  variant={item.isActive ? 'dangerOutline' : 'secondary'}
                  title={
                    updatingId === item._id ? 'Saving...' : item.isActive ? 'Block' : 'Unblock'
                  }
                  accessibilityLabel={`${item.isActive ? 'Block' : 'Unblock'} ${userLabel(item)}`}
                  disabled={updatingId !== null}
                  onPress={() => toggleActive(item)}
                />
              )}
            </View>
          ))}

          {data.users.length === data.limit && (
            <Text className="text-xs text-gray-500">
              Showing the newest {data.limit}. Search to find others.
            </Text>
          )}
        </>
      )}
    </Page>
  );
}

export default adminScreen(AdminUsers);
