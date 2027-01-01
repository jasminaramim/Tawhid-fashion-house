import { useMemo, useState } from 'react';
import { Check, Eye, Heart, Search, ShoppingBag, SlidersHorizontal } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  type CategoryKey,
  formatBDT,
  type Product,
  toBanglaNumber,
} from '../data/storeData';
import { useStore } from '../context/StoreContext';
import { SafeImage } from './SafeImage';

interface ProductCatalogProps {
  activeCategory: CategoryKey;
  onCategoryChange: (cat: CategoryKey) => void;
  wishlistIds: string[];
  onToggleWishlist: (id: string) => void;
  onQuickAdd: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
}

type SortOption = 'featured' | 'price-asc' | 'price-desc';

export function ProductCatalog({
  activeCategory,
  onCategoryChange,
  wishlistIds,
  onToggleWishlist,
  onQuickAdd,
  onSelectProduct,
}: ProductCatalogProps) {
  const { categories, products } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);

  const INITIAL_VISIBLE = 16;

  const filterTabs = useMemo(
    () => [
      { key: 'all' as CategoryKey, label: 'সব পণ্য' },
      ...categories.map((c) => ({ key: c.key as CategoryKey, label: c.titleBn })),
    ],
    [categories]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchCat = activeCategory === 'all' || p.category === activeCategory;
      const matchQuery =
        !q ||
        p.nameBn.toLowerCase().includes(q) ||
        p.categoryLabelBn.toLowerCase().includes(q) ||
        p.fabricBn.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [activeCategory, products, searchQuery, sortBy]);

  const visibleProducts = useMemo(
    () => (showAll ? filteredProducts : filteredProducts.slice(0, INITIAL_VISIBLE)),
    [filteredProducts, showAll]
  );

  const handleAdd = (product: Product) => {
    onQuickAdd(product);
    setJustAddedId(product.id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === product.id ? null : curr));
    }, 1100);
  };

  return (
    <section id="collection" className="py-16 md:py-24 bg-[#FAF7F2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-sm text-[#8F6B32] tracking-wide mb-2">
              আমাদের নির্বাচিত কালেকশন · {toBanglaNumber(filteredProducts.length)}টি পণ্য
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1D1215] text-balance">
              পিওর কটন ও উৎসবের প্রিমিয়াম সম্ভার
            </h2>
          </div>

          {/* Search & Sort Controls */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#7C6A5B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="পণ্য বা ডিজাইন খুঁজুন..."
                className="w-full sm:w-64 pl-10 pr-4 py-2.5 rounded-lg bg-white border border-[#E2D8C8] text-sm text-[#1D1215] placeholder:text-[#8E7D6C] focus:outline-none focus:border-[#C9A25E] focus:ring-2 focus:ring-[#C9A25E]/20 transition-colors"
              />
            </div>

            <div className="relative inline-flex items-center">
              <SlidersHorizontal className="w-4 h-4 text-[#7C6A5B] absolute left-3.5 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="সাজান"
                className="w-full sm:w-auto pl-10 pr-8 py-2.5 rounded-lg bg-white border border-[#E2D8C8] text-sm font-medium text-[#1D1215] focus:outline-none focus:border-[#C9A25E] cursor-pointer"
              >
                <option value="featured">জনপ্রিয় অনুযায়ী</option>
                <option value="price-asc">দাম: কম থেকে বেশি</option>
                <option value="price-desc">দাম: বেশি থেকে কম</option>
              </select>
            </div>
          </div>
        </div>

        {/* Interactive Segmented Category Filter Bar */}
        <div className="mb-10 overflow-x-auto pb-2">
          <div className="inline-flex items-center gap-1 p-1.5 rounded-xl bg-[#EFE8DC] border border-[#E2D8C8] min-w-max">
            {filterTabs.map((tab) => {
              const active = activeCategory === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => onCategoryChange(tab.key)}
                  className={`relative px-4 py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-[#FFF9EE]'
                      : 'text-[#4C3A30] hover:text-[#1D1215]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="activeFilterBg"
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute inset-0 rounded-lg bg-[#2B0712] shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="py-20 text-center bg-white rounded-2xl border border-[#E2D8C8]">
            <p className="font-display text-xl text-[#1D1215] mb-2">
              দুঃখিত, কোনো পণ্য পাওয়া যায়নি
            </p>
            <p className="text-sm text-[#6E5C4E] mb-6">
              অন্য ক্যাটাগরি নির্বাচন করুন অথবা সার্চ কিওয়ার্ড পরিবর্তন করুন।
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                onCategoryChange('all');
              }}
              className="px-5 py-2.5 rounded-lg bg-[#2B0712] text-[#F3E2BE] text-sm font-semibold hover:bg-[#3F0B1B] transition-colors cursor-pointer"
            >
              সব পণ্য দেখুন
            </button>
          </div>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5"
          >
            <AnimatePresence mode="popLayout">
              {visibleProducts.map((product) => {
                const isWishlisted = wishlistIds.includes(product.id);
                const isJustAdded = justAddedId === product.id;

                return (
                  <motion.article
                    key={product.id}
                    layout
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="group flex flex-col bg-white rounded-xl overflow-hidden border border-[#E8DFD1] hover:border-[#C9A25E]/70 hover:-translate-y-1 transition-all duration-300 shadow-sm hover:shadow-xl hover:shadow-[#2B0712]/8"
                  >
                    {/* Image Stage */}
                    <div className="relative aspect-[4/4] overflow-hidden bg-[#F3ECE2]">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="w-full h-full block cursor-pointer text-left"
                        aria-label={`${product.nameBn} বিস্তারিত দেখুন`}
                      >
                        <SafeImage
                          src={product.image}
                          alt={product.nameBn}
                          className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                        />
                      </button>

                      {/* Wishlist & Quick View Functional Icons */}
                      <div className="absolute top-2 right-2 sm:top-3 sm:right-3 flex flex-col gap-1.5 sm:gap-2">
                        <button
                          type="button"
                          onClick={() => onToggleWishlist(product.id)}
                          aria-label={isWishlisted ? 'পছন্দের তালিকা থেকে সরান' : 'পছন্দের তালিকায় রাখুন'}
                          className={`w-7 h-7 sm:w-9 sm:h-9 rounded-full flex items-center justify-center backdrop-blur-md transition-colors cursor-pointer ${
                            isWishlisted
                              ? 'bg-[#7A1530] text-white'
                              : 'bg-white/90 text-[#2B0712] hover:bg-white'
                          }`}
                        >
                          <Heart
                            className="w-3.5 h-3.5 sm:w-4 sm:h-4"
                            fill={isWishlisted ? 'currentColor' : 'none'}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          aria-label="বিস্তারিত দেখুন"
                          className="w-7 h-7 sm:w-9 sm:h-9 rounded-full flex items-center justify-center bg-white/90 text-[#2B0712] hover:bg-white backdrop-blur-md transition-colors cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        </button>
                      </div>

                      {/* Subtle single unboxed top-left label if tagged */}
                      {product.tag && (
                        <span className="absolute top-2 left-2 sm:top-3 sm:left-3 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded bg-[#160309]/85 text-[#E4C993] text-[10px] sm:text-[11px] font-medium backdrop-blur-sm">
                          {product.tag}
                        </span>
                      )}
                    </div>

                    {/* Clean Card Body (Uniform field order & aligned price baseline) */}
                    <div className="p-3 sm:p-4 flex flex-col flex-1">
                      <div className="flex items-center gap-1.5 text-[10px] sm:text-xs text-[#7D6A5B] mb-1">
                        <span className="truncate">{product.categoryLabelBn}</span>
                        <span aria-hidden="true" className="hidden sm:inline">·</span>
                        <span className="hidden sm:inline tabular-nums">{product.code}</span>
                      </div>

                      <h3 className="font-display text-sm sm:text-base font-semibold text-[#1D1215] leading-snug mb-1 line-clamp-2">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          className="text-left hover:text-[#7A1530] transition-colors cursor-pointer"
                        >
                          {product.nameBn}
                        </button>
                      </h3>

                      <p className="hidden sm:block text-[11px] text-[#6E5C4E] mb-3 truncate">
                        {product.fabricBn}
                      </p>

                      {/* Bottom Aligned Price + Action Row */}
                      <div className="mt-auto pt-2.5 sm:pt-3 border-t border-[#F0E8DA] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-sm sm:text-base font-bold text-[#2B0712] tabular-nums">
                            {formatBDT(product.price)}
                          </span>
                          {product.originalPrice && (
                            <span className="text-[10px] text-[#9A897A] line-through tabular-nums">
                              {formatBDT(product.originalPrice)}
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => handleAdd(product)}
                          className={`w-full sm:w-auto inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
                            isJustAdded
                              ? 'bg-[#07291F] text-[#E4C993]'
                              : 'bg-[#2B0712] hover:bg-[#470E20] text-[#F8EBCE]'
                          }`}
                        >
                          {isJustAdded ? (
                            <>
                              <Check className="w-3 h-3" />
                              <span>যোগ হয়েছে</span>
                            </>
                          ) : (
                            <>
                              <ShoppingBag className="w-3 h-3" />
                              <span>ব্যাগে যোগ</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}

        {/* View All / Show Less Toggle */}
        {filteredProducts.length > INITIAL_VISIBLE && (
          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-xl bg-[#2B0712] hover:bg-[#470E20] text-[#F8EBCE] border border-[#C9A25E]/40 font-semibold text-sm sm:text-base shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all cursor-pointer"
            >
              <span>
                {showAll
                  ? 'কম পণ্য দেখুন'
                  : `সব পণ্য দেখুন (আরও ${toBanglaNumber(filteredProducts.length - INITIAL_VISIBLE)}টি)`}
              </span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
