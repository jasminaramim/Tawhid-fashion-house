import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Lock,
  LogOut,
  MessageCircle,
  Printer,
  ShieldCheck,
  ShoppingBag,
  Upload,
  User,
} from 'lucide-react';
import { motion } from 'framer-motion';
import {
  buildWhatsAppLink,
  type CartItem,
  formatBDT,
  toBanglaNumber,
} from '../data/storeData';
import { useStore } from '../context/StoreContext';
import { useCustomerAuth } from '../context/CustomerAuthContext';
import { CustomerAuthPanel } from './CustomerAuthPanel';
import { SafeImage } from './SafeImage';

interface CheckoutPageProps {
  items: CartItem[];
  onClearCart: () => void;
  onBackToCart: () => void;
  onBackHome: () => void;
  onOpenAccount?: () => void;
}

interface OrderReceipt {
  orderId: string;
  customerName: string;
  phone: string;
  address: string;
  zoneLabel: string;
  subtotal: number;
  deliveryCharge: number;
  total: number;
  itemsCount: number;
  paymentMethod: string;
  paymentTrxId?: string;
  createdAt: string;
  items: Array<{
    code?: string;
    nameBn: string;
    size: string;
    color?: string;
    price: number;
    quantity: number;
  }>;
  summaryText: string;
}

type PaymentMethod = 'cod' | 'bkash' | 'nagad' | 'rocket';

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  cod: 'ক্যাশ অন ডেলিভারি (COD)',
  bkash: 'বিকাশ (bKash)',
  nagad: 'নগদ (Nagad)',
  rocket: 'রকেট (Rocket)',
};

