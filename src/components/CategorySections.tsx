import { ArrowRight, Check, Eye, Heart, ShoppingBag } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState } from 'react';
import {
  type CategoryKey,
  formatBDT,
  type Product,
} from '../data/storeData';
import { useStore } from '../context/StoreContext';
import { SafeImage } from './SafeImage';

interface SectionConfig {
  id: string;
  categoryKey: Exclude<CategoryKey, 'all'>;
  eyebrow: string;
  title: string;
  subtitle: string;
  bgClass: string;
  isDark?: boolean;
}

const HOMEPAGE_CATEGORY_SECTIONS: SectionConfig[] = [
  {
    id: 'section-three-piece',
    categoryKey: 'three-piece',
    eyebrow: 'জনপ্রিয় সিগনেচার কালেকশন',
    title: 'পিওর কটন ও পাকিস্তানি লন থ্রি-পিস',
    subtitle: 'আরামদায়ক সুতি ও নিখুঁত এমব্রয়ডারি কাজের ৪টি সেরা ডিজাইন—সরাসরি দেখে বেছে নিন।',
    bgClass: 'bg-[#FAF7F2]',
    isDark: false,
  },
  {
    id: 'section-saree',
    categoryKey: 'saree',
    eyebrow: 'উৎসব ও উপহারের জন্য অনন্য',
    title: 'বেনারসি ও সিল্ক শাড়ি কালেকশন',
    subtitle: 'জরি পাড় ও আভিজাত্যপূর্ণ নকশার এক্সক্লুসিভ শাড়ি সম্ভার।',
    bgClass: 'bg-[#1A050C] text-[#F8EFE0]',
    isDark: true,
  },
  {
    id: 'section-mens-beauty',
    categoryKey: 'panjabi',
    eyebrow: 'পাঞ্জাবি · শার্ট · টি-শার্ট · কসমেটিক্স',
    title: 'পাঞ্জাবি ও এক্সক্লুসিভ লাইফস্টাইল সম্ভার',
    subtitle: 'পুরুষদের উৎসব পোশাক ও প্রিয়জনের জন্য আসল বিউটি গিফট প্যাক একসাথে।',
    bgClass: 'bg-[#F3ECE1]',
    isDark: false,
  },
];

interface CategorySectionsProps {
  wishlistIds: string[];
  onToggleWishlist: (id: string) => void;
  onQuickAdd: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
  onOpenCategoryPage: (key: Exclude<CategoryKey, 'all'>) => void;
}

export function CategorySections({
  wishlistIds,
  onToggleWishlist,
  onQuickAdd,
  onSelectProduct,
  onOpenCategoryPage,
}: CategorySectionsProps) {
  const { products } = useStore();
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const handleAdd = (product: Product) => {
    onQuickAdd(product);
    setJustAddedId(product.id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === product.id ? null : curr));
    }, 1000);
  };

  const getSectionProducts = (key: Exclude<CategoryKey, 'all'>): Product[] => {
    if (key === 'panjabi') {
      // Balanced showcase: Panjabi + Shirt + T-Shirt + Cosmetics (4 distinct slots)
      const panjabi = products.find((p) => p.category === 'panjabi');
      const shirt = products.find((p) => p.category === 'shirt');
      const tshirt = products.find((p) => p.category === 'tshirt');
      const cosmetics = products.find((p) => p.category === 'cosmetics');
      return [panjabi, shirt, tshirt, cosmetics].filter((p): p is Product => Boolean(p));
    }
    return products.filter((p) => p.category === key).slice(0, 4);
  };

  return (
    <>
      {HOMEPAGE_CATEGORY_SECTIONS.map((sec) => {
        const items = getSectionProducts(sec.categoryKey);
        return (
          <section key={sec.id} id={sec.id} className={`py-14 md:py-20 ${sec.bgClass}`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
                <div>
                  <p
                    className={`text-xs sm:text-sm tracking-wide mb-1.5 ${
                      sec.isDark ? 'text-[#E4C993]' : 'text-[#8F6B32]'
                    }`}
                  >
                    {sec.eyebrow}
                  </p>
                  <h2
                    className={`font-display text-2xl sm:text-3xl md:text-4xl font-bold text-balance ${
                      sec.isDark ? 'text-[#FFF9EE]' : 'text-[#1D1215]'
                    }`}
                  >
                    {sec.title}
                  </h2>
                  <p
                    className={`text-xs sm:text-sm mt-1.5 max-w-xl ${
                      sec.isDark ? 'text-[#D6C6AD]' : 'text-[#5A483C]'
                    }`}
                  >
                    {sec.subtitle}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenCategoryPage(sec.categoryKey)}
                  className={`inline-flex items-center gap-2 self-start sm:self-auto px-5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    sec.isDark
                      ? 'bg-[#C9A25E] hover:bg-[#DFC086] text-[#1A040B]'
                      : 'bg-[#2B0712] hover:bg-[#470E20] text-[#F8EBCE]'
                  }`}
                >
                  <span>সব দেখুন</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* 4-column desktop / 2-column mobile grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
                {items.map((product, idx) => {
                  const isWishlisted = wishlistIds.includes(product.id);
                  const isJustAdded = justAddedId === product.id;

                  return (
                    <motion.article
                      key={product.id}
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{ duration: 0.4, delay: idx * 0.05 }}
                      className={`group flex flex-col rounded-xl overflow-hidden border transition-all duration-300 hover:-translate-y-1 ${
                        sec.isDark
                          ? 'bg-[#260812] border-[#C9A25E]/30 hover:border-[#E4C993]'
                          : 'bg-white border-[#E6DDD0] hover:border-[#C9A25E] shadow-sm hover:shadow-xl hover:shadow-[#2B0712]/8'
                      }`}
                    >
                      <div className="relative aspect-[4/4] overflow-hidden bg-[#F2ECE1]">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          className="w-full h-full block cursor-pointer"
                          aria-label={`${product.nameBn} বিস্তারিত দেখুন`}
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
                        <span
                          className={`text-[10px] sm:text-xs mb-1 truncate ${
                            sec.isDark ? 'text-[#E4C993]/85' : 'text-[#7D6A5B]'
                          }`}
                        >
                          {product.categoryLabelBn}
                        </span>
                        <h3
                          className={`font-display text-sm sm:text-base font-semibold leading-snug line-clamp-2 mb-2 ${
                            sec.isDark ? 'text-[#FFF9EE]' : 'text-[#1D1215]'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => onSelectProduct(product)}
                            className="text-left hover:underline cursor-pointer"
                          >
                            {product.nameBn}
                          </button>
                        </h3>

                        <div
                          className={`mt-auto pt-2.5 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                            sec.isDark ? 'border-white/10' : 'border-[#F0E8DA]'
                          }`}
                        >
                          <div className="flex items-baseline gap-1.5">
                            <span
                              className={`text-sm sm:text-base font-bold tabular-nums ${
                                sec.isDark ? 'text-[#E4C993]' : 'text-[#2B0712]'
                              }`}
                            >
                              {formatBDT(product.price)}
                            </span>
                            {product.originalPrice && (
                              <span className="text-[10px] line-through opacity-60 tabular-nums">
                                {formatBDT(product.originalPrice)}
                              </span>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => handleAdd(product)}
                            className={`w-full sm:w-auto inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                              isJustAdded
                                ? 'bg-[#0A4D38] text-[#F3E2BE]'
                                : sec.isDark
                                  ? 'bg-[#C9A25E] hover:bg-[#DFC086] text-[#1A040B]'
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
            </div>
          </section>
        );
      })}
    </>
  );
}
