import { ArrowUpRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { type CategoryKey, toBanglaNumber } from '../data/storeData';
import { useStore } from '../context/StoreContext';
import { SafeImage } from './SafeImage';

interface CategoryShowcaseProps {
  activeCategory: CategoryKey;
  onSelectCategory: (cat: CategoryKey) => void;
  onOpenCategoryPage?: (cat: Exclude<CategoryKey, 'all'>) => void;
}

export function CategoryShowcase({
  activeCategory,
  onSelectCategory,
  onOpenCategoryPage,
}: CategoryShowcaseProps) {
  const { categories } = useStore();

  const handlePick = (key: CategoryKey) => {
    if (key !== 'all' && onOpenCategoryPage) {
      onOpenCategoryPage(key);
      return;
    }
    onSelectCategory(key);
    const el = document.getElementById('collection');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="categories"
      className="relative bg-[#06241B] text-[#F7EEDB] py-16 md:py-24 overflow-hidden"
    >
      {/* Ambient emerald depth glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 h-px gold-shimmer-line"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 right-0 w-[480px] h-[480px] rounded-full bg-[#C9A25E]/10 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-sm text-[#DFC086] tracking-wide mb-2">
              সিগনেচার বিভাগসমূহ · {toBanglaNumber(categories.length)}টি প্রিমিয়াম কালেকশন
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#FFF9EE] text-balance">
              পছন্দের ক্যাটাগরি বেছে নিন
            </h2>
          </div>

          <button
            type="button"
            onClick={() => handlePick('all')}
            className="inline-flex items-center gap-2 self-start md:self-auto px-5 py-2.5 rounded-lg border border-[#C9A25E]/40 text-[#E4C993] hover:bg-[#C9A25E] hover:text-[#06241B] text-sm font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>সব পণ্য দেখুন</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

        {/* 6 Royal Emerald & Gold Category Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5">
          {categories.map((cat, idx) => {
            const isSelected = activeCategory === cat.key;
            return (
              <motion.button
                key={cat.id}
                type="button"
                onClick={() => handlePick(cat.key)}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
                whileHover={{ y: -6 }}
                className={`group relative flex flex-col text-left rounded-xl overflow-hidden transition-all duration-300 cursor-pointer bg-[#093125] border ${
                  isSelected
                    ? 'border-[#E4C993] ring-1 ring-[#E4C993]/60'
                    : 'border-[#C9A25E]/25 hover:border-[#E4C993]/75'
                }`}
              >
                <div className="relative w-full aspect-[3/4] overflow-hidden bg-[#041A13]">
                  <SafeImage
                    src={cat.image}
                    alt={`${cat.titleBn} - ${cat.titleEn}`}
                    className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#041812] via-transparent to-transparent opacity-80" />
                </div>

                <div className="p-3.5 sm:p-4 flex flex-col gap-0.5 border-t border-[#C9A25E]/20">
                  <div className="flex items-center justify-between gap-1">
                    <h3 className="font-display text-base sm:text-lg font-bold text-[#FFF9EE] group-hover:text-[#E4C993] transition-colors truncate">
                      {cat.titleBn}
                    </h3>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#C9A25E] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                  <span className="text-xs text-[#C7B99D] truncate">
                    {cat.subtitleBn}
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
