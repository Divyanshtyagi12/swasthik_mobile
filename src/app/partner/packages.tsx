import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { ownerScreen, useOwnerShop } from '@/components/partner/partner-provider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { DateField } from '@/components/ui/date-field';
import { ErrorText, LoadStatus } from '@/components/ui/feedback';
import { Page } from '@/components/ui/page';
import { PageHeading, Section } from '@/components/ui/section';
import { TextField } from '@/components/ui/text-field';
import { authFetch } from '@/lib/auth/authFetch';
import { useAuthData } from '@/lib/auth/useAuthData';
import { confirm } from '@/lib/confirm';
import { todayInIndia } from '@/lib/dates';
import { errorMessage } from '@/lib/errorMessage';
import { formatDate, formatRupees } from '@/lib/format';
import { discountedPrice } from '@/lib/shops/price';
import { OwnerPackage, savingPercent } from '@/types/package';
import { ShopServiceRecord } from '@/types/shop';

// Must match backend/src/lib/packages/packageRules.ts.
const MIN_TESTS = 2;
const MAX_ACTIVE = 10;

const round2 = (amount: number) => Math.round(amount * 100) / 100;

// What the owner types. The API turns the text into numbers and dates.
interface Draft {
  name: string;
  description: string;
  serviceIds: string[];
  price: string;
  validUntil: string;
}

const EMPTY: Draft = { name: '', description: '', serviceIds: [], price: '', validUntil: '' };

const toDraft = (pkg: OwnerPackage): Draft => ({
  name: pkg.name,
  description: pkg.description,
  serviceIds: pkg.serviceIds,
  price: String(pkg.price),
  validUntil: pkg.validUntil?.slice(0, 10) ?? '',
});

// What customers would pay for the ticked tests one by one.
function separatePrice(serviceIds: string[], services: ShopServiceRecord[]) {
  return round2(
    services
      .filter((service) => serviceIds.includes(service.serviceId._id))
      .reduce((sum, service) => sum + discountedPrice(service.price, service.discountPercentage), 0)
  );
}

function PackageForm({
  initial,
  saving,
  error,
  onSave,
  onCancel,
}: {
  initial: Draft;
  saving: boolean;
  error: string;
  onSave: (draft: Draft) => void;
  onCancel: () => void;
}) {
  const { services } = useOwnerShop();

  const [draft, setDraft] = useState(initial);

  // Tests already in the package stay listed, so the owner can untick them.
  const choices = services.filter(
    (service) => service.isAvailable || draft.serviceIds.includes(service.serviceId._id)
  );

  const separate = separatePrice(draft.serviceIds, services);
  const price = Number(draft.price);
  const priced = draft.price.trim() !== '' && price > 0;

  const toggle = (serviceId: string) =>
    setDraft({
      ...draft,
      serviceIds: draft.serviceIds.includes(serviceId)
        ? draft.serviceIds.filter((id) => id !== serviceId)
        : [...draft.serviceIds, serviceId],
    });

  return (
    <View className="gap-4">
      <TextField
        label="Package name"
        placeholder="e.g. Diabetes Care Package"
        maxLength={80}
        editable={!saving}
        value={draft.name}
        onChangeText={(name) => setDraft({ ...draft, name })}
      />

      <TextField
        label="Description"
        hint="optional"
        placeholder="Who it's for, fasting needed, when reports are ready"
        multiline
        maxLength={300}
        editable={!saving}
        value={draft.description}
        onChangeText={(description) => setDraft({ ...draft, description })}
      />

      <View className="gap-2">
        <Text className="text-sm font-medium text-gray-900">
          Tests in this package{' '}
          <Text className="font-normal text-gray-500">(choose at least {MIN_TESTS})</Text>
        </Text>

        <View className="flex-row flex-wrap gap-2">
          {choices.map((service) => (
            <Checkbox
              key={service._id}
              label={`${service.serviceId.name} · ${formatRupees(
                discountedPrice(service.price, service.discountPercentage)
              )}${service.isAvailable ? '' : ' · unavailable'}`}
              checked={draft.serviceIds.includes(service.serviceId._id)}
              disabled={saving}
              onPress={() => toggle(service.serviceId._id)}
            />
          ))}
        </View>
      </View>

      <TextField
        label="Package price (₹)"
        inputMode="decimal"
        editable={!saving}
        value={draft.price}
        onChangeText={(price) => setDraft({ ...draft, price })}
      />

      {/* What customers will see, worked out as the owner types. */}
      {draft.serviceIds.length > 0 && (
        <View className="gap-1 rounded-lg bg-gray-50 p-3">
          <Text className="text-sm text-gray-700">
            Booked separately: {formatRupees(separate)}
          </Text>
          {priced &&
            (price < separate ? (
              <Text className="text-sm font-medium text-green-700">
                Customers save {formatRupees(round2(separate - price))} (
                {savingPercent({ saving: separate - price, separatePrice: separate })}%)
              </Text>
            ) : (
              <Text className="text-sm font-medium text-red-600">
                The package price must be less than {formatRupees(separate)}
              </Text>
            ))}
        </View>
      )}

      <DateField
        label="Offer ends on"
        hint="optional"
        value={draft.validUntil}
        min={todayInIndia()}
        disabled={saving}
        onChange={(validUntil) => setDraft({ ...draft, validUntil })}
        onClear={() => setDraft({ ...draft, validUntil: '' })}
      />

      <ErrorText message={error} />

      <View className="flex-row flex-wrap gap-3">
        <Button
          title={saving ? 'Saving...' : 'Save package'}
          disabled={saving}
          onPress={() => onSave(draft)}
        />
        <Button variant="secondary" title="Cancel" disabled={saving} onPress={onCancel} />
      </View>
    </View>
  );
}

