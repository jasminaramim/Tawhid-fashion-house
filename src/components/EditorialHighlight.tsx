import { ArrowRight, CheckCircle2, Gift, PackageCheck, ShieldCheck, Truck } from 'lucide-react';
import { motion } from 'framer-motion';
import { type CategoryKey } from '../data/storeData';
import { useStore } from '../context/StoreContext';
import { SafeImage } from './SafeImage';

const ORDER_STEPS = [
  {
    step: '০১',
    icon: Gift,
    title: 'পছন্দের পণ্য নির্বাচন',
    desc: 'ক্যাটাগরি বা ভিডিও দেখে আপনার পছন্দের পোশাক ব্যাগে যোগ করুন।',
  },
  {
    step: '০২',
    icon: CheckCircle2,
    title: 'অর্ডার কনফার্মেশন',
    desc: 'নাম, নম্বর ও ঠিকানা দিয়ে ক্যাশ অন ডেলিভারিতে অর্ডার নিশ্চিত করুন।',
  },
  {
    step: '০৩',
    icon: PackageCheck,
    title: 'কোয়ালিটি চেক ও প্যাকিং',
    desc: 'পাঠানোর আগে প্রতিটি কাপড় ও রঙ নিখুঁতভাবে যাচাই করে প্যাক করা হয়।',
  },
  {
    step: '০৪',
    icon: Truck,
    title: 'হাতে পেয়ে মূল্য পরিশোধ',
    desc: 'পার্সেল হাতে পেয়ে দেখে নিয়ে তারপর ডেলিভারিম্যানকে মূল্য পরিশোধ করুন।',
  },
];

interface EditorialHighlightProps {
  onOpenCategoryPage: (key: Exclude<CategoryKey, 'all'>) => void;
}

