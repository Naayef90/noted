import { useState, useCallback } from 'react';
import { Platform, Alert } from 'react-native';
import { useSettingsStore } from '../store/settingsStore';
import { PRODUCT_ID } from '../constants/config';

export function usePremium() {
  const { isPremium, setPremium } = useSettingsStore();
  const [products, setProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const purchasePremium = useCallback(async () => {
    try {
      setIsLoading(true);
      const Purchases = require('react-native-purchases').default;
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
    try {
      setIsLoading(true);
      const Purchases = require('react-native-purchases').default;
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
    try {
      const Purchases = require('react-native-purchases').default;
      const offerings = await Purchases.getOfferings();
      if (offerings.current && offerings.current.availablePackages) {
        setProducts(offerings.current.availablePackages);
      }
    } catch (err) {
      console.error('Failed to load products:', err);
    }
  }, []);

  const checkPremiumStatus = useCallback(async () => {
    try {
      const Purchases = require('react-native-purchases').default;
      const { customerInfo } = await Purchases.getCustomerInfo();
      const isPremiumUser = customerInfo.entitlements.active['premium'] !== undefined;
      if (isPremiumUser !== isPremium) {
        await setPremium(isPremiumUser);
      }
    } catch (err) {
      console.error('Failed to check premium status:', err);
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
