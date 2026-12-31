import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from 'lucide-react';
import { motion } from 'framer-motion';
import {
  buildWhatsAppLink,
  formatBDT,
  type Product,
  toBanglaNumber,
} from '../data/storeData';
import { useStore } from '../context/StoreContext';
import { SafeImage } from './SafeImage';
import { ReviewForm } from './ReviewForm';

interface ProductDetailsPageProps {
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: (id: string) => void;
  onAddToCart: (product: Product, size: string, quantity: number, color?: string) => void;
  onBuyNow: (product: Product, size: string, quantity: number, color?: string) => void;
  onOpenProduct: (product: Product) => void;
  onBackHome: () => void;
}

export function ProductDetailsPage({
  product,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
  onBuyNow,
  onOpenProduct,
  onBackHome,
}: ProductDetailsPageProps) {
  const { company, products, testimonials } = useStore();
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || 'ফ্রি সাইজ');
  const [selectedColor, setSelectedColor] = useState(product.colors?.[0] || '');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setSelectedSize(product.sizes[0] || 'ফ্রি সাইজ');
    setSelectedColor(product.colors?.[0] || '');
    setQuantity(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [product]);

  const related = products.filter(
    (p) => p.id !== product.id && (p.category === product.category || p.featured)
  ).slice(0, 4);

  const discountPct =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : null;

  return (
    <div className="pt-20 md:pt-24 pb-16 bg-[#FAF7F2] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb / Back Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-4 mb-6 border-b border-[#E5DAC8]">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#2B0712] hover:text-[#8F6B32] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>হোম ও কালেকশনে ফিরুন</span>
          </button>

          <div className="text-xs text-[#7D6A5B] flex items-center gap-2">
            <span>{product.categoryLabelBn}</span>
            <span aria-hidden="true">/</span>
            <span className="tabular-nums">{product.code}</span>
          </div>
        </div>

        {/* Main Split Product Showcase */}
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Image Gallery Stage */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-6 lg:sticky lg:top-24"
          >
            <div className="relative rounded-2xl overflow-hidden bg-white border border-[#E6DDD0] shadow-md aspect-[4/4]">
              <SafeImage
                src={product.image}
                alt={product.nameBn}
                loading="eager"
                className="w-full h-full object-cover object-top"
              />
              {discountPct && (
                <span className="absolute top-4 left-4 px-3 py-1 rounded bg-[#7A1530] text-[#FFF7E8] text-xs font-semibold tabular-nums">
                  {toBanglaNumber(discountPct)}% ছাড়
                </span>
              )}
              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label="পছন্দের তালিকায় রাখুন"
                className={`absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center shadow-md transition-colors cursor-pointer ${
                  isWishlisted
                    ? 'bg-[#7A1530] text-white'
                    : 'bg-white/95 text-[#2B0712] hover:bg-white'
                }`}
              >
                <Heart className="w-5 h-5" fill={isWishlisted ? 'currentColor' : 'none'} />
              </button>
            </div>
          </motion.div>

          {/* Right Contiguous Purchase Module */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.06 }}
            className="lg:col-span-6 bg-white rounded-2xl p-6 sm:p-8 border border-[#E6DDD0] shadow-sm"
          >
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#7D6A5B] mb-2">
              <span>{product.categoryLabelBn}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">কোড: {product.code}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#0A4D38] font-semibold">
                স্টকে আছে ({toBanglaNumber(product.stockCount)}টি)
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1D1215] leading-snug mb-3">
              {product.nameBn}
            </h1>

            <div className="flex items-baseline gap-3 pb-5 border-b border-[#EFE8DC]">
              <span className="text-3xl font-bold text-[#2B0712] tabular-nums">
                {formatBDT(product.price)}
              </span>
              {product.originalPrice && (
                <span className="text-base text-[#9A897A] line-through tabular-nums">
                  {formatBDT(product.originalPrice)}
                </span>
              )}
            </div>

            <p className="mt-5 text-[15px] leading-relaxed text-[#4C3A30]">
              {product.descriptionBn}
            </p>

            <div className="mt-5 p-4 rounded-xl bg-[#FAF7F2] border border-[#EAE0D0] text-sm space-y-1.5">
              <p className="text-[#2B1B1D]">
                <span className="font-semibold">কাপড় ও মান:</span> {product.fabricBn}
              </p>
              {company && (
                <p className="text-[#5A483C]">
                  <span className="font-semibold text-[#2B1B1D]">অবস্থান:</span> {company.locationBn} থেকে সরাসরি ডেলিভারি
                </p>
              )}
            </div>

            {/* Color Selector */}
            {product.colors && product.colors.length > 0 && (
              <div className="mt-6">
                <label className="block text-sm font-semibold text-[#1D1215] mb-2.5">
                  রঙ নির্বাচন করুন:{' '}
                  <span className="font-normal text-[#7A1530]">{selectedColor}</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((color) => {
                    const active = selectedColor === color;
                    return (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setSelectedColor(color)}
                        className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#07291F] border-[#07291F] text-[#F3E2BE]'
                            : 'bg-white border-[#DCCFB9] text-[#3B2A22] hover:border-[#C9A25E]'
                        }`}
                      >
                        {color}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Size Selector */}
            <div className="mt-6">
              <label className="block text-sm font-semibold text-[#1D1215] mb-2.5">
                সাইজ / ভ্যারিয়েন্ট নির্বাচন করুন
              </label>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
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
            <div className="mt-6 flex items-center gap-4">
              <span className="text-sm font-semibold text-[#1D1215]">পরিমাণ</span>
              <div className="inline-flex items-center rounded-lg border border-[#DCCFB9] bg-[#FAF7F2]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="পরিমাণ কমান"
                  className="w-10 h-10 flex items-center justify-center text-[#2B0712] hover:bg-[#EFE8DC] cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center font-bold text-sm tabular-nums">
                  {toBanglaNumber(quantity)}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stockCount, q + 1))}
                  aria-label="পরিমাণ বাড়ান"
                  className="w-10 h-10 flex items-center justify-center text-[#2B0712] hover:bg-[#EFE8DC] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Primary Actions */}
            <div className="mt-7 grid sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onAddToCart(product, selectedSize, quantity, selectedColor)}
                className="py-3.5 px-5 rounded-xl bg-[#2B0712] hover:bg-[#470E20] text-[#F8EBCE] font-semibold text-sm sm:text-base flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>ব্যাগে যোগ করুন</span>
              </button>

              <button
                type="button"
                onClick={() => onBuyNow(product, selectedSize, quantity, selectedColor)}
                className="py-3.5 px-5 rounded-xl bg-[#07291F] hover:bg-[#0D4232] text-[#E4C993] font-semibold text-sm sm:text-base flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>এখনই অর্ডার করুন</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {company && (
              <a
                href={buildWhatsAppLink(
                  company.whatsappModerator,
                  `আসসালামু আলাইকুম, আমি এই পণ্যটি অর্ডার করতে চাই:\n• ${product.nameBn} (${product.code})${selectedColor ? `\n• রঙ: ${selectedColor}` : ''}\n• সাইজ: ${selectedSize}\n• পরিমাণ: ${quantity}\n• মোট মূল্য: ৳${product.price * quantity}`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 w-full py-3 px-5 rounded-xl border border-[#C9A25E]/60 text-[#2B0712] hover:bg-[#FAF3E6] font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#0A4D38]" />
                <span>সরাসরি WhatsApp-এ অর্ডার করুন ({company.primaryPhone})</span>
              </a>
            )}

            {/* Assurance Points */}
            <div className="mt-6 pt-5 border-t border-[#EFE8DC] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-[#5A483C]">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#8F6B32] shrink-0" />
                <span>৬৪ জেলায় ক্যাশ অন ডেলিভারি</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#8F6B32] shrink-0" />
                <span>১০০% পিওর কটন গ্যারান্টি</span>
              </div>
              <div className="flex items-center gap-2">
                <RotateCcw className="w-4 h-4 text-[#8F6B32] shrink-0" />
                <span>হাতে পেয়ে দেখে নেওয়ার সুযোগ</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Product Reviews & Write a Review */}
        {(() => {
          const productReviews = testimonials.filter(
            (t) =>
              (t.productCode && t.productCode === product.code) ||
              (t.product && t.product === product.nameBn)
          );
          return (
            <section className="mt-16 pt-12 border-t border-[#E5DAC8]" id="product-reviews">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
                <div>
                  <p className="text-xs sm:text-sm text-[#8F6B32] mb-1">ক্রেতাদের মতামত</p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1D1215]">
                    এই পণ্যের রিভিউ ({toBanglaNumber(productReviews.length)})
                  </h2>
                </div>
              </div>

              <div className="grid lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-6 space-y-4">
                  {productReviews.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-[#E5DAC8] p-8 text-center">
                      <p className="font-display text-lg font-semibold text-[#1D1215] mb-1">
                        এখনো কোনো রিভিউ নেই
                      </p>
                      <p className="text-sm text-[#6E5C4E]">
                        এই পণ্যটির প্রথম রিভিউটি আপনিই লিখুন!
                      </p>
                    </div>
                  ) : (
                    productReviews.map((rev) => (
                      <article
                        key={rev.id}
                        className="bg-white rounded-xl p-5 border border-[#E5DAC8] shadow-xs space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <Star
                                key={s}
                                className={`w-3.5 h-3.5 ${
                                  s <= (rev.rating || 5)
                                    ? 'text-[#C9A25E] fill-[#C9A25E]'
                                    : 'text-[#E3D8C5]'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-[11px] text-[#0A4D38] font-medium">
                            {rev.date}
                          </span>
                        </div>
                        <p className="text-sm text-[#2B1D1E] leading-relaxed">
                          “{rev.comment}”
                        </p>
                        <p className="text-xs text-[#6E5C4E]">
                          <strong className="text-[#1D1215]">{rev.name}</strong> · {rev.location}
                        </p>
                      </article>
                    ))
                  )}
                </div>

                <div className="lg:col-span-6">
                  <ReviewForm
                    productName={product.nameBn}
                    productCode={product.code}
                    heading="এই পণ্যটি সম্পর্কে আপনার রিভিউ লিখুন"
                    subheading={`"${product.nameBn}" নিয়ে আপনার মতামত শেয়ার করুন।`}
                  />
                </div>
              </div>
            </section>
          );
        })()}

        {/* Related Products (2 per row on mobile!) */}
        <section className="mt-16 pt-12 border-t border-[#E5DAC8]">
          <div className="flex items-end justify-between mb-6">
            <div>
              <p className="text-xs sm:text-sm text-[#8F6B32] mb-1">আপনার পছন্দ হতে পারে</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1D1215]">
                সম্পর্কিত আরও কালেকশন
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
            {related.map((item) => (
              <article
                key={item.id}
                onClick={() => onOpenProduct(item)}
                className="group cursor-pointer bg-white rounded-xl overflow-hidden border border-[#E8DFD1] hover:border-[#C9A25E] hover:-translate-y-1 transition-all duration-300 shadow-sm"
              >
                <div className="aspect-[4/4] overflow-hidden bg-[#F2ECE1]">
                  <SafeImage
                    src={item.image}
                    alt={item.nameBn}
                    className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-3 sm:p-4">
                  <p className="text-[11px] text-[#7D6A5B] truncate">{item.categoryLabelBn}</p>
                  <h3 className="font-display text-sm sm:text-base font-semibold text-[#1D1215] leading-snug line-clamp-2 mt-0.5 mb-2">
                    {item.nameBn}
                  </h3>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-sm sm:text-base font-bold text-[#2B0712] tabular-nums">
                      {formatBDT(item.price)}
                    </span>
                    {item.originalPrice && (
                      <span className="text-[11px] text-[#9A897A] line-through tabular-nums">
                        {formatBDT(item.originalPrice)}
                      </span>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