export function CheckoutPage({
  items,
  onClearCart,
  onBackToCart,
  onBackHome,
  onOpenAccount,
}: CheckoutPageProps) {
  const { company } = useStore();
  const { customer, token: customerToken, logout: customerLogout } = useCustomerAuth();
  const deliveryZones = company?.deliveryZones?.length
    ? company.deliveryZones
    : [{ id: 'standard', label: 'সারা বাংলাদেশ', charge: 120, eta: '২-৪ দিন' }];
  const freeDeliveryThreshold = company?.freeDeliveryThreshold ?? 3000;

  const [zoneId, setZoneId] = useState<string>('');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState('');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [paymentSenderPhone, setPaymentSenderPhone] = useState('');
  const [paymentTrxId, setPaymentTrxId] = useState('');
  const [paymentScreenshotUrl, setPaymentScreenshotUrl] = useState('');
  const [uploadingProof, setUploadingProof] = useState(false);
  const [copiedNumber, setCopiedNumber] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);

  const getMethodNumber = (m: PaymentMethod): string => {
    const fallback = company?.primaryPhone || '';
    if (m === 'bkash') return (company?.bkashNumber ?? fallback).trim();
    if (m === 'nagad') return (company?.nagadNumber ?? fallback).trim();
    if (m === 'rocket') return (company?.rocketNumber ?? fallback).trim();
    return '';
  };

  const handleCopyNumber = async (num: string) => {
    try {
      await navigator.clipboard.writeText(num.replace(/[^\d+]/g, ''));
      setCopiedNumber(true);
      window.setTimeout(() => setCopiedNumber(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleUploadProof = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('অনুগ্রহ করে একটি বৈধ স্ক্রিনশট ছবি (JPG/PNG/WEBP) নির্বাচন করুন।');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError('স্ক্রিনশট ছবির সাইজ ৮ MB এর কম হতে হবে।');
      return;
    }
    setUploadingProof(true);
    setError('');
    try {
      const dataBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('read error'));
        reader.readAsDataURL(file);
      });
      const res = await fetch('/api/uploads/payment-proof', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: file.name,
          mimeType: file.type,
          dataBase64,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) {
        setError(data.error || 'স্ক্রিনশট আপলোড করা যায়নি।');
        return;
      }
      setPaymentScreenshotUrl(data.url);
    } catch {
      setError('স্ক্রিনশট আপলোডের সময় সমস্যা হয়েছে।');
    } finally {
      setUploadingProof(false);
    }
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (!zoneId && deliveryZones.length > 0) {
      setZoneId(deliveryZones[0].id);
    }
  }, [deliveryZones, zoneId]);

  useEffect(() => {
    if (!customer) return;
    if (!customerName) setCustomerName(customer.fullName || '');
    if (!phone) setPhone(customer.phone || '');
    if (!address) setAddress(customer.address || '');
  }, [customer, customerName, phone, address]);

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const selectedZone = deliveryZones.find((z) => z.id === zoneId) || deliveryZones[0];
  const isFreeDelivery = subtotal >= freeDeliveryThreshold;
  const deliveryCharge = items.length === 0 || isFreeDelivery ? 0 : selectedZone.charge;
  const grandTotal = subtotal + deliveryCharge;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      setError('অনুগ্রহ করে নাম, মোবাইল নম্বর এবং সম্পূর্ণ ডেলিভারি ঠিকানা পূরণ করুন।');
      return;
    }
    if (paymentMethod !== 'cod' && !paymentTrxId.trim()) {
      setError('অনুগ্রহ করে পেমেন্ট Transaction ID (TrxID) লিখুন।');
      return;
    }
    if (!customer || !customerToken) {
      setError('অর্ডার করার জন্য অনুগ্রহ করে প্রথমে লগইন বা রেজিস্টার করুন।');
      return;
    }
    setError('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${customerToken}`,
        },
        body: JSON.stringify({
          customerName: customerName.trim(),
          phone: phone.trim(),
          district: district.trim(),
          address: address.trim(),
          zoneId: selectedZone.id,
          note: note.trim(),
          paymentMethod,
          paymentSenderPhone: paymentMethod !== 'cod' ? paymentSenderPhone.trim() : '',
          paymentTrxId: paymentMethod !== 'cod' ? paymentTrxId.trim() : '',
          paymentScreenshotUrl: paymentMethod !== 'cod' ? paymentScreenshotUrl : '',
          items: items.map((i) => ({
            productId: i.product.id,
            code: i.product.code,
            nameBn: i.product.nameBn,
            size: i.size,
            color: i.color || '',
            quantity: i.quantity,
          })),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'অর্ডার সম্পন্ন করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।');
        setSubmitting(false);
        return;
      }

      const verifiedLines = Array.isArray(data.items)
        ? data.items.map(
            (i: { nameBn: string; size: string; color?: string; quantity: number; price: number }) =>
              `• ${i.nameBn} (${[i.color, i.size].filter(Boolean).join(' / ')}) × ${i.quantity} = ৳${i.price * i.quantity}`
          )
        : [];
      const fullAddress = district.trim() ? `${address.trim()}, ${district.trim()}` : address.trim();
      const payLabel = PAYMENT_LABELS[(data.paymentMethod as PaymentMethod) || 'cod'];
      const payInfo =
        data.paymentMethod && data.paymentMethod !== 'cod'
          ? `\nপেমেন্ট মাধ্যম: ${payLabel}\nTrxID: ${data.paymentTrxId}`
          : `\nপেমেন্ট মাধ্যম: ${payLabel}`;
      const summaryText = `নতুন অর্ডার (${data.orderId})\nনাম: ${data.customerName}\nফোন: ${data.phone}\nঠিকানা: ${fullAddress}\nএলাকা: ${data.zoneLabel}\n${verifiedLines.join('\n')}${payInfo}\nমোট প্রদেয়: ৳${data.total}${note.trim() ? `\nনোট: ${note.trim()}` : ''}`;

      setReceipt({
        orderId: data.orderId,
        customerName: data.customerName,
        phone: data.phone,
        address: fullAddress,
        zoneLabel: data.zoneLabel,
        subtotal: data.subtotal ?? subtotal,
        deliveryCharge: data.deliveryCharge ?? deliveryCharge,
        total: data.total,
        itemsCount: data.itemsCount ?? totalCount,
        paymentMethod: data.paymentMethod || 'cod',
        paymentTrxId: data.paymentTrxId || '',
        createdAt: new Date().toLocaleString('bn-BD'),
        items: Array.isArray(data.items) ? data.items : [],
        summaryText,
      });
      onClearCart();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setError('সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি।');
    } finally {
      setSubmitting(false);
    }
  };

  if (receipt) {
    return (
      <div className="pt-24 pb-20 bg-[#FAF7F2] min-h-screen px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="max-w-2xl mx-auto bg-white rounded-2xl border border-[#C9A25E]/40 shadow-xl overflow-hidden"
        >
          {/* Thank You Header */}
          <div className="bg-gradient-to-br from-[#1C040C] via-[#2B0712] to-[#160309] p-6 sm:p-8 text-center text-[#F8EBCE] border-b border-[#C9A25E]/30">
            <CheckCircle2 className="w-14 h-14 text-[#E4C993] mx-auto mb-3" strokeWidth={1.6} />
            <p className="text-xs tracking-wide text-[#E4C993] mb-1">
              ধন্যবাদ! আপনার অর্ডারটি সফলভাবে সম্পন্ন হয়েছে
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#FFF9EE]">
              ইনভয়েস ও বিলিং তথ্য
            </h1>
            <p className="text-sm text-[#DECDB2] mt-1 tabular-nums">
              অর্ডার আইডি: <strong className="text-white">#{receipt.orderId}</strong> · {receipt.createdAt}
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* Customer Billing Info */}
            <div className="grid sm:grid-cols-2 gap-4 bg-[#FAF7F2] rounded-xl border border-[#EAE0D0] p-4 text-sm">
              <div className="space-y-1">
                <p className="text-[11px] font-bold text-[#8F6B32]">কাস্টমারের তথ্য</p>
                <p className="font-bold text-[#1D1215]">{receipt.customerName}</p>
                <p className="text-xs text-[#5A483C] tabular-nums">{receipt.phone}</p>
                <p className="text-xs text-[#5A483C]">{receipt.address}</p>
              </div>
              <div className="space-y-1 sm:text-right">
                <p className="text-[11px] font-bold text-[#8F6B32]">পেমেন্ট ও ডেলিভারি</p>
                <p className="font-semibold text-[#1D1215]">
                  {PAYMENT_LABELS[(receipt.paymentMethod as PaymentMethod) || 'cod']}
                </p>
                {receipt.paymentTrxId && (
                  <p className="text-xs text-[#0A4D38] font-semibold tabular-nums">
                    TrxID: {receipt.paymentTrxId}
                  </p>
                )}
                <p className="text-xs text-[#5A483C]">{receipt.zoneLabel}</p>
              </div>
            </div>

            {/* Itemized Billing Table */}
            <div className="rounded-xl border border-[#E5DAC8] overflow-hidden">
              <table className="w-full text-xs sm:text-sm">
                <thead className="bg-[#EFE8DC] text-[#3B2A22]">
                  <tr>
                    <th className="p-3 text-left">পণ্য</th>
                    <th className="p-3 text-center">পরিমাণ</th>
                    <th className="p-3 text-right">মোট</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0E8DA]">
                  {receipt.items.map((item, idx) => (
                    <tr key={idx}>
                      <td className="p-3">
                        <p className="font-semibold text-[#1D1215]">{item.nameBn}</p>
                        <p className="text-[11px] text-[#7D6A5B]">
                          {[item.code, item.color, item.size].filter(Boolean).join(' · ')}
                        </p>
                      </td>
                      <td className="p-3 text-center tabular-nums">{toBanglaNumber(item.quantity)}</td>
                      <td className="p-3 text-right font-bold tabular-nums">
                        {formatBDT(item.price * item.quantity)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals */}
            <div className="space-y-2 text-sm bg-[#FAF7F2] rounded-xl p-4 border border-[#EAE0D0]">
              <div className="flex justify-between text-[#5A483C]">
                <span>উপমোট</span>
                <span className="tabular-nums font-medium">{formatBDT(receipt.subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#5A483C]">
                <span>ডেলিভারি চার্জ</span>
                <span className="tabular-nums font-medium text-[#0A4D38]">
                  {receipt.deliveryCharge === 0 ? 'ফ্রি' : formatBDT(receipt.deliveryCharge)}
                </span>
              </div>
              <div className="flex justify-between pt-2.5 border-t border-[#E5DAC8] text-base font-bold text-[#2B0712]">
                <span>সর্বমোট বিল</span>
                <span className="tabular-nums text-lg">{formatBDT(receipt.total)}</span>
              </div>
            </div>

            <p className="text-xs text-center text-[#6E5C4E]">
              অর্ডার করার <strong>৩ ঘণ্টার মধ্যে</strong> আপনি আপনার ড্যাশবোর্ড থেকে অর্ডার বাতিল বা ট্র্যাক করতে পারবেন।
            </p>

            {/* Actions */}
            <div className="grid sm:grid-cols-2 gap-3 print:hidden">
              {onOpenAccount && (
                <button
                  type="button"
                  onClick={onOpenAccount}
                  className="py-3 px-5 rounded-xl bg-[#2B0712] hover:bg-[#470E20] text-[#F8EBCE] font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>আমার ড্যাশবোর্ড ও ট্র্যাকিং</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => window.print()}
                className="py-3 px-5 rounded-xl border border-[#C9A25E] text-[#2B0712] hover:bg-[#FAF3E6] font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>বিল প্রিন্ট করুন</span>
              </button>
              {company && (
                <a
                  href={buildWhatsAppLink(company.whatsappModerator, receipt.summaryText)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-3 px-5 rounded-xl bg-[#07291F] hover:bg-[#0D4232] text-[#F3E2BE] font-semibold text-sm flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp-এ রসিদ পাঠান</span>
                </a>
              )}
              <button
                type="button"
                onClick={onBackHome}
                className="py-3 px-5 rounded-xl border border-[#D4C6AF] text-[#2B1B1D] hover:bg-[#EFE8DC] font-semibold text-sm cursor-pointer"
              >
                হোমে ফিরুন
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="pt-20 md:pt-24 pb-20 bg-[#FAF7F2] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Back Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-4 mb-8 border-b border-[#E5DAC8]">
          <button
            type="button"
            onClick={onBackToCart}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#2B0712] hover:text-[#8F6B32] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>শপিং ব্যাগে ফিরুন</span>
          </button>

          <span className="text-xs sm:text-sm text-[#0A4D38] font-medium flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" />
            নিরাপদ ক্যাশ অন ডেলিভারি চেকআউট
          </span>
        </div>

        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1D1215] mb-7">
          চেকআউট ও ডেলিভারি তথ্য
        </h1>

        {items.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E6DDD0] p-12 text-center max-w-xl mx-auto">
            <p className="font-display text-xl text-[#1D1215] mb-4">
              চেকআউটের জন্য আপনার ব্যাগে কোনো পণ্য নেই
            </p>
            <button
              type="button"
              onClick={onBackHome}
              className="px-6 py-2.5 rounded-xl bg-[#2B0712] text-[#F3E2BE] text-sm font-semibold hover:bg-[#470E20] transition-colors cursor-pointer"
            >
              কালেকশন দেখুন
            </button>
          </div>
        ) : (
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            {/* Left: Login/Register gate OR Delivery & Payment Form */}
            {!customer || !customerToken ? (
              <div className="lg:col-span-7">
                <CustomerAuthPanel />
              </div>
            ) : (
            <form
              id="full-checkout-form"
              onSubmit={handleSubmit}
              className="lg:col-span-7 bg-white rounded-2xl border border-[#E6DDD0] p-6 sm:p-8 shadow-sm space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[#FAF7F2] border border-[#C9A25E]/35">
                <div className="flex items-center gap-3 min-w-0">
                  {customer.photoUrl ? (
                    <img
                      src={customer.photoUrl}
                      alt={customer.fullName}
                      className="w-10 h-10 rounded-full object-cover border border-[#C9A25E] shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-[#2B0712] text-[#F3E2BE] flex items-center justify-center shrink-0">
                      <User className="w-4 h-4" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-[#1D1215] truncate">
                      {customer.fullName}
                    </p>
                    <p className="text-xs text-[#6E5C4E] truncate tabular-nums">
                      {customer.phone}
                      {customer.email ? ` · ${customer.email}` : ''}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={customerLogout}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DCCFB9] hover:bg-white text-xs font-medium text-[#7A1530] cursor-pointer shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>লগআউট</span>
                </button>
              </div>
              <h2 className="font-display text-xl font-bold text-[#1D1215] pb-3 border-b border-[#EFE8DC]">
                ১. ক্রেতার তথ্য
              </h2>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#1D1215] mb-1.5">
                    আপনার পূর্ণ নাম *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="যেমন: মোঃ তানভীর আহমেদ"
                    className="w-full px-4 py-2.5 rounded-lg bg-[#FAF7F2] border border-[#DCCFB9] text-sm focus:outline-none focus:border-[#C9A25E]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#1D1215] mb-1.5">
                    সচল মোবাইল নম্বর *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    className="w-full px-4 py-2.5 rounded-lg bg-[#FAF7F2] border border-[#DCCFB9] text-sm tabular-nums focus:outline-none focus:border-[#C9A25E]"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#1D1215] mb-1.5">
                    জেলা / শহর
                  </label>
                  <input
                    type="text"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    placeholder="যেমন: গাইবান্ধা / রংপুর / ঢাকা"
                    className="w-full px-4 py-2.5 rounded-lg bg-[#FAF7F2] border border-[#DCCFB9] text-sm focus:outline-none focus:border-[#C9A25E]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#1D1215] mb-1.5">
                    ডেলিভারি এলাকা নির্বাচন করুন
                  </label>
                  <select
                    value={zoneId}
                    onChange={(e) => setZoneId(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-lg bg-[#FAF7F2] border border-[#DCCFB9] text-sm focus:outline-none focus:border-[#C9A25E]"
                  >
                    {deliveryZones.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.label} ({formatBDT(z.charge)} · {z.eta})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#1D1215] mb-1.5">
                  সম্পূর্ণ ঠিকানা *
                </label>
                <textarea
                  rows={3}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="বাসা নং, রোড / গ্রাম, পোস্ট অফিস, থানা..."
                  className="w-full px-4 py-2.5 rounded-lg bg-[#FAF7F2] border border-[#DCCFB9] text-sm focus:outline-none focus:border-[#C9A25E] resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#1D1215] mb-1.5">
                  বিশেষ নির্দেশনা / নোট (ঐচ্ছিক)
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="পছন্দের রঙ, ডেলিভারি সময় বা উপহারের নোট..."
                  className="w-full px-4 py-2.5 rounded-lg bg-[#FAF7F2] border border-[#DCCFB9] text-sm focus:outline-none focus:border-[#C9A25E]"
                />
              </div>

              <div className="pt-3 border-t border-[#EFE8DC] space-y-3">
                <h3 className="font-display text-lg font-bold text-[#1D1215] flex items-center gap-2">
                  <Lock className="w-4 h-4 text-[#0A4D38]" />
                  <span>২. পেমেন্ট মাধ্যম</span>
                </h3>

                {/* Cash on Delivery */}
                <label
                  className={`block rounded-xl p-4 border transition-colors cursor-pointer ${
                    paymentMethod === 'cod'
                      ? 'border-[#0A4D38] bg-[#F5F9F7]'
                      : 'border-[#E2D8C7] bg-white hover:border-[#C9A25E]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === 'cod'}
                        onChange={() => setPaymentMethod('cod')}
                        className="mt-1 accent-[#0A4D38]"
                      />
                      <div>
                        <p className="font-semibold text-sm text-[#1D1215]">
                          ক্যাশ অন ডেলিভারি (COD)
                        </p>
                        <p className="text-xs text-[#6E5C4E]">
                          পণ্য হাতে পেয়ে নগদ টাকা পরিশোধ করুন
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#E3F4EE] text-[#0A4D38] shrink-0">
                      Active
                    </span>
                  </div>
                </label>

                {/* Manual Mobile Banking: bKash, Nagad, Rocket */}
                {(
                  [
                    {
                      id: 'bkash' as PaymentMethod,
                      title: 'বিকাশ (bKash)',
                      badge: 'bKash Manual Payment',
                      accentBg: 'bg-[#FFF5F8]',
                      accentBorder: 'border-[#F2BDD0]',
                      pillBg: 'bg-[#E2136E]',
                      numberColor: 'text-[#C81062]',
                    },
                    {
                      id: 'nagad' as PaymentMethod,
                      title: 'নগদ (Nagad)',
                      badge: 'Nagad Manual Payment',
                      accentBg: 'bg-[#FFF7F2]',
                      accentBorder: 'border-[#F5CFB6]',
                      pillBg: 'bg-[#EC6408]',
                      numberColor: 'text-[#C75206]',
                    },
                    {
                      id: 'rocket' as PaymentMethod,
                      title: 'রকেট (Rocket)',
                      badge: 'Rocket Manual Payment',
                      accentBg: 'bg-[#F8F3FC]',
                      accentBorder: 'border-[#DFC6F2]',
                      pillBg: 'bg-[#8C3494]',
                      numberColor: 'text-[#74267B]',
                    },
                  ]
                )
                  .map((m) => ({ ...m, num: getMethodNumber(m.id) }))
                  .filter((m) => Boolean(m.num))
                  .map((method) => {
                  const active = paymentMethod === method.id;
                  return (
                    <div
                      key={method.id}
                      className={`rounded-xl border transition-colors overflow-hidden ${
                        active
                          ? 'border-[#0A4D38] bg-white shadow-sm'
                          : 'border-[#E2D8C7] bg-white hover:border-[#C9A25E]'
                      }`}
                    >
                      <label className="flex items-start justify-between gap-3 p-4 cursor-pointer">
                        <div className="flex items-start gap-3">
                          <input
                            type="radio"
                            name="paymentMethod"
                            checked={active}
                            onChange={() => setPaymentMethod(method.id)}
                            className="mt-1 accent-[#0A4D38]"
                          />
                          <div>
                            <p className="font-semibold text-sm text-[#1D1215]">
                              {method.title}
                            </p>
                            <p className="text-xs text-[#6E5C4E]">
                              ম্যানুয়াল Send Money — TrxID ও স্ক্রিনশট দিয়ে পেমেন্ট করুন
                            </p>
                          </div>
                        </div>
                        <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#E3F4EE] text-[#0A4D38] shrink-0">
                          Manual Pay
                        </span>
                      </label>

                      {active && (
                        <div className={`mx-4 mb-4 p-4 rounded-xl border ${method.accentBg} ${method.accentBorder} space-y-3.5`}>
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <span className={`inline-block text-[11px] font-bold text-white px-2.5 py-0.5 rounded-full ${method.pillBg}`}>
                                {method.badge}
                              </span>
                              <p className="text-xs text-[#4C3A30] mt-1.5">
                                নিচের নম্বরে <strong className="tabular-nums">{formatBDT(grandTotal)}</strong> টাকা Send Money করুন:
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleCopyNumber(method.num)}
                              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-[#E2D8C7] hover:border-[#C9A25E] text-sm font-bold tabular-nums cursor-pointer shadow-xs"
                            >
                              <span className={method.numberColor}>{method.num}</span>
                              {copiedNumber ? (
                                <Check className="w-4 h-4 text-[#0A4D38]" />
                              ) : (
                                <Copy className="w-4 h-4 text-[#6E5C4E]" />
                              )}
                            </button>
                          </div>

                          <ol className="text-xs text-[#4C3A30] bg-white/85 rounded-lg border border-black/5 p-3 space-y-1 list-decimal list-inside">
                            <li>আপনার {method.title} অ্যাপ খুলুন এবং <strong>Send Money</strong> সিলেক্ট করুন।</li>
                            <li>প্রাপক নম্বর হিসেবে <strong className="tabular-nums">{method.num}</strong> দিন।</li>
                            <li>টাকার পরিমাণ দিন <strong className="tabular-nums">{formatBDT(grandTotal)}</strong> এবং পিন দিয়ে নিশ্চিত করুন।</li>
                            <li>পেমেন্ট সফল হলে <strong>Transaction ID (TrxID)</strong> কপি করে নিচে বসান ও স্ক্রিনশট আপলোড করুন।</li>
                          </ol>

                          <div className="grid sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-xs font-medium text-[#1D1215] mb-1">
                                আপনার {method.id.toUpperCase()} নম্বর
                              </label>
                              <input
                                type="tel"
                                value={paymentSenderPhone}
                                onChange={(e) => setPaymentSenderPhone(e.target.value)}
                                placeholder="01XXXXXXXXX"
                                className="w-full px-3 py-2 rounded-lg bg-white border border-[#DCCFB9] text-sm focus:outline-none focus:border-[#0A4D38]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-[#1D1215] mb-1">
                                Transaction ID (TrxID) *
                              </label>
                              <input
                                type="text"
                                required
                                value={paymentTrxId}
                                onChange={(e) => setPaymentTrxId(e.target.value)}
                                placeholder="যেমন: BL84K2P9Q1"
                                className="w-full px-3 py-2 rounded-lg bg-white border border-[#DCCFB9] text-sm focus:outline-none focus:border-[#0A4D38] uppercase"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-medium text-[#1D1215] mb-1.5">
                              পেমেন্ট স্ক্রিনশট আপলোড করুন (ঐচ্ছিক তবে যাচাই দ্রুত হয়)
                            </label>
                            <label className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-lg border-2 border-dashed border-[#C9A25E]/60 bg-white hover:bg-[#FAF7F2] text-xs font-semibold text-[#0A4D38] cursor-pointer transition-colors">
                              <Upload className="w-4 h-4" />
                              <span>
                                {uploadingProof
                                  ? 'স্ক্রিনশট আপলোড হচ্ছে...'
                                  : paymentScreenshotUrl
                                  ? 'স্ক্রিনশট আপলোড সম্পন্ন হয়েছে (পরিবর্তন করুন)'
                                  : 'স্ক্রিনশট ছবি নির্বাচন করুন'}
                              </span>
                              <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                className="hidden"
                                disabled={uploadingProof}
                                onChange={handleUploadProof}
                              />
                            </label>
                            {paymentScreenshotUrl && (
                              <img
                                src={paymentScreenshotUrl}
                                alt="পেমেন্ট স্ক্রিনশট"
                                className="mt-2 h-24 rounded-lg border border-[#DCCFB9] object-cover"
                              />
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {error && (
                <p className="text-xs font-medium text-[#9A1B2E] bg-[#FDF2F3] border border-[#F3CCD2] rounded-lg px-4 py-2.5">
                  {error}
                </p>
              )}
            </form>
            )}

            {/* Right Sticky Order Summary */}
            <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-white rounded-2xl border border-[#E6DDD0] p-6 sm:p-7 shadow-sm space-y-5">
              <h2 className="font-display text-xl font-bold text-[#1D1215] pb-3 border-b border-[#EFE8DC]">
                আপনার অর্ডার ({toBanglaNumber(totalCount)}টি পণ্য)
              </h2>

              <ul className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {items.map((item) => (
                  <li
                    key={`${item.product.id}-${item.size}-${item.color || ''}`}
                    className="flex items-center gap-3 pb-3 border-b border-[#F4EFE6] last:border-0 last:pb-0"
                  >
                    <SafeImage
                      src={item.product.image}
                      alt={item.product.nameBn}
                      className="w-14 h-14 rounded-lg object-cover object-top shrink-0 bg-[#F2ECE1]"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-display text-sm font-semibold text-[#1D1215] truncate">
                        {item.product.nameBn}
                      </p>
                      <p className="text-xs text-[#7D6A5B] truncate">
                        {[item.color, item.size].filter(Boolean).join(' / ')} · ×{toBanglaNumber(item.quantity)}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-[#2B0712] tabular-nums shrink-0">
                      {formatBDT(item.product.price * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="space-y-2.5 pt-3 border-t border-[#EFE8DC] text-sm">
                <div className="flex justify-between text-[#5A483C]">
                  <span>উপমোট</span>
                  <span className="font-medium tabular-nums">{formatBDT(subtotal)}</span>
                </div>
                <div className="flex justify-between text-[#5A483C]">
                  <span>ডেলিভারি চার্জ ({selectedZone.label})</span>
                  <span className="font-medium text-[#0A4D38] tabular-nums">
                    {isFreeDelivery ? 'ফ্রি' : formatBDT(deliveryCharge)}
                  </span>
                </div>
                <div className="flex justify-between text-base font-bold text-[#1D1215] pt-3 border-t border-[#EFE8DC]">
                  <span>সর্বমোট প্রদেয়</span>
                  <span className="text-xl text-[#2B0712] tabular-nums">
                    {formatBDT(grandTotal)}
                  </span>
                </div>
              </div>

              {customer && customerToken ? (
                <button
                  type="submit"
                  form="full-checkout-form"
                  disabled={submitting}
                  className="w-full py-3.5 px-6 rounded-xl bg-[#07291F] hover:bg-[#0D4232] disabled:opacity-60 text-[#F3E2BE] font-semibold text-base transition-colors cursor-pointer"
                >
                  {submitting
                    ? 'অর্ডার সংরক্ষণ হচ্ছে...'
                    : paymentMethod === 'cod'
                    ? `অর্ডার কনফার্ম করুন · ${formatBDT(grandTotal)}`
                    : `${paymentMethod.toUpperCase()} পেমেন্ট তথ্যসহ অর্ডার করুন`}
                </button>
              ) : (
                <div className="w-full py-3 px-4 rounded-xl bg-[#FAF7F2] border border-[#C9A25E]/40 text-center text-xs font-semibold text-[#7A1530]">
                  পেমেন্ট করতে বাম পাশ থেকে লগইন বা রেজিস্টার করুন
                </div>
              )}

              <p className="text-[11px] text-center text-[#7D6A5B]">
                অর্ডারটি সরাসরি ডাটাবেইসে সংরক্ষিত হবে এবং WhatsApp-এ পাঠানোর রসিদ তৈরি হবে।
              </p>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
