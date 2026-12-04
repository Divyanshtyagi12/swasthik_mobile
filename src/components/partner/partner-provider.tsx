import { Redirect } from 'expo-router';
import { type ComponentType, createContext, type ReactNode, useContext } from 'react';

import { LoadStatus } from '@/components/ui/feedback';
import { useAuthData } from '@/lib/auth/useAuthData';
import { useAuthUser } from '@/lib/auth/useAuthUser';
import { AuthUser } from '@/lib/firebase/types';
import { ShopDocumentRecord, ShopRecord, ShopServiceRecord } from '@/types/shop';

interface PartnerShopResponse {
  shop: ShopRecord | null;
  services?: ShopServiceRecord[];
  documents?: ShopDocumentRecord[];
  // Upcoming bookings still waiting for the centre to confirm.
  pendingBookings?: number;
}

interface Partner {
  user: AuthUser | null;
  // Still finding out who the user is and whether they have a centre.
  loading: boolean;
  error: string;
  refreshing: boolean;
  reload: () => void;
  shop: ShopRecord | null;
  services: ShopServiceRecord[];
  documents: ShopDocumentRecord[];
  pendingBookings: number;
  setShop: (shop: ShopRecord) => void;
  setServices: (update: (services: ShopServiceRecord[]) => ShopServiceRecord[]) => void;
  setDocuments: (update: (documents: ShopDocumentRecord[]) => ShopDocumentRecord[]) => void;
  setPendingBookings: (count: number) => void;
}

const PartnerContext = createContext<Partner | null>(null);

// Loads the owner's application once for every partner screen.
export function PartnerProvider({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuthUser();

  const { data, error, refreshing, reload, setData } = useAuthData<PartnerShopResponse>(
    user,
    '/api/partner/shop'
  );

  return (
    <PartnerContext.Provider
      value={{
        user,
        loading: authLoading || (user !== null && !data),
        error,
        refreshing,
        reload,
        shop: data?.shop ?? null,
        services: data?.services ?? [],
        documents: data?.documents ?? [],
        pendingBookings: data?.pendingBookings ?? 0,
        setShop: (shop) => setData((current) => ({ ...current, shop })),
        setServices: (update) =>
          setData((current) => ({ ...current, services: update(current.services ?? []) })),
        setDocuments: (update) =>
          setData((current) => ({ ...current, documents: update(current.documents ?? []) })),
        setPendingBookings: (pendingBookings) =>
          setData((current) => ({ ...current, pendingBookings })),
      }}>
      {children}
    </PartnerContext.Provider>
  );
}

export function usePartner() {
  const partner = useContext(PartnerContext);

  if (!partner) {
    throw new Error('usePartner must be used inside PartnerProvider');
  }

  return partner;
}

// For screens wrapped in ownerScreen.
export function useOwnerShop() {
  const { user, shop, ...rest } = usePartner();

  if (!user || !shop) {
    throw new Error('useOwnerShop needs a logged-in owner with a shop');
  }

  return { ...rest, user, shop };
}

// A screen only for owners with an application. Everyone else goes to the
// register screen.
export function ownerScreen(Screen: ComponentType) {
  return function OwnerScreen() {
    const { user, shop, loading, error, refreshing, reload } = usePartner();

    if (loading) {
      return <LoadStatus error={error} refreshing={refreshing} onRetry={reload} />;
    }

    return user && shop ? <Screen /> : <Redirect href="/partner/register" />;
  };
}
