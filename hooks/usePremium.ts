import { useState, useCallback } from 'react';
import { Alert } from 'react-native';
import { useSettingsStore } from '../store/settingsStore';
import { PRODUCT_ID } from '../constants/config';

// Returns the Purchases module only if RevenueCat has been configured
// (configure is skipped in _layout.tsx when no API key is set, e.g. in dev).
async function getConfiguredPurchases(): Promise<any | null> {
  try {
    const Purchases = require('react-native-purchases').default;
    const configured = await Purchases.isConfigured();
    return configured ? Purchases : null;
  } catch {
    return null;
  }
}

export function usePremium() {
  const { isPremium, setPremium } = useSettingsStore();
  const [products, setProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const purchasePremium = useCallback(async () => {
    const Purchases = await getConfiguredPurchases();
    if (!Purchases) {
      Alert.alert('Unavailable', 'Purchases are not available right now. Please try again later.');
      return false;
    }
    try {
      setIsLoading(true);
      const { customerInfo } = await Purchases.purchaseProduct(PRODUCT_ID);
      const isPremiumUser = customerInfo.entitlements.active['premium'] !== undefined;
      if (isPremiumUser) {
        await setPremium(true);
      }
      setIsLoading(false);
      return isPremiumUser;
    } catch (err: any) {
      setIsLoading(false);
      if (!err.userCancelled) {
        Alert.alert('Purchase Failed', 'Please try again later.');
      }
      return false;
    }
  }, [setPremium]);

  const restorePurchases = useCallback(async () => {
    const Purchases = await getConfiguredPurchases();
    if (!Purchases) {
      Alert.alert('Unavailable', 'Purchases are not available right now. Please try again later.');
      return false;
    }
    try {
      setIsLoading(true);
      const { customerInfo } = await Purchases.restorePurchases();
      const isPremiumUser = customerInfo.entitlements.active['premium'] !== undefined;
      if (isPremiumUser) {
        await setPremium(true);
        Alert.alert('Restored', 'Your premium purchase has been restored.');
      } else {
        Alert.alert('No Purchase Found', 'No previous premium purchase was found.');
      }
      setIsLoading(false);
      return isPremiumUser;
    } catch (err) {
      setIsLoading(false);
      Alert.alert('Restore Failed', 'Could not restore purchases. Please try again.');
      return false;
    }
  }, [setPremium]);

  const loadProducts = useCallback(async () => {
    const Purchases = await getConfiguredPurchases();
    if (!Purchases) return;
    try {
      const offerings = await Purchases.getOfferings();
      if (offerings.current && offerings.current.availablePackages) {
        setProducts(offerings.current.availablePackages);
      }
    } catch (err) {
      // Non-fatal: store not reachable or key misconfigured — UI falls back to default price label
      console.warn('RevenueCat offerings unavailable:', (err as Error)?.message);
    }
  }, []);

  const checkPremiumStatus = useCallback(async () => {
    const Purchases = await getConfiguredPurchases();
    if (!Purchases) return;
    try {
      const { customerInfo } = await Purchases.getCustomerInfo();
      const isPremiumUser = customerInfo.entitlements.active['premium'] !== undefined;
      if (isPremiumUser !== isPremium) {
        await setPremium(isPremiumUser);
      }
    } catch (err) {
      console.warn('RevenueCat status check failed:', (err as Error)?.message);
    }
  }, [isPremium, setPremium]);

  return {
    isPremium,
    products,
    isLoading,
    purchasePremium,
    restorePurchases,
    loadProducts,
    checkPremiumStatus,
  };
}
