import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Eye,
  Heart,
  Search,
  ShoppingBag,
  SlidersHorizontal,
} from 'lucide-react';
import { motion } from 'framer-motion';
import {
  type CategoryKey,
  formatBDT,
  type Product,
  toBanglaNumber,
} from '../data/storeData';
import { useStore } from '../context/StoreContext';
import { SafeImage } from './SafeImage';

interface CategoryPageProps {
  categoryKey: Exclude<CategoryKey, 'all'>;
  wishlistIds: string[];
  onToggleWishlist: (id: string) => void;
  onQuickAdd: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
  onSwitchCategory: (key: Exclude<CategoryKey, 'all'>) => void;
  onBackHome: () => void;
}

export function CategoryPage({
  categoryKey,
  wishlistIds,
  onToggleWishlist,
  onQuickAdd,
  onSelectProduct,
  onSwitchCategory,
  onBackHome,
}: CategoryPageProps) {
  const { categories, products } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  useEffect(() => {
    setSearchQuery('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [categoryKey]);

  const categoryMeta =
    categories.find((c) => c.key === categoryKey) || categories[0];

  const items = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (p.category !== categoryKey) return false;
      if (!q) return true;
      return (
        p.nameBn.toLowerCase().includes(q) ||
        p.fabricBn.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q)
      );
    });
    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [categoryKey, products, searchQuery, sortBy]);

  if (!categoryMeta) return null;

  const handleAdd = (product: Product) => {
    onQuickAdd(product);
    setJustAddedId(product.id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === product.id ? null : curr));
    }, 1000);
  };

  return (
    <div className="pt-16 md:pt-20 pb-20 bg-[#FAF7F2] min-h-screen">
      {/* Category Dedicated Hero Banner */}
      <div className="relative overflow-hidden bg-[#07291F] text-[#F8EFE0] border-b border-[#C9A25E]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14 grid md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-8">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-[#E4C993] hover:text-white mb-4 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>হোমে ফিরুন</span>
            </button>
            <p className="text-xs sm:text-sm text-[#DFC086] tracking-wide mb-1">
              {categoryMeta.titleEn} Collection · {toBanglaNumber(items.length)}টি পণ্য
            </p>
            <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-[#FFF9EE] mb-2">
              {categoryMeta.titleBn} কালেকশন
            </h1>
            <p className="text-sm sm:text-base text-[#D3C6AD] max-w-xl">
              {categoryMeta.subtitleBn} — সারা বাংলাদেশে ক্যাশ অন ডেলিভারিতে ঘরে বসেই অর্ডার করুন।
            </p>
          </div>

          <div className="md:col-span-4 flex md:justify-end">
            <div className="w-36 h-44 sm:w-44 sm:h-52 rounded-2xl overflow-hidden border-2 border-[#C9A25E]/45 shadow-2xl bg-[#051C15]">
              <SafeImage
                src={categoryMeta.image}
                alt={categoryMeta.titleBn}
                loading="eager"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Category Switcher Strip & Search/Sort */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#E5DAC8] mb-8">
          <div className="overflow-x-auto pb-1">
            <div className="inline-flex items-center gap-1.5 p-1 rounded-xl bg-[#EFE8DC] border border-[#E2D8C8] min-w-max">
              {categories.map((cat) => {
                const active = cat.key === categoryKey;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => onSwitchCategory(cat.key as Exclude<CategoryKey, 'all'>)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#2B0712] text-[#F8EBCE] shadow-sm'
                        : 'text-[#4C3A30] hover:text-[#1D1215]'
                    }`}
                  >
                    {cat.titleBn}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#7C6A5B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`${categoryMeta.titleBn} খুঁজুন...`}
                className="w-full sm:w-56 pl-10 pr-4 py-2 rounded-lg bg-white border border-[#E2D8C8] text-sm focus:outline-none focus:border-[#C9A25E]"
              />
            </div>

            <div className="relative inline-flex items-center">
              <SlidersHorizontal className="w-4 h-4 text-[#7C6A5B] absolute left-3.5 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc')}
                aria-label="সাজান"
                className="w-full sm:w-auto pl-10 pr-8 py-2 rounded-lg bg-white border border-[#E2D8C8] text-sm font-medium focus:outline-none focus:border-[#C9A25E] cursor-pointer"
              >
                <option value="featured">জনপ্রিয় অনুযায়ী</option>
                <option value="price-asc">দাম: কম থেকে বেশি</option>
                <option value="price-desc">দাম: বেশি থেকে কম</option>
              </select>
            </div>
          </div>
        </div>

        {/* 4-column Desktop / 2-column Mobile Product Grid */}
        {items.length === 0 ? (
          <div className="py-16 text-center bg-white rounded-2xl border border-[#E6DDD0]">
            <p className="font-display text-xl text-[#1D1215] mb-2">
              এই সার্চে কোনো পণ্য পাওয়া যায়নি
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="mt-3 px-5 py-2 rounded-lg bg-[#2B0712] text-[#F3E2BE] text-sm font-semibold cursor-pointer"
            >
              সব {categoryMeta.titleBn} দেখুন
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {items.map((product, idx) => {
              const isWishlisted = wishlistIds.includes(product.id);
              const isJustAdded = justAddedId === product.id;

              return (
                <motion.article
                  key={product.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: idx * 0.04 }}
                  className="group flex flex-col bg-white rounded-xl overflow-hidden border border-[#E8DFD1] hover:border-[#C9A25E] hover:-translate-y-1 transition-all duration-300 shadow-sm hover:shadow-xl hover:shadow-[#2B0712]/8"
                >
                  <div className="relative aspect-[4/4] overflow-hidden bg-[#F2ECE1]">
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="w-full h-full block cursor-pointer"
                    >
                      <SafeImage
                        src={product.image}
                        alt={product.nameBn}
                        className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                      />
                    </button>

                    <div className="absolute top-2 right-2 flex flex-col gap-1.5">
                      <button
                        type="button"
                        onClick={() => onToggleWishlist(product.id)}
                        aria-label="পছন্দের তালিকায় রাখুন"
                        className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center backdrop-blur-md transition-colors cursor-pointer ${
                          isWishlisted
                            ? 'bg-[#7A1530] text-white'
                            : 'bg-white/90 text-[#2B0712] hover:bg-white'
                        }`}
                      >
                        <Heart className="w-3.5 h-3.5" fill={isWishlisted ? 'currentColor' : 'none'} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        aria-label="বিস্তারিত দেখুন"
                        className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center bg-white/90 text-[#2B0712] hover:bg-white backdrop-blur-md transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {product.tag && (
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-[#140308]/85 text-[#E4C993] text-[10px] font-medium">
                        {product.tag}
                      </span>
                    )}
                  </div>

                  <div className="p-3 sm:p-4 flex flex-col flex-1">
                    <span className="text-[10px] sm:text-xs text-[#7D6A5B] mb-1 truncate">
                      {product.code} · {product.categoryLabelBn}
                    </span>
                    <h3 className="font-display text-sm sm:text-base font-semibold text-[#1D1215] leading-snug line-clamp-2 mb-2">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="text-left hover:text-[#7A1530] cursor-pointer"
                      >
                        {product.nameBn}
                      </button>
                    </h3>

                    <div className="mt-auto pt-2.5 border-t border-[#F0E8DA] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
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
                        className={`w-full sm:w-auto inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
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
          </div>
        )}
      </div>
    </div>
  );
}
