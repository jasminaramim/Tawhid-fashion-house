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

        {/* Royal Emerald & Glowing Gold Pedestal Category Cards */}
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
                className={`group relative flex flex-col text-left rounded-[22px] overflow-hidden transition-all duration-300 cursor-pointer bg-gradient-to-b from-[#043624] via-[#062E20] to-[#031F16] border shadow-xl shadow-black/45 ${
                  isSelected
                    ? 'border-[#F3DFAB] ring-2 ring-[#E4C993]/50'
                    : 'border-[#C9A25E]/45 hover:border-[#F3DFAB]'
                }`}
              >
                {/* Top warm gold spotlight glow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 w-28 h-12 rounded-full bg-[#E9C97B]/35 blur-2xl z-10"
                />

                {/* Image Stage */}
                <div className="relative w-full aspect-[4/4.3] overflow-hidden bg-gradient-to-b from-[#053524] to-[#031E15] p-1.5 pb-0">
                  <div className="relative w-full h-full rounded-t-[16px] overflow-hidden border-t border-x border-[#E4C993]/30">
                    <SafeImage
                      src={cat.image}
                      alt={`${cat.titleBn} - ${cat.titleEn}`}
                      className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#04241A]/90 to-transparent"
                    />
                  </div>
                </div>

                {/* Golden Glowing Pedestal Rim */}
                <div className="relative h-2.5 mx-2 -mt-1 rounded-t-full bg-gradient-to-b from-[#175A41] to-[#063223] border-t border-[#F4DF9F]/80 shadow-[0_-2px_12px_rgba(244,223,159,0.55)] z-10" />

                {/* Bottom Glassy Emerald Caption Panel */}
                <div className="relative z-20 rounded-t-[16px] bg-gradient-to-b from-[#0B5A3E] via-[#07422D] to-[#04291C] border-t border-[#E4C993]/45 px-3.5 py-3 flex items-center justify-between gap-2 shadow-[inset_0_1px_0_rgba(255,244,205,0.28)]">
                  <div className="min-w-0">
                    <h3 className="font-display text-sm sm:text-base font-bold text-[#FFF9EE] group-hover:text-[#F3DFAB] transition-colors truncate leading-tight">
                      {cat.titleBn}
                    </h3>
                    <p className="text-[10px] sm:text-[11px] text-[#C8DFD4] truncate mt-0.5">
                      {cat.subtitleBn}
                    </p>
                  </div>

                  {/* Circular Gold Arrow Button */}
                  <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/10 group-hover:bg-[#E4C993] border border-[#E4C993]/40 flex items-center justify-center shrink-0 transition-all duration-200">
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#E4C993] group-hover:text-[#06241B] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>

                {/* Bottom subtle gold sheen */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 inset-x-4 h-px bg-gradient-to-r from-transparent via-[#F3DFAB]/55 to-transparent"
                />
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
