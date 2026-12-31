import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { CheckCircle2, Database, Lock, RefreshCw } from 'lucide-react';
import {
  type CartItem,
  type CategoryItem,
  type CategoryKey,
  type Product,
} from './data/storeData';
import { useStore } from './context/StoreContext';
import { LogoLoader } from './components/LogoLoader';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { CategoryShowcase } from './components/CategoryShowcase';
import { CategorySections } from './components/CategorySections';
import { VideoShowcaseSection } from './components/VideoShowcaseSection';
import { EditorialHighlight } from './components/EditorialHighlight';
import { ProductCatalog } from './components/ProductCatalog';
import { TrustAndReviews } from './components/TrustAndReviews';
import { ResellerAndContact } from './components/ResellerAndContact';
import { Footer } from './components/Footer';
import { CategoryPage } from './components/CategoryPage';
import { ProductDetailsPage } from './components/ProductDetailsPage';
import { CartPage } from './components/CartPage';
import { CheckoutPage } from './components/CheckoutPage';
import { CustomerDashboard } from './components/CustomerDashboard';
import { AdminDashboard } from './components/admin/AdminDashboard';

const CART_STORAGE_KEY = 'tawhid_fashion_cart_v1';
const WISHLIST_STORAGE_KEY = 'tawhid_fashion_wishlist_v1';

type PageRoute =
  | { view: 'home' }
  | { view: 'category'; categoryKey: Exclude<CategoryKey, 'all'> }
  | { view: 'product'; productId: string }
  | { view: 'cart' }
  | { view: 'checkout' }
  | { view: 'account' }
  | { view: 'admin' };

function isAdminLocation(): boolean {
  const path = window.location.pathname.replace(/\/+$/, '');
  return path === '/admin' || window.location.hash === '#/admin';
}

function parseRouteFromLocation(
  categories: CategoryItem[],
  products: Product[]
): PageRoute {
  if (isAdminLocation()) {
    return { view: 'admin' };
  }
  const hash = window.location.hash;
  if (hash.startsWith('#/category/')) {
    const key = hash.replace('#/category/', '').trim();
    if (key && key !== 'all') {
      if (categories.length === 0 || categories.some((c) => c.key === key)) {
        return { view: 'category', categoryKey: key };
      }
    }
  }
  if (hash.startsWith('#/product/')) {
    const id = hash.replace('#/product/', '').trim();
    if (id) {
      if (products.length === 0 || products.some((p) => p.id === id)) {
        return { view: 'product', productId: id };
      }
    }
  }
  if (hash === '#/cart') return { view: 'cart' };
  if (hash === '#/checkout') return { view: 'checkout' };
  if (hash === '#/account') return { view: 'account' };
  return { view: 'home' };
}

function getPageLoaderLabel(r: PageRoute, categories: CategoryItem[]): string {
  if (r.view === 'admin') return 'অ্যাডমিন ড্যাশবোর্ড লোড হচ্ছে...';
  if (r.view === 'category') {
    const meta = categories.find((c) => c.key === r.categoryKey);
    return meta ? `${meta.titleBn} কালেকশন লোড হচ্ছে...` : 'কালেকশন লোড হচ্ছে...';
  }
  if (r.view === 'product') return 'পণ্যের বিস্তারিত লোড হচ্ছে...';
  if (r.view === 'cart') return 'আপনার শপিং ব্যাগ লোড হচ্ছে...';
  if (r.view === 'checkout') return 'চেকআউট পেজ লোড হচ্ছে...';
  if (r.view === 'account') return 'আপনার ড্যাশবোর্ড লোড হচ্ছে...';
  return 'বিশ্বাসে নেই কোনো ছাড় · পিওর কটনে প্রিমিয়াম উপহার';
}

function getRouteKey(r: PageRoute): string {
  if (r.view === 'category') return `category:${r.categoryKey}`;
  if (r.view === 'product') return `product:${r.productId}`;
  return r.view;
}

