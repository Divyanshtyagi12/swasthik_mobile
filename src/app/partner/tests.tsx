import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import { ownerScreen, useOwnerShop } from '@/components/partner/partner-provider';
import { Button } from '@/components/ui/button';
import { ErrorText } from '@/components/ui/feedback';
import { Page } from '@/components/ui/page';
import { PageHeading, Section } from '@/components/ui/section';
import { Select } from '@/components/ui/select';
import { TextField } from '@/components/ui/text-field';
import { authFetch } from '@/lib/auth/authFetch';
import { confirm } from '@/lib/confirm';
import { errorMessage } from '@/lib/errorMessage';
import { AuthUser } from '@/lib/firebase/types';
import { CatalogueService, ShopServiceRecord } from '@/types/shop';

// What an owner sets for a test. The API turns the text into numbers.
interface Terms {
  price: string;
  durationMinutes: string;
  discountPercentage: string;
}

function TermsFields({
  terms,
  onChange,
  disabled,
}: {
  terms: Terms;
  onChange: (terms: Terms) => void;
  disabled: boolean;
}) {
  return (
    <View className="flex-row gap-3">
      <TextField
        label="Price (₹)"
        className="flex-1"
        inputMode="decimal"
        editable={!disabled}
        value={terms.price}
        onChangeText={(price) => onChange({ ...terms, price })}
      />
      <TextField
        label="Minutes"
        className="flex-1"
        inputMode="numeric"
        editable={!disabled}
        value={terms.durationMinutes}
        onChangeText={(durationMinutes) => onChange({ ...terms, durationMinutes })}
      />
      <TextField
        label="Discount %"
        className="flex-1"
        inputMode="decimal"
        editable={!disabled}
        value={terms.discountPercentage}
        onChangeText={(discountPercentage) => onChange({ ...terms, discountPercentage })}
      />
    </View>
  );
}

const toTerms = (service: ShopServiceRecord): Terms => ({
  price: String(service.price),
  durationMinutes: String(service.durationMinutes),
  discountPercentage: String(service.discountPercentage || 0),
});

// An empty price would be saved as 0, so a test could go live for free.
const missingTerm = (terms: Terms) =>
  !terms.price.trim() ? 'Enter the price' : !terms.durationMinutes.trim() ? 'Enter the minutes' : '';

function ServiceCard({
  user,
  service,
  canRemove,
  offersHome,
  onUpdated,
  onRemoved,
}: {
  user: AuthUser;
  service: ShopServiceRecord;
  canRemove: boolean;
  // The centre offers home collection, so each test can say yes or no.
  offersHome: boolean;
  onUpdated: (service: ShopServiceRecord) => void;
  onRemoved: () => void;
}) {
  const saved = toTerms(service);

  const [terms, setTerms] = useState(saved);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const { name, category } = service.serviceId;

  const changed = JSON.stringify(terms) !== JSON.stringify(saved);

  const path = `/api/partner/shop/services/${service._id}`;

  const atHome = service.homeCollection !== false;

  const update = async (
    body: Terms | { isAvailable: boolean } | { homeCollection: boolean }
  ) => {
    setBusy(true);
    setError('');

    try {
      const result = await authFetch<{ shopService: ShopServiceRecord }>(user, path, {
        method: 'PATCH',
        body: JSON.stringify(body),
      });

      onUpdated(result.shopService);
    } catch (error) {
      setError(errorMessage(error, 'Update failed'));
    }

    setBusy(false);
  };

  const saveTerms = () => {
    const missing = missingTerm(terms);

    if (missing) {
      setError(missing);
    } else {
      update(terms);
    }
  };

  const remove = async () => {
    if (!(await confirm(`Remove ${name}?`, 'Remove'))) {
      return;
    }

    setBusy(true);
    setError('');

    try {
      await authFetch(user, path, { method: 'DELETE' });

      onRemoved();
    } catch (error) {
      setError(errorMessage(error, 'Remove failed'));
      setBusy(false);
    }
  };

  return (
    <View className="gap-3 rounded-lg border border-gray-200 p-4">
      <View>
        <Text className="text-base font-medium text-gray-900">{name}</Text>
        <Text className="text-sm text-gray-600">
          {category}
          {service.isAvailable ? '' : ' · Unavailable'}
          {offersHome ? (atHome ? ' · Home collection' : ' · Centre visit only') : ''}
        </Text>
      </View>

      <TermsFields terms={terms} onChange={setTerms} disabled={busy} />

      <View className="flex-row flex-wrap items-center gap-x-5 gap-y-2">
        {changed && (
          <Button
            title="Save"
            accessibilityLabel={`Save ${name}`}
            disabled={busy}
            onPress={saveTerms}
          />
        )}
        <Button
          variant="link"
          title={service.isAvailable ? 'Mark unavailable' : 'Mark available'}
          accessibilityLabel={`Mark ${name} ${service.isAvailable ? 'unavailable' : 'available'}`}
          disabled={busy}
          onPress={() => update({ isAvailable: !service.isAvailable })}
        />
        {offersHome && (
          <Button
            variant="link"
            title={atHome ? 'Centre visit only' : 'Allow home collection'}
            accessibilityLabel={
              atHome ? `Make ${name} centre visit only` : `Allow home collection for ${name}`
            }
            disabled={busy}
            onPress={() => update({ homeCollection: !atHome })}
          />
        )}
        {canRemove && (
          <Button
            variant="dangerLink"
            title="Remove"
            accessibilityLabel={`Remove ${name}`}
            disabled={busy}
            onPress={remove}
          />
        )}
      </View>

      <ErrorText message={error} />
    </View>
  );
}