function PackageStatus({ pkg }: { pkg: OwnerPackage }) {
  if (!pkg.isActive) {
    return <Badge label="Off" className="bg-gray-100 text-gray-700" />;
  }

  return pkg.problem ? (
    <Badge label="Not shown" className="bg-red-100 text-red-700" />
  ) : (
    <Badge label="Live" className="bg-green-100 text-green-700" />
  );
}

function PackageItem({
  pkg,
  busy,
  onEdit,
  onToggle,
  onDelete,
}: {
  pkg: OwnerPackage;
  busy: boolean;
  onEdit: () => void;
  onToggle: () => void;
  onDelete: () => void;
}) {
  return (
    <View className="gap-2 rounded-lg border border-gray-200 p-4">
      <View className="flex-row items-start justify-between gap-3">
        <Text className="flex-1 text-base font-semibold text-gray-900">{pkg.name}</Text>
        <PackageStatus pkg={pkg} />
      </View>

      <Text className="text-sm text-gray-600">
        {pkg.tests.map((test) => test.name).join(', ') || 'No tests'}
      </Text>

      <View className="flex-row flex-wrap items-baseline gap-x-2">
        <Text className="text-base font-semibold text-gray-900">{formatRupees(pkg.price)}</Text>
        {pkg.saving > 0 && (
          <>
            <Text className="text-sm text-gray-500 line-through">
              {formatRupees(pkg.separatePrice)}
            </Text>
            <Text className="text-sm font-medium text-green-700">
              Save {formatRupees(pkg.saving)}
            </Text>
          </>
        )}
      </View>

      {pkg.validUntil && (
        <Text className="text-sm text-gray-600">
          Offer ends {formatDate(pkg.validUntil, 'UTC')}
        </Text>
      )}

      {pkg.isActive && pkg.problem && (
        <Text className="text-sm text-red-600">Customers can&apos;t see this: {pkg.problem}</Text>
      )}

      <View className="flex-row flex-wrap gap-x-5">
        <Button
          variant="link"
          title="Edit"
          accessibilityLabel={`Edit ${pkg.name}`}
          disabled={busy}
          onPress={onEdit}
        />
        <Button
          variant="link"
          title={pkg.isActive ? 'Turn off' : 'Turn on'}
          accessibilityLabel={`Turn ${pkg.isActive ? 'off' : 'on'} ${pkg.name}`}
          disabled={busy || pkg.hiddenByAdmin}
          onPress={onToggle}
        />
        <Button
          variant="dangerLink"
          title="Delete"
          accessibilityLabel={`Delete ${pkg.name}`}
          disabled={busy}
          onPress={onDelete}
        />
      </View>
    </View>
  );
}

