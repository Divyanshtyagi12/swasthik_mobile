import { useState } from 'react';
import { Text, View } from 'react-native';

import { adminScreen, useAdminUser } from '@/components/admin/admin-provider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyText, ErrorText, LoadStatus } from '@/components/ui/feedback';
import { Page } from '@/components/ui/page';
import { PageHeading } from '@/components/ui/section';
import { authFetch } from '@/lib/auth/authFetch';
import { useAuthData } from '@/lib/auth/useAuthData';
import { errorMessage } from '@/lib/errorMessage';
import { formatDate, formatRupees } from '@/lib/format';
import { AdminPackage } from '@/types/package';

function status(pkg: AdminPackage) {
  if (pkg.hiddenByAdmin) {
    return { label: 'Hidden by admin', className: 'bg-red-100 text-red-700' };
  }

  if (pkg.live) {
    return { label: 'Live', className: 'bg-green-100 text-green-700' };
  }

  return { label: pkg.isActive ? 'Not shown' : 'Off', className: 'bg-gray-100 text-gray-700' };
}

function AdminPackages() {
  const admin = useAdminUser();

  const { data, error, refreshing, reload, setData } = useAuthData<{ packages: AdminPackage[] }>(
    admin,
    '/api/admin/packages'
  );

  const [savingId, setSavingId] = useState<string | null>(null);
  const [saveError, setSaveError] = useState('');

  const setHidden = async (pkg: AdminPackage, hiddenByAdmin: boolean) => {
    setSavingId(pkg._id);
    setSaveError('');

    try {
      await authFetch(admin, `/api/admin/packages/${pkg._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ hiddenByAdmin }),
      });

      // Showing it again doesn't make it live if it has another problem,
      // so reload to get the API's answer.
      setData((current) => ({
        packages: current.packages.map((item) =>
          item._id === pkg._id ? { ...item, hiddenByAdmin, live: false } : item
        ),
      }));

      if (!hiddenByAdmin) {
        reload();
      }
    } catch (error) {
      setSaveError(`${pkg.name}: ${errorMessage(error, 'Could not save')}`);
    }

    setSavingId(null);
  };

  return (
    <Page refreshing={refreshing} onRefresh={reload}>
      <PageHeading
        title="Packages"
        description="Packages centres offer. Hide any with a misleading name or claim; the centre can't show it again."
      />

      {!data ? (
        <LoadStatus error={error} refreshing={refreshing} onRetry={reload} />
      ) : (
        <>
          <ErrorText message={saveError || error} />

          {data.packages.length === 0 && <EmptyText message="No centre has added a package yet." />}

          {data.packages.map((pkg) => {
            const badge = status(pkg);

            return (
              <View key={pkg._id} className="gap-2 rounded-xl bg-white p-4 shadow-sm">
                <View className="flex-row items-start justify-between gap-3">
                  <View className="flex-1 gap-0.5">
                    <Text className="text-base font-semibold text-gray-900">{pkg.name}</Text>
                    <Text className="text-sm text-gray-500">{pkg.shop.name}</Text>
                  </View>
                  <Badge label={badge.label} className={badge.className} />
                </View>

                {pkg.description ? (
                  <Text className="text-sm text-gray-700">{pkg.description}</Text>
                ) : null}

                <Text className="text-sm text-gray-600">{pkg.tests.join(', ')}</Text>

                <Text className="text-sm text-gray-900">
                  {formatRupees(pkg.price)}
                  <Text className="text-gray-500">
                    {' '}
                    (separately {formatRupees(pkg.separatePrice)}
                    {pkg.validUntil ? `, ends ${formatDate(pkg.validUntil, 'UTC')}` : ''})
                  </Text>
                </Text>

                {pkg.isActive && !pkg.hiddenByAdmin && pkg.problem && (
                  <Text className="text-sm text-orange-700">{pkg.problem}</Text>
                )}

                <Button
                  variant={pkg.hiddenByAdmin ? 'link' : 'dangerLink'}
                  title={pkg.hiddenByAdmin ? 'Show again' : 'Hide from customers'}
                  accessibilityLabel={`${pkg.hiddenByAdmin ? 'Show' : 'Hide'} ${pkg.name} at ${pkg.shop.name}`}
                  disabled={savingId !== null}
                  onPress={() => setHidden(pkg, !pkg.hiddenByAdmin)}
                  className="self-start"
                />
              </View>
            );
          })}
        </>
      )}
    </Page>
  );
}

export default adminScreen(AdminPackages);
