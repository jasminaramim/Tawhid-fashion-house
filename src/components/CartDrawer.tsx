import { useState } from 'react';
import {
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  buildWhatsAppLink,
  type CartItem,
  formatBDT,
  toBanglaNumber,
} from '../data/storeData';
import { useStore } from '../context/StoreContext';
import { SafeImage } from './SafeImage';

export type { CartItem };

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (productId: string, size: string, delta: number) => void;
  onRemoveItem: (productId: string, size: string) => void;
  onClearCart: () => void;
}

interface OrderReceipt {
  orderId: string;
  customerName: string;
  phone: string;
  address: string;
  zoneLabel: string;
  total: number;
  itemsCount: number;
  summaryText: string;
}

export function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const { company } = useStore();
  const deliveryZones = company?.deliveryZones?.length
    ? company.deliveryZones
    : [{ id: 'standard', label: 'সারা বাংলাদেশ', charge: 120, eta: '২-৪ দিন' }];
  const freeDeliveryThreshold = company?.freeDeliveryThreshold ?? 3000;

  const [step, setStep] = useState<'cart' | 'checkout' | 'receipt'>('cart');
  const [zoneId, setZoneId] = useState<string>('');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState('');
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const selectedZone = deliveryZones.find((z) => z.id === zoneId) || deliveryZones[0];
  const isFreeDelivery = subtotal >= freeDeliveryThreshold;
  const deliveryCharge = items.length === 0 || isFreeDelivery ? 0 : selectedZone.charge;
  const grandTotal = subtotal + deliveryCharge;
  const remainingForFree = Math.max(0, freeDeliveryThreshold - subtotal);

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      setFormError('অনুগ্রহ করে নাম, মোবাইল নম্বর এবং সম্পূর্ণ ঠিকানা পূরণ করুন।');
      return;
    }
    setFormError('');
    const orderNumber = `TF-${Math.floor(1000 + Math.random() * 9000)}`;
    const lines = items.map(
      (i) => `• ${i.product.nameBn} (${i.size}) × ${i.quantity} = ৳${i.product.price * i.quantity}`
    );
    const summaryText = `নতুন অর্ডার (${orderNumber})\nনাম: ${customerName.trim()}\nফোন: ${phone.trim()}\nঠিকানা: ${address.trim()}\nএলাকা: ${selectedZone.label}\n${lines.join('\n')}\nমোট বিল: ৳${grandTotal}${note.trim() ? `\nনোট: ${note.trim()}` : ''}`;

    setReceipt({
      orderId: orderNumber,
      customerName: customerName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      zoneLabel: selectedZone.label,
      total: grandTotal,
      itemsCount: items.reduce((s, i) => s + i.quantity, 0),
      summaryText,
    });
    onClearCart();
    setStep('receipt');
  };

  const resetAndClose = () => {
    setStep('cart');
    setFormError('');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="শপিং ব্যাগ"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={resetAndClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md h-full bg-[#FAF7F2] shadow-2xl flex flex-col border-l border-[#C9A25E]/30"
          >
            {/* Header */}
            <div className="px-6 py-4 bg-[#160309] text-[#F8EBCE] flex items-center justify-between border-b border-[#C9A25E]/25">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-[#E4C993]" />
                <h2 className="font-display text-lg font-semibold">
                  {step === 'cart' && `শপিং ব্যাগ (${toBanglaNumber(items.reduce((s, i) => s + i.quantity, 0))})`}
                  {step === 'checkout' && 'ক্যাশ অন ডেলিভারি তথ্য'}
                  {step === 'receipt' && 'অর্ডার নিশ্চিত হয়েছে'}
                </h2>
              </div>
              <button
                type="button"
                onClick={resetAndClose}
                aria-label="ব্যাগ বন্ধ করুন"
                className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Free Delivery Progress Strip */}
            {step === 'cart' && items.length > 0 && (
              <div className="px-6 py-3 bg-[#EFE8DC] border-b border-[#E2D8C8]">
                <p className="text-xs text-[#3B2A22] mb-1.5">
                  {isFreeDelivery
                    ? 'অভিনন্দন! আপনার অর্ডারে সারা বাংলাদেশে ফ্রি ডেলিভারি পাচ্ছেন।'
                    : `আরও ${formatBDT(remainingForFree)} এর পণ্য যোগ করলেই ফ্রি ডেলিভারি!`}
                </p>
                <div className="h-1.5 w-full rounded-full bg-[#DCD0BC] overflow-hidden">
                  <div
                    className="h-full bg-[#07291F] transition-all duration-300"
                    style={{
                      width: `${Math.min(100, freeDeliveryThreshold > 0 ? (subtotal / freeDeliveryThreshold) * 100 : 100)}%`,
                    }}
                  />
                </div>
              </div>
            )}

            {/* Main Scroll Area */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {step === 'receipt' && receipt ? (
                <div className="text-center py-6 space-y-5">
                  <CheckCircle2 className="w-14 h-14 text-[#0B5940] mx-auto" strokeWidth={1.6} />
                  <div>
                    <p className="text-xs text-[#7D6A5B] mb-1">ডেমো অর্ডার নম্বর</p>
                    <h3 className="font-display text-2xl font-bold text-[#1D1215] tabular-nums">
                      #{receipt.orderId}
                    </h3>
                    <p className="text-sm text-[#4C3A30] mt-2">
                      ধন্যবাদ, <span className="font-semibold">{receipt.customerName}</span>! আপনার অর্ডার রিকোয়েস্টটি সফলভাবে রেকর্ড হয়েছে।
                    </p>
                  </div>

                  <div className="bg-white rounded-xl border border-[#E2D8C8] p-4 text-left text-sm space-y-2">
                    <div className="flex justify-between">
                      <span className="text-[#6E5C4E]">মোট পণ্য</span>
                      <span className="font-medium tabular-nums">{toBanglaNumber(receipt.itemsCount)}টি</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#6E5C4E]">ডেলিভারি এলাকা</span>
                      <span className="font-medium">{receipt.zoneLabel}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#6E5C4E]">মোবাইল</span>
                      <span className="font-medium tabular-nums">{receipt.phone}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-[#EFE8DC] font-bold text-[#2B0712]">
                      <span>মোট প্রদেয় (COD)</span>
                      <span className="tabular-nums">{formatBDT(receipt.total)}</span>
                    </div>
                  </div>

                  {company && (
                    <a
                      href={buildWhatsAppLink(company.whatsappModerator, receipt.summaryText)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3 px-4 rounded-lg bg-[#07291F] hover:bg-[#0D4232] text-[#F3E2BE] font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>WhatsApp-এ মডারেটরকে পাঠান</span>
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={resetAndClose}
                    className="w-full py-2.5 px-4 rounded-lg border border-[#D4C6AF] text-[#3B2A22] hover:bg-[#EFE8DC] text-sm font-medium transition-colors cursor-pointer"
                  >
                    কেনাকাটা চালিয়ে যান
                  </button>
                </div>
              ) : step === 'checkout' ? (
                <form id="cod-checkout-form" onSubmit={handlePlaceOrder} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-[#1D1215] mb-1">
                      আপনার পূর্ণ নাম *
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="যেমন: মোঃ রাকিবুল ইসলাম"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#DCD0BC] text-sm focus:outline-none focus:border-[#C9A25E]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#1D1215] mb-1">
                      মোবাইল নম্বর *
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="01XXXXXXXXX"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#DCD0BC] text-sm tabular-nums focus:outline-none focus:border-[#C9A25E]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#1D1215] mb-1">
                      ডেলিভারি এলাকা
                    </label>
                    <select
                      value={zoneId}
                      onChange={(e) => setZoneId(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#DCD0BC] text-sm focus:outline-none focus:border-[#C9A25E]"
                    >
                      {deliveryZones.map((z) => (
                        <option key={z.id} value={z.id}>
                          {z.label} ({formatBDT(z.charge)} · {z.eta})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#1D1215] mb-1">
                      সম্পূর্ণ ঠিকানা *
                    </label>
                    <textarea
                      rows={3}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="বাসা/গ্রাম, থানা, জেলা..."
                      className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#DCD0BC] text-sm focus:outline-none focus:border-[#C9A25E] resize-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#1D1215] mb-1">
                      অতিরিক্ত নোট (ঐচ্ছিক)
                    </label>
                    <input
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="পছন্দের রঙ বা ডেলিভারি সময়..."
                      className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#DCD0BC] text-sm focus:outline-none focus:border-[#C9A25E]"
                    />
                  </div>
                  {formError && (
                    <p className="text-xs font-medium text-[#9A1B2E] bg-[#FDF2F3] border border-[#F3CCD2] rounded-lg px-3 py-2">
                      {formError}
                    </p>
                  )}
                  <p className="text-xs text-[#6E5C4E]">
                    পেমেন্ট পদ্ধতি: পণ্য হাতে পেয়ে মূল্য পরিশোধ (Cash on Delivery)।
                  </p>
                </form>
              ) : items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-16">
                  <ShoppingBag className="w-12 h-12 text-[#C9A25E] mb-3 opacity-70" strokeWidth={1.4} />
                  <h3 className="font-display text-xl text-[#1D1215] mb-1">
                    আপনার ব্যাগটি এখন খালি
                  </h3>
                  <p className="text-sm text-[#6E5C4E] mb-6 max-w-xs">
                    আমাদের পিওর কটন থ্রি-পিস, পাঞ্জাবি বা শাড়ি কালেকশন থেকে পছন্দের পণ্য যোগ করুন।
                  </p>
                  <button
                    type="button"
                    onClick={resetAndClose}
                    className="px-6 py-2.5 rounded-lg bg-[#2B0712] text-[#F3E2BE] text-sm font-semibold hover:bg-[#470E20] transition-colors cursor-pointer"
                  >
                    কালেকশন দেখুন
                  </button>
                </div>
              ) : (
                <ul className="space-y-4">
                  {items.map((item) => (
                    <li
                      key={`${item.product.id}-${item.size}`}
                      className="flex gap-3.5 bg-white rounded-xl p-3 border border-[#E6DDD0]"
                    >
                      <SafeImage
                        src={item.product.image}
                        alt={item.product.nameBn}
                        className="w-20 h-20 rounded-lg object-cover object-top shrink-0 bg-[#F2ECE1]"
                      />
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="font-display text-sm font-semibold text-[#1D1215] leading-snug line-clamp-2">
                              {item.product.nameBn}
                            </h4>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.product.id, item.size)}
                              aria-label="পণ্য সরান"
                              className="text-[#8E7D6C] hover:text-[#9A1B2E] transition-colors cursor-pointer shrink-0"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <p className="text-[11px] text-[#7D6A5B] mt-0.5 truncate">
                            {item.size}
                          </p>
                        </div>

                        <div className="flex items-center justify-between mt-2">
                          <div className="inline-flex items-center rounded-md border border-[#E0D6C5]">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.product.id, item.size, -1)}
                              aria-label="কমান"
                              className="w-7 h-7 flex items-center justify-center text-[#2B0712] hover:bg-[#F3ECE2] cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-7 text-center text-xs font-semibold tabular-nums">
                              {toBanglaNumber(item.quantity)}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.product.id, item.size, 1)}
                              aria-label="বাড়ান"
                              className="w-7 h-7 flex items-center justify-center text-[#2B0712] hover:bg-[#F3ECE2] cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <span className="text-sm font-bold text-[#2B0712] tabular-nums">
                            {formatBDT(item.product.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer Totals & Primary CTA */}
            {step !== 'receipt' && items.length > 0 && (
              <div className="px-6 py-5 bg-white border-t border-[#E2D8C8] space-y-3">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#5A483C]">
                    <span>উপমোট</span>
                    <span className="tabular-nums font-medium">{formatBDT(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#5A483C]">
                    <span>ডেলিভারি চার্জ</span>
                    <span className="tabular-nums font-medium">
                      {isFreeDelivery ? 'ফ্রি' : formatBDT(deliveryCharge)}
                    </span>
                  </div>
                  <div className="flex justify-between text-base font-bold text-[#1D1215] pt-2 border-t border-[#EFE8DC]">
                    <span>সর্বমোট</span>
                    <span className="tabular-nums">{formatBDT(grandTotal)}</span>
                  </div>
                </div>

                {step === 'cart' ? (
                  <button
                    type="button"
                    onClick={() => setStep('checkout')}
                    className="w-full py-3 rounded-lg bg-[#2B0712] hover:bg-[#470E20] text-[#F8EBCE] font-semibold text-sm transition-colors cursor-pointer"
                  >
                    অর্ডার নিশ্চিত করুন
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setStep('cart')}
                      className="px-4 py-3 rounded-lg border border-[#D4C6AF] text-[#3B2A22] hover:bg-[#F3ECE2] text-sm font-medium transition-colors cursor-pointer"
                    >
                      পেছনে
                    </button>
                    <button
                      type="submit"
                      form="cod-checkout-form"
                      className="flex-1 py-3 rounded-lg bg-[#07291F] hover:bg-[#0D4232] text-[#F3E2BE] font-semibold text-sm transition-colors cursor-pointer"
                    >
                      অর্ডার সম্পন্ন করুন
                    </button>
                  </div>
                )}
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