function PartnerPackages() {
  const { user, shop, services } = useOwnerShop();

  const { data, error, refreshing, reload, setData } = useAuthData<{ packages: OwnerPackage[] }>(
    user,
    '/api/partner/shop/packages'
  );

  // 'new', a package's id, or null when no form is open.
  const [editing, setEditing] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [formError, setFormError] = useState('');
  const [listError, setListError] = useState('');

  if (shop.status === 'suspended') {
    return (
      <Page>
        <PageHeading
          title="Packages & offers"
          description="Packages can't be changed while your centre is suspended."
        />
      </Page>
    );
  }

  if (!data) {
    return <LoadStatus error={error} refreshing={refreshing} onRetry={reload} />;
  }

  const { packages } = data;

  const live = packages.filter((pkg) => pkg.isActive && !pkg.problem).length;
  const on = packages.filter((pkg) => pkg.isActive).length;
  const available = services.filter((service) => service.isAvailable).length;

  const replace = (updated: OwnerPackage) =>
    setData((current) => ({
      packages: current.packages.map((pkg) => (pkg._id === updated._id ? updated : pkg)),
    }));

  const save = async (draft: Draft) => {
    const id = editing;

    setBusyId(id);
    setFormError('');

    try {
      const result = await authFetch<{ package: OwnerPackage }>(
        user,
        id === 'new' ? '/api/partner/shop/packages' : `/api/partner/shop/packages/${id}`,
        {
          method: id === 'new' ? 'POST' : 'PATCH',
          body: JSON.stringify(draft),
        }
      );

      if (id === 'new') {
        setData((current) => ({ packages: [result.package, ...current.packages] }));
      } else {
        replace(result.package);
      }

      setEditing(null);
    } catch (error) {
      setFormError(errorMessage(error, 'Failed to save the package'));
    }

    setBusyId(null);
  };

  const toggle = async (pkg: OwnerPackage) => {
    setBusyId(pkg._id);
    setListError('');

    try {
      const result = await authFetch<{ package: OwnerPackage }>(
        user,
        `/api/partner/shop/packages/${pkg._id}`,
        { method: 'PATCH', body: JSON.stringify({ isActive: !pkg.isActive }) }
      );

      replace(result.package);
    } catch (error) {
      setListError(`${pkg.name}: ${errorMessage(error, 'Update failed')}`);
    }

    setBusyId(null);
  };

  const remove = async (pkg: OwnerPackage) => {
    if (!(await confirm(`Delete ${pkg.name}? Past bookings are not affected.`, 'Delete'))) {
      return;
    }

    setBusyId(pkg._id);
    setListError('');

    try {
      await authFetch(user, `/api/partner/shop/packages/${pkg._id}`, { method: 'DELETE' });

      setData((current) => ({
        packages: current.packages.filter((item) => item._id !== pkg._id),
      }));
    } catch (error) {
      setListError(`${pkg.name}: ${errorMessage(error, 'Delete failed')}`);
    }

    setBusyId(null);
  };

  const openForm = (id: string) => {
    setEditing(id);
    setFormError('');
  };

  const form = (initial: Draft) => (
    <PackageForm
      initial={initial}
      saving={busyId === editing}
      error={formError}
      onSave={save}
      onCancel={() => setEditing(null)}
    />
  );

  return (
    <Page>
      <PageHeading
        title="Packages & offers"
        description="Bundle your tests into one visit at a lower price, like a full body checkup. Customers see packages on your centre's page."
      />

      {available < MIN_TESTS ? (
        <Section>
          <Text className="text-base text-gray-700">
            A package needs at least {MIN_TESTS} of your tests. Add tests and mark them available
            first.
          </Text>
          <Button title="Go to My Tests" onPress={() => router.push('/partner/tests')} />
        </Section>
      ) : editing === 'new' ? (
        <Section title="New package">{form(EMPTY)}</Section>
      ) : (
        <Button
          title="+ New package"
          disabled={on >= MAX_ACTIVE}
          onPress={() => openForm('new')}
          className="self-start"
        />
      )}

      {on >= MAX_ACTIVE && editing !== 'new' && (
        <Text className="text-sm text-gray-600">
          You have {MAX_ACTIVE} packages turned on, the most allowed. Turn one off to add another.
        </Text>
      )}

      <Section title={`Your packages (${live} live)`}>
        {shop.status !== 'approved' && (
          <Text className="text-sm text-gray-600">
            Customers will see your packages once your centre is approved.
          </Text>
        )}

        <ErrorText message={listError} />

        {packages.length === 0 && (
          <Text className="text-sm text-gray-600">
            No packages yet. Popular ideas: a full body checkup, a diabetes package (sugar, HbA1c,
            lipid profile), or a women&apos;s health package.
          </Text>
        )}

        {packages.map((pkg) =>
          editing === pkg._id ? (
            <View key={pkg._id} className="rounded-lg border border-blue-200 p-4">
              {form(toDraft(pkg))}
            </View>
          ) : (
            <PackageItem
              key={pkg._id}
              pkg={pkg}
              busy={busyId !== null}
              onEdit={() => openForm(pkg._id)}
              onToggle={() => toggle(pkg)}
              onDelete={() => remove(pkg)}
            />
          )
        )}
      </Section>
    </Page>
  );
}

export default ownerScreen(PartnerPackages);
