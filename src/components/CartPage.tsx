import { useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
} from 'lucide-react';
import { motion } from 'framer-motion';
import {
  type CartItem,
  formatBDT,
  toBanglaNumber,
} from '../data/storeData';
import { useStore } from '../context/StoreContext';
import { SafeImage } from './SafeImage';

interface CartPageProps {
  items: CartItem[];
  onUpdateQty: (productId: string, size: string, delta: number, color?: string) => void;
  onRemoveItem: (productId: string, size: string, color?: string) => void;
  onProceedCheckout: () => void;
  onBackHome: () => void;
  onOpenProduct: (productId: string) => void;
}

export function CartPage({
  items,
  onUpdateQty,
  onRemoveItem,
  onProceedCheckout,
  onBackHome,
  onOpenProduct,
}: CartPageProps) {
  const { company } = useStore();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const deliveryZones = company?.deliveryZones || [];
  const freeDeliveryThreshold = company?.freeDeliveryThreshold ?? 3000;
  const defaultCharge = deliveryZones[0]?.charge ?? 60;

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const isFreeDelivery = subtotal >= freeDeliveryThreshold;
  const remaining = Math.max(0, freeDeliveryThreshold - subtotal);
  const estimatedShipping = items.length === 0 || isFreeDelivery ? 0 : defaultCharge;

  return (
    <div className="pt-20 md:pt-24 pb-20 bg-[#FAF7F2] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-4 mb-8 border-b border-[#E5DAC8]">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#2B0712] hover:text-[#8F6B32] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>আরও কেনাকাটা করুন</span>
          </button>

          <p className="text-xs sm:text-sm text-[#7D6A5B] tabular-nums">
            মোট {toBanglaNumber(totalCount)}টি পণ্য ব্যাগে আছে
          </p>
        </div>

        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1D1215] mb-6">
          আপনার শপিং ব্যাগ
        </h1>

        {items.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl border border-[#E6DDD0] p-12 sm:p-16 text-center max-w-2xl mx-auto"
          >
            <ShoppingBag className="w-14 h-14 text-[#C9A25E] mx-auto mb-4 opacity-80" strokeWidth={1.4} />
            <h2 className="font-display text-2xl font-bold text-[#1D1215] mb-2">
              আপনার শপিং ব্যাগটি এখন খালি
            </h2>
            <p className="text-sm sm:text-base text-[#6E5C4E] mb-7 max-w-md mx-auto">
              তাওহীদ ফ্যাশন হাউজের পিওর কটন থ্রি-পিস, পাঞ্জাবি, শাড়ি ও কসমেটিক্স কালেকশন ঘুরে দেখে পছন্দের পণ্য যোগ করুন।
            </p>
            <button
              type="button"
              onClick={onBackHome}
              className="px-7 py-3 rounded-xl bg-[#2B0712] hover:bg-[#470E20] text-[#F8EBCE] font-semibold text-sm transition-colors cursor-pointer"
            >
              কালেকশন দেখুন
            </button>
          </motion.div>
        ) : (
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            {/* Left Item List */}
            <div className="lg:col-span-8 space-y-4">
              {/* Free Delivery Progress */}
              <div className="bg-[#EFE8DC] border border-[#E2D8C8] rounded-xl p-4">
                <div className="flex items-center gap-2 text-xs sm:text-sm text-[#2B1B1D] font-medium mb-2">
                  <Truck className="w-4 h-4 text-[#0A4D38] shrink-0" />
                  <span>
                    {isFreeDelivery
                      ? 'অভিনন্দন! আপনার অর্ডারে সারা বাংলাদেশে ফ্রি ডেলিভারি প্রযোজ্য।'
                      : `আরও ${formatBDT(remaining)} এর পণ্য যোগ করলেই সারা দেশে ফ্রি ডেলিভারি পাবেন।`}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-[#DCD0BC] overflow-hidden">
                  <div
                    className="h-full bg-[#07291F] transition-all duration-300"
                    style={{
                      width: `${Math.min(100, freeDeliveryThreshold > 0 ? (subtotal / freeDeliveryThreshold) * 100 : 100)}%`,
                    }}
                  />
                </div>
              </div>

              {items.map((item) => (
                <motion.div
                  key={`${item.product.id}-${item.size}-${item.color || ''}`}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-xl border border-[#E6DDD0] p-4 sm:p-5 flex gap-4 sm:gap-5 shadow-sm"
                >
                  <button
                    type="button"
                    onClick={() => onOpenProduct(item.product.id)}
                    className="w-24 h-24 sm:w-28 sm:h-28 rounded-lg overflow-hidden bg-[#F2ECE1] shrink-0 cursor-pointer"
                  >
                    <SafeImage
                      src={item.product.image}
                      alt={item.product.nameBn}
                      className="w-full h-full object-cover object-top"
                    />
                  </button>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[11px] text-[#7D6A5B] mb-0.5">
                          {item.product.categoryLabelBn} · {item.product.code}
                        </p>
                        <button
                          type="button"
                          onClick={() => onOpenProduct(item.product.id)}
                          className="text-left font-display text-base sm:text-lg font-semibold text-[#1D1215] hover:text-[#7A1530] leading-snug line-clamp-2 cursor-pointer"
                        >
                          {item.product.nameBn}
                        </button>
                        <p className="text-xs text-[#6E5C4E] mt-1 flex flex-wrap gap-x-3 gap-y-0.5">
                          <span>
                            সাইজ: <span className="font-medium text-[#1D1215]">{item.size}</span>
                          </span>
                          {item.color && (
                            <span>
                              রঙ: <span className="font-medium text-[#1D1215]">{item.color}</span>
                            </span>
                          )}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.product.id, item.size, item.color)}
                        aria-label="পণ্য সরান"
                        className="p-1.5 text-[#8E7D6C] hover:text-[#9A1B2E] transition-colors cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-3 border-t border-[#F2ECE1]">
                      <div className="inline-flex items-center rounded-lg border border-[#DCCFB9] bg-[#FAF7F2]">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.product.id, item.size, -1, item.color)}
                          aria-label="কমান"
                          className="w-8 h-8 flex items-center justify-center text-[#2B0712] hover:bg-[#EFE8DC] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-9 text-center text-sm font-semibold tabular-nums">
                          {toBanglaNumber(item.quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.product.id, item.size, 1, item.color)}
                          aria-label="বাড়ান"
                          className="w-8 h-8 flex items-center justify-center text-[#2B0712] hover:bg-[#EFE8DC] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-right">
                        <span className="block text-[11px] text-[#7D6A5B] tabular-nums">
                          একক: {formatBDT(item.product.price)}
                        </span>
                        <span className="text-base sm:text-lg font-bold text-[#2B0712] tabular-nums">
                          {formatBDT(item.product.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Right Sticky Summary */}
            <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-white rounded-2xl border border-[#E6DDD0] p-6 shadow-sm space-y-5">
              <h2 className="font-display text-xl font-bold text-[#1D1215] pb-3 border-b border-[#EFE8DC]">
                অর্ডার সারাংশ
              </h2>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-[#5A483C]">
                  <span>উপমোট ({toBanglaNumber(totalCount)}টি পণ্য)</span>
                  <span className="font-semibold text-[#1D1215] tabular-nums">
                    {formatBDT(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-[#5A483C]">
                  <span>আনুমানিক ডেলিভারি</span>
                  <span className="font-semibold text-[#0A4D38] tabular-nums">
                    {isFreeDelivery ? 'ফ্রি' : `${formatBDT(estimatedShipping)} থেকে`}
                  </span>
                </div>
                <div className="flex justify-between text-base font-bold text-[#1D1215] pt-3 border-t border-[#EFE8DC]">
                  <span>সর্বমোট (আনুমানিক)</span>
                  <span className="text-xl text-[#2B0712] tabular-nums">
                    {formatBDT(subtotal + estimatedShipping)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={onProceedCheckout}
                className="w-full py-3.5 px-5 rounded-xl bg-[#2B0712] hover:bg-[#470E20] text-[#F8EBCE] font-semibold text-base flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>চেকআউটে যান</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <p className="text-xs text-center text-[#7D6A5B]">
                সারা বাংলাদেশে ক্যাশ অন ডেলিভারি (COD) সুবিধা রয়েছে।
              </p>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