const NEW_TERMS: Terms = { price: '', durationMinutes: '30', discountPercentage: '0' };

function AddTest() {
  const { user, services, setServices } = useOwnerShop();

  const [catalogue, setCatalogue] = useState<CatalogueService[]>([]);
  const [serviceId, setServiceId] = useState('');
  const [terms, setTerms] = useState(NEW_TERMS);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const result = await authFetch<{ catalogue: CatalogueService[] }>(
          user,
          '/api/partner/shop/services'
        );

        if (!cancelled) {
          setCatalogue(result.catalogue);
        }
      } catch (error) {
        if (!cancelled) {
          setError(errorMessage(error, 'Failed to load tests'));
        }
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [user]);

  const addedIds = new Set(services.map((service) => service.serviceId._id));

  const add = async () => {
    const missing = serviceId ? missingTerm(terms) : 'Choose a test';

    if (missing) {
      setError(missing);
      return;
    }

    setAdding(true);
    setError('');

    try {
      const result = await authFetch<{ shopService: ShopServiceRecord }>(
        user,
        '/api/partner/shop/services',
        { method: 'POST', body: JSON.stringify({ serviceId, ...terms }) }
      );

      setServices((current) => [...current, result.shopService]);
      setServiceId('');
      setTerms(NEW_TERMS);
    } catch (error) {
      setError(errorMessage(error, 'Failed to add test'));
    }

    setAdding(false);
  };

  return (
    <Section title="Add a test">
      <Select
        label="Test"
        placeholder="Choose a test"
        options={catalogue
          .filter((service) => !addedIds.has(service._id))
          .map((service) => [service._id, `${service.name} (${service.category})`] as const)}
        value={serviceId}
        onChange={setServiceId}
        disabled={adding}
      />
      <TermsFields terms={terms} onChange={setTerms} disabled={adding} />
      <ErrorText message={error} />
      <Button title={adding ? 'Adding...' : 'Add test'} disabled={adding} onPress={add} />
      <Text className="text-xs text-gray-500">
        Can&apos;t find a test? Ask Swasthik support to add it to the catalogue.
      </Text>
    </Section>
  );
}

function PartnerTests() {
  const { user, shop, services, setServices } = useOwnerShop();

  const live = services.filter((service) => service.isAvailable).length;

  if (shop.status === 'suspended') {
    return (
      <Page>
        <PageHeading
          title="My Tests"
          description="Tests can't be changed while your centre is suspended."
        />
      </Page>
    );
  }

  return (
    <Page>
      <PageHeading
        title="My Tests"
        description="Choose the tests your centre offers and set their prices, duration and any discount."
      />

      <Section title={`Tests (${live} available)`}>
        {shop.status === 'approved' && (
          <Text className="text-sm text-gray-600">
            Your centre is live, so changes here are shown to customers straight away.
          </Text>
        )}

        {services.length === 0 && (
          <Text className="text-sm text-gray-600">No tests added yet.</Text>
        )}

        {services.map((service) => (
          <ServiceCard
            // Starts again after a save, so the boxes show the saved values.
            key={`${service._id} ${JSON.stringify(toTerms(service))}`}
            user={user}
            service={service}
            canRemove={shop.status !== 'approved'}
            offersHome={shop.homeCollection}
            onUpdated={(updated) =>
              setServices((current) =>
                current.map((item) => (item._id === updated._id ? updated : item))
              )
            }
            onRemoved={() =>
              setServices((current) => current.filter((item) => item._id !== service._id))
            }
          />
        ))}
      </Section>

      <AddTest />
    </Page>
  );
}

export default ownerScreen(PartnerTests);
