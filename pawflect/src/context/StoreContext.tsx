import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { SEED_SETTINGS } from '../data/seedData';
import { storeService } from '../services/storeService';
import type { Category, Product, Review, SiteSettings } from '../types/store';

interface StoreContextValue {
  products: Product[];
  categories: Category[];
  reviews: Review[];
  siteSettings: SiteSettings;
  loading: boolean;
  isSupabaseLive: boolean;
  refreshStore: () => Promise<void>;
  getCategoryById: (id: string) => Category | undefined;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(SEED_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [isSupabaseLive, setIsSupabaseLive] = useState(storeService.isUsingSupabase());

  const refreshStore = useCallback(async () => {
    setIsSupabaseLive(storeService.isUsingSupabase());
    const [prods, cats, revs, settings] = await Promise.all([
      storeService.getProducts(),
      storeService.getCategories(),
      storeService.getReviews(),
      storeService.getSiteSettings(),
    ]);
    setProducts(prods);
    setCategories(cats);
    setReviews(revs);
    setSiteSettings(settings);
    setLoading(false);
  }, []);

  useEffect(() => {
    refreshStore();
  }, [refreshStore]);

  const getCategoryById = useCallback(
    (id: string) => categories.find((c) => c.id === id),
    [categories]
  );

  return (
    <StoreContext.Provider
      value={{
        products,
        categories,
        reviews,
        siteSettings,
        loading,
        isSupabaseLive,
        refreshStore,
        getCategoryById,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
