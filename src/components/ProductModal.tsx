import { useEffect, useState } from 'react';
import { MessageCircle, Minus, Plus, ShieldCheck, ShoppingBag, Truck, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  buildWhatsAppLink,
  formatBDT,
  type Product,
  toBanglaNumber,
} from '../data/storeData';
import { useStore } from '../context/StoreContext';
import { SafeImage } from './SafeImage';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, size: string, quantity: number) => void;
}

export function ProductModal({ product, onClose, onAddToCart }: ProductModalProps) {
  const { company } = useStore();
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes[0]);
      setQuantity(1);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  const handleAdd = () => {
    if (!product) return;
    onAddToCart(product, selectedSize || product.sizes[0], quantity);
    onClose();
  };

  return (
    <AnimatePresence>
      {product && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-product-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />

          {/* Modal Panel */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-[#FAF7F2] rounded-2xl shadow-2xl border border-[#C9A25E]/30 grid md:grid-cols-12"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="বন্ধ করুন"
              className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-white/95 text-[#1D1215] hover:bg-[#2B0712] hover:text-[#F3E2BE] flex items-center justify-center shadow-md transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Left Gallery Image */}
            <div className="md:col-span-6 bg-[#EFE8DC] relative aspect-square md:aspect-auto md:min-h-[440px]">
              <SafeImage
                src={product.image}
                alt={product.nameBn}
                className="w-full h-full object-cover object-top"
              />
            </div>

            {/* Right Contiguous Purchase Module */}
            <div className="md:col-span-6 p-6 sm:p-8 flex flex-col">
              <div className="text-xs text-[#7D6A5B] flex items-center gap-2 mb-2">
                <span>{product.categoryLabelBn}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">কোড: {product.code}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#0A4D38] font-medium">
                  স্টকে আছে ({toBanglaNumber(product.stockCount)})
                </span>
              </div>

              <h3
                id="modal-product-title"
                className="font-display text-2xl font-bold text-[#1D1215] leading-snug mb-3"
              >
                {product.nameBn}
              </h3>

              <div className="flex items-baseline gap-3 mb-4">
                <span className="text-2xl font-bold text-[#2B0712] tabular-nums">
                  {formatBDT(product.price)}
                </span>
                {product.originalPrice && (
                  <span className="text-sm text-[#8E7D6C] line-through tabular-nums">
                    {formatBDT(product.originalPrice)}
                  </span>
                )}
              </div>

              <p className="text-sm leading-relaxed text-[#4C3A30] mb-5">
                {product.descriptionBn}
              </p>

              <p className="text-xs font-medium text-[#7C6A5B] pb-4 border-b border-[#E5DAC8] mb-5">
                কাপড়ের বিবরণ: <span className="text-[#1D1215]">{product.fabricBn}</span>
              </p>

              {/* Size Selection */}
              <div className="mb-5">
                <label className="block text-sm font-semibold text-[#1D1215] mb-2">
                  সাইজ নির্বাচন করুন
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => {
                    const active = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#2B0712] border-[#2B0712] text-[#F3E2BE]'
                            : 'bg-white border-[#DCCFB9] text-[#3B2A22] hover:border-[#C9A25E]'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quantity Stepper */}
              <div className="mb-6 flex items-center gap-4">
                <span className="text-sm font-semibold text-[#1D1215]">পরিমাণ</span>
                <div className="inline-flex items-center rounded-lg border border-[#DCCFB9] bg-white">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="পরিমাণ কমান"
                    className="w-9 h-9 flex items-center justify-center text-[#2B0712] hover:bg-[#F3ECE2] cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center font-semibold text-sm tabular-nums">
                    {toBanglaNumber(quantity)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(product.stockCount, q + 1))}
                    aria-label="পরিমাণ বাড়ান"
                    className="w-9 h-9 flex items-center justify-center text-[#2B0712] hover:bg-[#F3ECE2] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-auto space-y-3">
                <button
                  type="button"
                  onClick={handleAdd}
                  className="w-full py-3 px-6 rounded-lg bg-[#2B0712] hover:bg-[#470E20] text-[#F8EBCE] font-semibold text-base flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>ব্যাগে যোগ করুন · {formatBDT(product.price * quantity)}</span>
                </button>

                {company && (
                  <a
                    href={buildWhatsAppLink(
                      company.whatsappModerator,
                      `আসসালামু আলাইকুম, আমি এই পণ্যটি অর্ডার করতে চাই:\n• ${product.nameBn} (${product.code})\n• সাইজ: ${selectedSize}\n• পরিমাণ: ${quantity}\n• মোট: ৳${product.price * quantity}`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 px-6 rounded-lg border border-[#07291F]/35 text-[#07291F] hover:bg-[#07291F] hover:text-[#F3E2BE] font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>সরাসরি WhatsApp-এ অর্ডার করুন</span>
                  </a>
                )}
              </div>

              <div className="mt-5 pt-4 border-t border-[#E5DAC8] flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#6E5C4E]">
                <span className="inline-flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-[#8F6B32]" />
                  সারা দেশে ক্যাশ অন ডেলিভারি
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#8F6B32]" />
                  ১০০% মানসম্মত কাপড়ের নিশ্চয়তা
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
