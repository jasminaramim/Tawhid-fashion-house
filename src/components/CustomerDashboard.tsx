import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Camera,
  CheckCircle2,
  Clock,
  LogOut,
  Package,
  RefreshCw,
  ShoppingBag,
  Truck,
  User,
  XCircle,
} from 'lucide-react';
import { formatBDT, toBanglaNumber } from '../data/storeData';
import { useCustomerAuth } from '../context/CustomerAuthContext';
import { CustomerAuthPanel } from './CustomerAuthPanel';

interface CustomerOrder {
  id: string;
  orderId: string;
  customerName: string;
  phone: string;
  address: string;
  zoneLabel: string;
  subtotal: number;
  deliveryCharge: number;
  total: number;
  paymentMethod?: string;
  paymentTrxId?: string;
  paymentStatus?: string;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  note?: string;
  items: Array<{
    nameBn: string;
    code?: string;
    size: string;
    color?: string;
    price: number;
    quantity: number;
    image?: string;
  }>;
  createdAt?: string;
}

interface CustomerDashboardProps {
  onBackHome: () => void;
}

const THREE_HOURS_MS = 3 * 60 * 60 * 1000;
const STEPS: Array<{ key: string; label: string }> = [
  { key: 'pending', label: 'পেন্ডিং' },
  { key: 'confirmed', label: 'কনফার্মড' },
  { key: 'shipped', label: 'শিপড' },
  { key: 'delivered', label: 'ডেলিভার্ড' },
];

