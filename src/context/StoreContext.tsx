import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  type CategoryItem,
  type CompanyInfo,
  type Product,
  type TestimonialItem,
  type VideoReelItem,
} from '../data/storeData';

interface StoreContextValue {
  company: CompanyInfo | null;
  categories: CategoryItem[];
  products: Product[];
  testimonials: TestimonialItem[];
  videoReels: VideoReelItem[];
  loading: boolean;
  error: string | null;
  dbStatus: string;
  refreshStorefront: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [company, setCompany] = useState<CompanyInfo | null>(null);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [videoReels, setVideoReels] = useState<VideoReelItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dbStatus, setDbStatus] = useState('connecting');

  const refreshStorefront = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/storefront');
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setDbStatus(body.dbStatus || 'error');
        setError(body.message || body.error || 'Unable to load storefront from MongoDB.');
        setLoading(false);
        return;
      }
      const data = await res.json();
      setCompany(data.company || null);
      setCategories(Array.isArray(data.categories) ? data.categories : []);
      setProducts(Array.isArray(data.products) ? data.products : []);
      setTestimonials(Array.isArray(data.testimonials) ? data.testimonials : []);
      setVideoReels(Array.isArray(data.videoReels) ? data.videoReels : []);
      setDbStatus('connected');
    } catch (err) {
      setDbStatus('error');
      setError(err instanceof Error ? err.message : 'Network error loading MongoDB storefront.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshStorefront();
  }, [refreshStorefront]);

  return (
    <StoreContext.Provider
      value={{
        company,
        categories,
        products,
        testimonials,
        videoReels,
        loading,
        error,
        dbStatus,
        refreshStorefront,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