export default function App() {
  const {
    company,
    categories,
    products,
    loading: storeLoading,
    error: storeError,
    dbStatus,
    refreshStorefront,
  } = useStore();

  const [route, setRoute] = useState<PageRoute>(() => parseRouteFromLocation([], []));
  const [loader, setLoader] = useState<{ id: number; label: string } | null>(() => {
    const initial = parseRouteFromLocation([], []);
    return {
      id: 1,
      label: getPageLoaderLabel(initial, []),
    };
  });
  const [activeCategory, setActiveCategory] = useState<CategoryKey>('all');
  const [toast, setToast] = useState<{ message: string; showCartLink?: boolean } | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  const triggerLoader = useCallback(
    (nextRoute: PageRoute) => {
      setLoader({ id: Date.now(), label: getPageLoaderLabel(nextRoute, categories) });
    },
    [categories]
  );

  const handleLoaderFinish = useCallback(() => {
    setLoader(null);
  }, []);

  useEffect(() => {
    const syncLocation = () => {
      const next = parseRouteFromLocation(categories, products);
      setRoute((prev) => {
        if (getRouteKey(prev) !== getRouteKey(next)) {
          triggerLoader(next);
          window.scrollTo({ top: 0 });
        }
        return next;
      });
    };
    window.addEventListener('hashchange', syncLocation);
    window.addEventListener('popstate', syncLocation);
    return () => {
      window.removeEventListener('hashchange', syncLocation);
      window.removeEventListener('popstate', syncLocation);
    };
  }, [categories, products, triggerLoader]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [wishlistIds]);

  // Automatically remove deleted products from cart & wishlist, and sync latest DB product details
  useEffect(() => {
    if (storeLoading) return;
    setCart((prev) => {
      if (prev.length === 0) return prev;
      const next: CartItem[] = [];
      let changed = false;
      for (const item of prev) {
        const live = products.find(
          (p) => p.id === item.product.id || p.code === item.product.code
        );
        if (!live) {
          changed = true;
          continue;
        }
        const qty = Math.min(live.stockCount > 0 ? live.stockCount : item.quantity, item.quantity);
        if (
          live.id !== item.product.id ||
          live.price !== item.product.price ||
          live.nameBn !== item.product.nameBn ||
          live.image !== item.product.image ||
          qty !== item.quantity
        ) {
          changed = true;
        }
        next.push({ ...item, product: live, quantity: qty });
      }
      return changed ? next : prev;
    });

    setWishlistIds((prev) => {
      if (prev.length === 0) return prev;
      const validIds = new Set(products.map((p) => p.id));
      const next = prev.filter((id) => validIds.has(id));
      return next.length === prev.length ? prev : next;
    });
  }, [products, storeLoading]);

  const navigate = useCallback(
    (nextRoute: PageRoute) => {
      if (getRouteKey(route) !== getRouteKey(nextRoute)) {
        triggerLoader(nextRoute);
      }
      setRoute(nextRoute);

      if (nextRoute.view === 'admin') {
        if (window.location.pathname !== '/admin') {
          window.history.pushState({}, '', '/admin');
        }
        window.scrollTo({ top: 0 });
        return;
      }

      if (window.location.pathname === '/admin') {
        window.history.pushState({}, '', '/');
      }

      if (nextRoute.view === 'home') {
        window.location.hash = '#home';
        window.scrollTo({ top: 0 });
      } else if (nextRoute.view === 'category') {
        window.location.hash = `#/category/${nextRoute.categoryKey}`;
        window.scrollTo({ top: 0 });
      } else if (nextRoute.view === 'product') {
        window.location.hash = `#/product/${nextRoute.productId}`;
        window.scrollTo({ top: 0 });
      } else if (nextRoute.view === 'cart') {
        window.location.hash = '#/cart';
        window.scrollTo({ top: 0 });
      } else if (nextRoute.view === 'checkout') {
        window.location.hash = '#/checkout';
        window.scrollTo({ top: 0 });
      } else if (nextRoute.view === 'account') {
        window.location.hash = '#/account';
        window.scrollTo({ top: 0 });
      }
    },
    [route, triggerLoader]
  );

  const handleNavigateSection = useCallback(
    (sectionId: string) => {
      if (route.view !== 'home') {
        const homeRoute: PageRoute = { view: 'home' };
        triggerLoader(homeRoute);
        setRoute(homeRoute);
        if (window.location.pathname === '/admin') {
          window.history.pushState({}, '', '/');
        }
        window.location.hash = `#${sectionId}`;
        window.setTimeout(() => {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      } else {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }
    },
    [route.view, triggerLoader]
  );

  const showToast = (message: string, showCartLink = false) => {
    setToast({ message, showCartLink });
    window.setTimeout(() => {
      setToast((curr) => (curr?.message === message ? null : curr));
    }, 2800);
  };

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const handleAddToCart = (product: Product, size: string, quantity = 1, color?: string) => {
    const normalizedColor = color?.trim() || '';
    setCart((prev) => {
      const existingIdx = prev.findIndex(
        (item) =>
          item.product.id === product.id &&
          item.size === size &&
          (item.color || '') === normalizedColor
      );
      if (existingIdx >= 0) {
        const updated = [...prev];
        updated[existingIdx] = {
          ...updated[existingIdx],
          quantity: Math.min(product.stockCount, updated[existingIdx].quantity + quantity),
        };
        return updated;
      }
      return [...prev, { product, size, color: normalizedColor || undefined, quantity }];
    });
    showToast(`"${product.nameBn}" ব্যাগে যোগ হয়েছে`, true);
  };

  const handleBuyNow = (product: Product, size: string, quantity: number, color?: string) => {
    handleAddToCart(product, size, quantity, color);
    navigate({ view: 'checkout' });
  };

  const handleQuickAdd = (product: Product) => {
    handleAddToCart(product, product.sizes[0] || 'ফ্রি সাইজ', 1, product.colors?.[0] || '');
  };

  const handleUpdateQty = (productId: string, size: string, delta: number, color?: string) => {
    const normalizedColor = color?.trim() || '';
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id !== productId || item.size !== size || (item.color || '') !== normalizedColor) return item;
          const nextQty = item.quantity + delta;
          if (nextQty <= 0) return null;
          return { ...item, quantity: Math.min(item.product.stockCount, nextQty) };
        })
        .filter((item): item is CartItem => item !== null)
    );
  };

  const handleRemoveItem = (productId: string, size: string, color?: string) => {
    const normalizedColor = color?.trim() || '';
    setCart((prev) =>
      prev.filter(
        (item) =>
          !(
            item.product.id === productId &&
            item.size === size &&
            (item.color || '') === normalizedColor
          )
      )
    );
  };

  const handleClearCart = () => setCart([]);

  const handleToggleWishlist = (id: string) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(id);
      showToast(exists ? 'পছন্দের তালিকা থেকে সরানো হয়েছে' : 'পছন্দের তালিকায় যুক্ত হয়েছে');
      return exists ? prev.filter((item) => item !== id) : [...prev, id];
    });
  };

  const activeProduct =
    route.view === 'product'
      ? products.find((p) => p.id === route.productId) || products[0] || null
      : null;

  // Render full /admin dashboard without storefront chrome
  if (route.view === 'admin') {
    return (
      <MotionConfig reducedMotion="user">
        {loader && (
          <LogoLoader
            key={loader.id}
            label={loader.label}
            durationMs={2300}
            onFinish={handleLoaderFinish}
          />
        )}
        <AdminDashboard
          onBackToStore={() => navigate({ view: 'home' })}
          onDataChanged={refreshStorefront}
        />
      </MotionConfig>
    );
  }

  // Branded setup notice when MongoDB is disconnected or missing URI
  const isDisconnected = !storeLoading && (Boolean(storeError) || !company);

  return (
    <MotionConfig reducedMotion="user">
      {loader && (
        <LogoLoader
          key={loader.id}
          label={loader.label}
          durationMs={2300}
          onFinish={handleLoaderFinish}
        />
      )}

      {isDisconnected ? (
        <div className="min-h-screen bg-[#160309] text-[#F8F1E4] flex items-center justify-center px-4 py-12">
          <div className="max-w-lg w-full bg-[#210710] border border-[#C9A25E]/35 rounded-2xl p-8 text-center shadow-2xl space-y-5">
            <div className="w-16 h-16 mx-auto rounded-full bg-[#C9A25E]/15 border border-[#C9A25E]/40 flex items-center justify-center text-[#E4C993]">
              <Database className="w-7 h-7" />
            </div>
            <div>
              <p className="text-xs tracking-wider text-[#E4C993] mb-1">
                {dbStatus === 'missing_uri' ? 'ডাটাবেস কনফিগারেশন প্রয়োজন' : 'MongoDB সংযোগ অপেক্ষমাণ'}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#FFF9EE]">
                তাওহীদ ফ্যাশন হাউজ
              </h1>
            </div>
            <p className="text-sm text-[#DFD0B7] leading-relaxed">
              এই স্টোরফ্রন্টের সব পণ্য, ক্যাটাগরি, ভিডিও ও কোম্পানির তথ্য সরাসরি MongoDB থেকে লোড হয়।
              অনুগ্রহ করে <span className="text-[#E4C993] font-semibold">Settings → Secrets</span> প্যানেলে{' '}
              <code className="px-1.5 py-0.5 rounded bg-black/40 text-[#F3E2BE]">MONGODB_URI</code> সেট করে সার্ভার রিস্টার্ট করুন।
            </p>
            {storeError && (
              <p className="text-xs text-[#F59CA8] bg-black/30 border border-[#F59CA8]/25 rounded-lg p-3 break-words">
                {storeError}
              </p>
            )}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={refreshStorefront}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#C9A25E] hover:bg-[#DFC086] text-[#1A040B] font-semibold text-sm transition-colors cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>পুনরায় চেষ্টা করুন</span>
              </button>
              <button
                type="button"
                onClick={() => navigate({ view: 'admin' })}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-[#C9A25E]/45 text-[#F3E2BE] hover:bg-[#C9A25E]/15 font-semibold text-sm transition-colors cursor-pointer"
              >
                <Lock className="w-4 h-4" />
                <span>অ্যাডমিন প্যানেল (/admin)</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#1D1215]">
          <Navbar
            cartCount={cartCount}
            onOpenCart={() => navigate({ view: 'cart' })}
            onOpenAccount={() => navigate({ view: 'account' })}
            onNavigateSection={handleNavigateSection}
            onOpenCategoryPage={(key) => navigate({ view: 'category', categoryKey: key })}
            onOpenProduct={(product) => navigate({ view: 'product', productId: product.id })}
          />

          <main className="flex-1">
            {route.view === 'home' && (
              <>
                <HeroSection />
                <CategoryShowcase
                  activeCategory={activeCategory}
                  onSelectCategory={setActiveCategory}
                  onOpenCategoryPage={(key) =>
                    navigate({ view: 'category', categoryKey: key })
                  }
                />
                <VideoShowcaseSection
                  onSelectProduct={(product) =>
                    navigate({ view: 'product', productId: product.id })
                  }
                />
                <CategorySections
                  wishlistIds={wishlistIds}
                  onToggleWishlist={handleToggleWishlist}
                  onQuickAdd={handleQuickAdd}
                  onSelectProduct={(product) =>
                    navigate({ view: 'product', productId: product.id })
                  }
                  onOpenCategoryPage={(key) =>
                    navigate({ view: 'category', categoryKey: key })
                  }
                />
                <EditorialHighlight
                  onOpenCategoryPage={(key) =>
                    navigate({ view: 'category', categoryKey: key })
                  }
                />
                <ProductCatalog
                  activeCategory={activeCategory}
                  onCategoryChange={setActiveCategory}
                  wishlistIds={wishlistIds}
                  onToggleWishlist={handleToggleWishlist}
                  onQuickAdd={handleQuickAdd}
                  onSelectProduct={(product) =>
                    navigate({ view: 'product', productId: product.id })
                  }
                />
                <TrustAndReviews />
                <ResellerAndContact />
              </>
            )}

            {route.view === 'category' && (
              <CategoryPage
                categoryKey={route.categoryKey}
                wishlistIds={wishlistIds}
                onToggleWishlist={handleToggleWishlist}
                onQuickAdd={handleQuickAdd}
                onSelectProduct={(product) =>
                  navigate({ view: 'product', productId: product.id })
                }
                onSwitchCategory={(key) =>
                  navigate({ view: 'category', categoryKey: key })
                }
                onBackHome={() => navigate({ view: 'home' })}
              />
            )}

            {route.view === 'product' && activeProduct && (
              <ProductDetailsPage
                product={activeProduct}
                isWishlisted={wishlistIds.includes(activeProduct.id)}
                onToggleWishlist={handleToggleWishlist}
                onAddToCart={handleAddToCart}
                onBuyNow={handleBuyNow}
                onOpenProduct={(p) => navigate({ view: 'product', productId: p.id })}
                onBackHome={() => navigate({ view: 'home' })}
              />
            )}

            {route.view === 'cart' && (
              <CartPage
                items={cart}
                onUpdateQty={handleUpdateQty}
                onRemoveItem={handleRemoveItem}
                onProceedCheckout={() => navigate({ view: 'checkout' })}
                onBackHome={() => navigate({ view: 'home' })}
                onOpenProduct={(id) => navigate({ view: 'product', productId: id })}
              />
            )}

            {route.view === 'checkout' && (
              <CheckoutPage
                items={cart}
                onClearCart={handleClearCart}
                onBackToCart={() => navigate({ view: 'cart' })}
                onBackHome={() => navigate({ view: 'home' })}
                onOpenAccount={() => navigate({ view: 'account' })}
              />
            )}

            {route.view === 'account' && (
              <CustomerDashboard onBackHome={() => navigate({ view: 'home' })} />
            )}
          </main>

          <Footer onNavigateSection={handleNavigateSection} />

          {/* Subtle Transient Toast Notification with Quick Cart Page Link */}
          <AnimatePresence>
            {toast && (
              <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.96 }}
                transition={{ duration: 0.22 }}
                className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 sm:px-5 py-3 rounded-xl bg-[#160309] text-[#F8EBCE] border border-[#C9A25E]/40 shadow-2xl flex items-center gap-3 text-xs sm:text-sm font-medium max-w-[92vw]"
                role="status"
                aria-live="polite"
              >
                <CheckCircle2 className="w-4 h-4 text-[#E4C993] shrink-0" />
                <span className="truncate">{toast.message}</span>
                {toast.showCartLink && (
                  <button
                    type="button"
                    onClick={() => {
                      setToast(null);
                      navigate({ view: 'cart' });
                    }}
                    className="text-[#E4C993] hover:text-white underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer font-semibold"
                  >
                    ব্যাগ দেখুন
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </MotionConfig>
  );
}