export function CustomerDashboard({ onBackHome }: CustomerDashboardProps) {
  const { customer, token, logout, updateProfile, loading: authLoading } = useCustomerAuth();
  const [tab, setTab] = useState<'orders' | 'profile'>('orders');
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  // Profile edit form
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (!customer) return;
    setFullName(customer.fullName || '');
    setPhone(customer.phone || '');
    setEmail(customer.email || '');
    setAddress(customer.address || '');
    setPhotoUrl(customer.photoUrl || '');
  }, [customer]);

  const fetchOrders = useCallback(async () => {
    if (!token) return;
    setLoadingOrders(true);
    try {
      const res = await fetch('/api/customers/orders', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setOrders(Array.isArray(data) ? data : []);
      }
    } finally {
      setLoadingOrders(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) fetchOrders();
  }, [token, fetchOrders]);

  const handleCancelOrder = async (ord: CustomerOrder) => {
    setMessage(null);
    const createdMs = ord.createdAt ? new Date(ord.createdAt).getTime() : 0;
    if (Date.now() - createdMs > THREE_HOURS_MS) {
      setMessage({
        type: 'err',
        text: 'দুঃখিত, অর্ডার করার ৩ ঘণ্টা পর এটি আর বাতিল করা যাবে না। (Sorry, you cannot cancel this order right now after 3 hours.)',
      });
      return;
    }
    setCancellingId(ord.id);
    try {
      const res = await fetch(`/api/customers/orders/${ord.id}/cancel`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMessage({ type: 'err', text: data.error || 'অর্ডার বাতিল করা যায়নি।' });
        return;
      }
      setMessage({ type: 'ok', text: `অর্ডার #${ord.orderId} সফলভাবে বাতিল করা হয়েছে।` });
      await fetchOrders();
    } finally {
      setCancellingId(null);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) {
      setMessage({ type: 'err', text: 'সঠিক ছবি (সর্বোচ্চ ৫ MB) নির্বাচন করুন।' });
      return;
    }
    setUploadingPhoto(true);
    try {
      const dataBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('read error'));
        reader.readAsDataURL(file);
      });
      const res = await fetch('/api/uploads/customer-photo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename: file.name, mimeType: file.type, dataBase64 }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) {
        setMessage({ type: 'err', text: data.error || 'ছবি আপলোড করা যায়নি।' });
        return;
      }
      setPhotoUrl(data.url);
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    try {
      await updateProfile({
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        address: address.trim(),
        photoUrl,
      });
      setMessage({ type: 'ok', text: 'আপনার প্রোফাইল তথ্য সফলভাবে আপডেট হয়েছে!' });
    } catch (err) {
      setMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'প্রোফাইল আপডেট করা যায়নি।',
      });
    }
  };

  if (!customer || !token) {
    return (
      <div className="pt-24 pb-20 bg-[#FAF7F2] min-h-screen px-4">
        <div className="max-w-lg mx-auto space-y-5">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#2B0712] hover:text-[#8F6B32] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>হোমে ফিরুন</span>
          </button>
          <CustomerAuthPanel />
        </div>
      </div>
    );
  }

  return (
    <div className="pt-20 md:pt-24 pb-20 bg-[#FAF7F2] min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-4 border-b border-[#E5DAC8]">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#2B0712] hover:text-[#8F6B32] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>শপিংয়ে ফিরুন</span>
          </button>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#DCCFB9] bg-white hover:bg-[#FDF2F3] text-xs font-semibold text-[#7A1530] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>লগআউট</span>
          </button>
        </div>

        {/* Profile Hero Card */}
        <div className="bg-gradient-to-br from-[#1C040C] via-[#2B0712] to-[#160309] rounded-2xl p-6 text-[#F8EBCE] border border-[#C9A25E]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-5 shadow-lg">
          <div className="flex items-center gap-4 min-w-0">
            {customer.photoUrl ? (
              <img
                src={customer.photoUrl}
                alt={customer.fullName}
                className="w-16 h-16 rounded-full object-cover border-2 border-[#C9A25E] shrink-0"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-[#C9A25E]/20 border border-[#C9A25E]/60 flex items-center justify-center text-[#E4C993] shrink-0">
                <User className="w-7 h-7" />
              </div>
            )}
            <div className="min-w-0">
              <p className="text-[11px] text-[#E4C993]">আমার ড্যাশবোর্ড</p>
              <h1 className="font-display text-2xl font-bold text-[#FFF9EE] truncate">
                {customer.fullName}
              </h1>
              <p className="text-xs text-[#DECDB2] tabular-nums truncate">
                {customer.phone}
                {customer.email ? ` · ${customer.email}` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="px-4 py-2 rounded-xl bg-white/10 border border-[#C9A25E]/30 text-center">
              <p className="text-[10px] text-[#E4C993]">মোট অর্ডার</p>
              <p className="font-display text-xl font-bold tabular-nums">
                {toBanglaNumber(orders.length)}
              </p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setTab('orders');
              setMessage(null);
            }}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold border cursor-pointer transition-colors ${
              tab === 'orders'
                ? 'bg-[#2B0712] text-[#F8EBCE] border-[#2B0712]'
                : 'bg-white text-[#5A483C] border-[#DCCFB9] hover:border-[#C9A25E]'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>আমার অর্ডার ও ট্র্যাকিং</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('profile');
              setMessage(null);
            }}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold border cursor-pointer transition-colors ${
              tab === 'profile'
                ? 'bg-[#2B0712] text-[#F8EBCE] border-[#2B0712]'
                : 'bg-white text-[#5A483C] border-[#DCCFB9] hover:border-[#C9A25E]'
            }`}
          >
            <User className="w-4 h-4" />
            <span>প্রোফাইল ও তথ্য আপডেট</span>
          </button>
        </div>

        {message && (
          <div
            className={`rounded-xl p-4 text-sm font-medium flex items-start gap-2.5 border ${
              message.type === 'ok'
                ? 'bg-[#E9F5F0] border-[#0A4D38]/30 text-[#0A4D38]'
                : 'bg-[#FDF2F3] border-[#F3CCD2] text-[#9A1B2E]'
            }`}
          >
            {message.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span>{message.text}</span>
          </div>
        )}

        {/* ORDERS & TRACKING TAB */}
        {tab === 'orders' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#1D1215]">
                অর্ডার ইতিহাস ও লাইভ ট্র্যাকিং
              </h2>
              <button
                type="button"
                onClick={fetchOrders}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0A4D38] hover:underline cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingOrders ? 'animate-spin' : ''}`} />
                <span>রিফ্রেশ</span>
              </button>
            </div>

            {loadingOrders && orders.length === 0 ? (
              <p className="bg-white rounded-xl p-10 text-center text-sm text-[#6E5C4E] border border-[#E5DAC8]">
                অর্ডার লোড হচ্ছে...
              </p>
            ) : orders.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center border border-[#E5DAC8] space-y-3">
                <Package className="w-10 h-10 text-[#C9A25E] mx-auto" />
                <p className="font-display text-lg font-bold text-[#1D1215]">
                  আপনার এখনো কোনো অর্ডার নেই
                </p>
                <button
                  type="button"
                  onClick={onBackHome}
                  className="px-5 py-2.5 rounded-xl bg-[#2B0712] text-[#F8EBCE] text-sm font-semibold cursor-pointer"
                >
                  কেনাকাটা শুরু করুন
                </button>
              </div>
            ) : (
              orders.map((ord) => {
                const createdMs = ord.createdAt ? new Date(ord.createdAt).getTime() : 0;
                const elapsedMs = Date.now() - createdMs;
                const canCancelTime = elapsedMs <= THREE_HOURS_MS;
                const remainingMins = Math.max(0, Math.ceil((THREE_HOURS_MS - elapsedMs) / 60000));
                const stepIdx = STEPS.findIndex((s) => s.key === ord.status);
                const isCancelled = ord.status === 'cancelled';

                return (
                  <article
                    key={ord.id}
                    className="bg-white rounded-2xl border border-[#E5DAC8] p-5 sm:p-6 shadow-xs space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#F0E8DA]">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-lg font-bold text-[#2B0712] tabular-nums">
                            #{ord.orderId}
                          </span>
                          <span
                            className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                              isCancelled
                                ? 'bg-[#FEE2E2] text-[#991B1B]'
                                : ord.status === 'delivered'
                                ? 'bg-[#DCFCE7] text-[#166534]'
                                : 'bg-[#FEF3C7] text-[#92400E]'
                            }`}
                          >
                            {ord.status}
                          </span>
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#FAF7F2] border border-[#E5DAC8] text-[#5A483C]">
                            {(ord.paymentMethod || 'cod').toUpperCase()}
                          </span>
                        </div>
                        {ord.createdAt && (
                          <p className="text-xs text-[#7D6A5B] mt-0.5 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{new Date(ord.createdAt).toLocaleString('bn-BD')}</span>
                          </p>
                        )}
                      </div>
                      <span className="font-display text-xl font-bold text-[#2B0712] tabular-nums">
                        {formatBDT(ord.total)}
                      </span>
                    </div>

                    {/* Order Tracking Stepper */}
                    {isCancelled ? (
                      <div className="rounded-xl bg-[#FDF2F3] border border-[#F3CCD2] px-4 py-3 text-xs font-semibold text-[#991B1B] flex items-center gap-2">
                        <XCircle className="w-4 h-4 shrink-0" />
                        <span>এই অর্ডারটি বাতিল করা হয়েছে।</span>
                      </div>
                    ) : (
                      <div className="grid grid-cols-4 gap-2 pt-1">
                        {STEPS.map((st, idx) => {
                          const done = idx <= stepIdx;
                          return (
                            <div key={st.key} className="text-center space-y-1.5">
                              <div
                                className={`h-1.5 rounded-full transition-colors ${
                                  done ? 'bg-[#0A4D38]' : 'bg-[#EAE0D0]'
                                }`}
                              />
                              <p
                                className={`text-[11px] font-semibold ${
                                  done ? 'text-[#0A4D38]' : 'text-[#9A897A]'
                                }`}
                              >
                                {st.label}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Items */}
                    <div className="space-y-2">
                      {(ord.items || []).map((item, idx) => (
                        <div key={idx} className="flex items-center gap-3 text-xs sm:text-sm">
                          {item.image && (
                            <img
                              src={item.image}
                              alt={item.nameBn}
                              className="w-11 h-11 rounded-lg object-cover border border-[#E5DAC8] shrink-0"
                            />
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-[#1D1215] truncate">{item.nameBn}</p>
                            <p className="text-xs text-[#6E5C4E]">
                              {[item.color, item.size].filter(Boolean).join(' / ')} × {item.quantity}
                            </p>
                          </div>
                          <span className="font-bold text-[#2B0712] tabular-nums shrink-0">
                            {formatBDT(item.price * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Shipping & Cancel Action */}
                    <div className="pt-3 border-t border-[#F0E8DA] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#6E5C4E]">
                      <div className="flex items-start gap-1.5">
                        <Truck className="w-4 h-4 text-[#8F6B32] shrink-0 mt-0.5" />
                        <span>
                          {ord.address} ({ord.zoneLabel})
                          {ord.paymentTrxId ? ` · TrxID: ${ord.paymentTrxId}` : ''}
                        </span>
                      </div>

                      {!isCancelled && ord.status !== 'delivered' && ord.status !== 'shipped' && (
                        <div className="flex flex-col sm:items-end gap-1 shrink-0">
                          <button
                            type="button"
                            disabled={cancellingId === ord.id}
                            onClick={() => handleCancelOrder(ord)}
                            className={`px-3.5 py-2 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                              canCancelTime
                                ? 'border-[#F0BFC5] bg-[#FFF5F6] hover:bg-[#FEE2E2] text-[#991B1B]'
                                : 'border-[#E5DAC8] bg-[#FAF7F2] text-[#8E7D6C]'
                            }`}
                          >
                            {cancellingId === ord.id ? 'বাতিল হচ্ছে...' : 'অর্ডার বাতিল করুন'}
                          </button>
                          <span className="text-[10px] text-[#8E7D6C]">
                            {canCancelTime
                              ? `আরও ${toBanglaNumber(remainingMins)} মিনিট বাতিল করা যাবে`
                              : '৩ ঘণ্টা পার হয়ে গেছে — বাতিলযোগ্য নয়'}
                          </span>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })
            )}
          </div>
        )}

        {/* PROFILE EDIT TAB */}
        {tab === 'profile' && (
          <form
            onSubmit={handleSaveProfile}
            className="bg-white rounded-2xl border border-[#E5DAC8] p-6 sm:p-8 max-w-2xl space-y-5 shadow-xs"
          >
            <h2 className="font-display text-xl font-bold text-[#1D1215]">
              আপনার প্রোফাইল ও ঠিকানা আপডেট করুন
            </h2>

            <div className="flex items-center gap-4 p-3.5 rounded-xl bg-[#FAF7F2] border border-[#EAE0D0]">
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt={fullName}
                  className="w-16 h-16 rounded-full object-cover border-2 border-[#C9A25E] shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-[#EFE8DC] border border-dashed border-[#C9A25E] flex items-center justify-center text-[#8F6B32] shrink-0">
                  <User className="w-7 h-7" />
                </div>
              )}
              <div>
                <p className="text-xs font-semibold text-[#1D1215] mb-1">প্রোফাইল ছবি</p>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2B0712] hover:bg-[#470E20] text-[#F8EBCE] text-xs font-semibold cursor-pointer">
                  <Camera className="w-3.5 h-3.5" />
                  <span>{uploadingPhoto ? 'আপলোড হচ্ছে...' : 'ছবি পরিবর্তন করুন'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    disabled={uploadingPhoto}
                    onChange={handlePhotoUpload}
                  />
                </label>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#1D1215] mb-1">পূর্ণ নাম *</label>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#DCCFB9] text-sm focus:outline-none focus:border-[#C9A25E] focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1D1215] mb-1">ফোন নম্বর *</label>
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#DCCFB9] text-sm focus:outline-none focus:border-[#C9A25E] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1D1215] mb-1">ইমেইল (ঐচ্ছিক)</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#DCCFB9] text-sm focus:outline-none focus:border-[#C9A25E] focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1D1215] mb-1">সম্পূর্ণ ঠিকানা *</label>
              <textarea
                required
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#DCCFB9] text-sm focus:outline-none focus:border-[#C9A25E] focus:bg-white resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={authLoading || uploadingPhoto}
              className="px-6 py-3 rounded-xl bg-[#07291F] hover:bg-[#0D4232] disabled:opacity-60 text-[#F3E2BE] font-semibold text-sm cursor-pointer"
            >
              {authLoading ? 'সেভ হচ্ছে...' : 'পরিবর্তন সেভ করুন'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