export function EditorialHighlight({ onOpenCategoryPage }: EditorialHighlightProps) {
  const { company, categories } = useStore();
  const cosmeticsCat = categories.find((c) => c.key === 'cosmetics');

  return (
    <>
      {/* Gift & Couple Combo Editorial Banner */}
      <section className="py-16 md:py-20 bg-[#FAF7F2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            {/* Gift Box Banner Card */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              className="lg:col-span-6 relative rounded-2xl overflow-hidden bg-[#07291F] text-[#FFF9EE] border border-[#C9A25E]/35 min-h-[290px] sm:min-h-[340px] flex flex-col justify-end p-6 sm:p-8 group"
            >
              <SafeImage
                src={cosmeticsCat?.image || company?.categoryBanner || '/assets/enhanced/cat_cosmetics.jpg'}
                alt="প্রিমিয়াম উপহার ও কসমেটিক্স গিফট সেট"
                className="absolute inset-0 w-full h-full object-cover opacity-55 transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#051C15] via-[#051C15]/70 to-transparent" />
              <div className="relative z-10 max-w-md">
                <p className="text-xs text-[#E4C993] mb-1.5">প্রিয়জনের জন্য সেরা উপহার</p>
                <h3 className="font-display text-2xl sm:text-3xl font-bold mb-2">
                  সিগনেচার কসমেটিক্স ও গিফট প্যাক
                </h3>
                <p className="text-sm text-[#DCE7E2] mb-5">
                  জন্মদিন, বিবাহবার্ষিকী বা উৎসবের উপহারের জন্য আকর্ষণীয় পারফিউম ও বিউটি কম্বো সেট।
                </p>
                <button
                  type="button"
                  onClick={() => onOpenCategoryPage('cosmetics')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#C9A25E] hover:bg-[#DFC086] text-[#1A040B] text-sm font-bold transition-colors cursor-pointer"
                >
                  <span>গিফট সেট দেখুন</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>

            {/* Fast Delivery Real Parcel Card */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: 0.08 }}
              className="lg:col-span-6 relative rounded-2xl overflow-hidden bg-[#1D050D] text-[#FFF9EE] border border-[#C9A25E]/35 min-h-[290px] sm:min-h-[340px] flex flex-col justify-end p-6 sm:p-8 group"
            >
              <SafeImage
                src={company?.ownerParcels || '/assets/enhanced/owner_parcels.jpg'}
                alt="সারা বাংলাদেশে দ্রুত পার্সেল ডেলিভারি"
                className="absolute inset-0 w-full h-full object-cover opacity-55 transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#160309] via-[#160309]/70 to-transparent" />
              <div className="relative z-10 max-w-md">
                <p className="text-xs text-[#E4C993] mb-1.5 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>গাইবান্ধা থেকে ৬৪ জেলায়</span>
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-bold mb-2">
                  পিওর কটন থ্রি-পিস ও উৎসব ডেলিভারি
                </h3>
                <p className="text-sm text-[#E5D7BF] mb-5">
                  ছবিতে যেমন দেখছেন ঠিক তেমনই হাতে পাবেন—সারা বাংলাদেশে নির্ভরযোগ্য হোম ডেলিভারি।
                </p>
                <button
                  type="button"
                  onClick={() => onOpenCategoryPage('three-piece')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#C9A25E] hover:bg-[#DFC086] text-[#1A040B] text-sm font-bold transition-colors cursor-pointer"
                >
                  <span>থ্রি-পিস দেখুন</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 4-Step Ordering & Trust Journey (2 cols mobile, 4 cols desktop) */}
      <section className="py-16 md:py-22 bg-gradient-to-b from-[#F4EDE1] to-[#ECE2D1] border-y border-[#E2D6C2] relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-white border border-[#C9A25E]/40 text-xs font-semibold text-[#8F6B32] shadow-xs mb-3">
              সহজ ও নিরাপদ কেনাকাটা
            </span>
            <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-[#1D1215] text-balance">
              কীভাবে তাওহীদ ফ্যাশন থেকে অর্ডার করবেন
            </h2>
            <p className="text-xs sm:text-sm text-[#5A483C] mt-2">
              মাত্র ৪টি সহজ ধাপে ঘরে বসেই পেয়ে যান আপনার পছন্দের পিওর কটন কালেকশন
            </p>
          </div>

          <div className="relative">
            {/* Connecting golden line on desktop */}
            <div
              aria-hidden="true"
              className="hidden lg:block absolute top-11 left-[12%] right-[12%] h-[2px] bg-gradient-to-r from-[#C9A25E]/20 via-[#C9A25E]/70 to-[#C9A25E]/20 pointer-events-none"
            />

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6 relative">
              {ORDER_STEPS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.step}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.45, delay: idx * 0.07 }}
                    className="group relative bg-white rounded-2xl p-4 sm:p-6 border border-[#E4D9C7] hover:border-[#C9A25E] shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col overflow-hidden"
                  >
                    {/* Subtle top accent bar */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#2B0712] via-[#C9A25E] to-[#07291F] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    />

                    {/* Subtle large watermark number */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-2 right-2 font-display text-6xl font-bold text-[#C9A25E]/10 group-hover:text-[#C9A25E]/18 transition-colors select-none tabular-nums"
                    >
                      {item.step}
                    </span>

                    <div className="flex items-center justify-between mb-4 relative">
                      <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-[#2B0712] to-[#4A0E22] text-[#F3E2BE] ring-4 ring-[#F7F1E7] group-hover:ring-[#C9A25E]/25 flex items-center justify-center shadow-md transition-all">
                        <Icon className="w-5 h-5" strokeWidth={1.7} />
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#FAF5EC] border border-[#E5D5B8] font-display text-xs sm:text-sm font-bold text-[#8F6B32] tabular-nums">
                        ধাপ {item.step}
                      </span>
                    </div>

                    <h3 className="font-display text-sm sm:text-lg font-bold text-[#1D1215] mb-1.5 relative">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#5A483C] leading-relaxed relative">
                      {item.desc}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
