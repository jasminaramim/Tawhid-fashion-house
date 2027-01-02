import { useState } from 'react';
import { Camera, Lock, LogIn, User, UserPlus } from 'lucide-react';
import { useCustomerAuth } from '../context/CustomerAuthContext';

export function CustomerAuthPanel() {
  const { login, register, loading } = useCustomerAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [error, setError] = useState('');

  // Login fields
  const [identifier, setIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register fields
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [regPassword, setRegPassword] = useState('');

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('অনুগ্রহ করে একটি বৈধ ছবি (JPG/PNG/WEBP) নির্বাচন করুন।');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('ছবির সাইজ ৫ MB এর কম হতে হবে।');
      return;
    }
    setUploadingPhoto(true);
    setError('');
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
        body: JSON.stringify({
          filename: file.name,
          mimeType: file.type,
          dataBase64,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) {
        setError(data.error || 'ছবি আপলোড করা যায়নি।');
        return;
      }
      setPhotoUrl(data.url);
    } catch {
      setError('ছবি আপলোডের সময় সমস্যা হয়েছে।');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const idTrimmed = identifier.trim();
    try {
      await login(idTrimmed, loginPassword);
    } catch (customerErr) {
      // If not a customer account, also allow admin/staff credentials to sign in straight to /admin
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: idTrimmed, password: loginPassword }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.token && data.user) {
          try {
            localStorage.setItem('tawhid_admin_token_v1', data.token);
            localStorage.setItem('tawhid_admin_user_v1', JSON.stringify(data.user));
          } catch {
            // ignore storage errors
          }
          window.history.pushState({}, '', '/admin');
          window.dispatchEvent(new PopStateEvent('popstate'));
          return;
        }
      } catch {
        // fall through to show original customer error
      }
      setError(customerErr instanceof Error ? customerErr.message : 'লগইন করা যায়নি।');
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await register({
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        address: address.trim(),
        photoUrl,
        password: regPassword,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'অ্যাকাউন্ট তৈরি করা যায়নি।');
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#C9A25E]/40 overflow-hidden shadow-md">
      {/* Header */}
      <div className="bg-gradient-to-br from-[#1C040C] via-[#2B0712] to-[#160309] px-6 py-5 text-[#F8EBCE] border-b border-[#C9A25E]/30">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#E4C993] mb-1">
          <Lock className="w-3.5 h-3.5" />
          <span>নিরাপদ পেমেন্টের জন্য</span>
        </div>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-[#FFF9EE]">
          অর্ডার সম্পন্ন করতে লগইন বা রেজিস্টার করুন
        </h2>
        <p className="text-xs sm:text-sm text-[#DECDB2] mt-1">
          একবার অ্যাকাউন্ট তৈরি করলে প্রতিবার আপনার ঠিকানা অটোমেটিক পূরণ হবে।
        </p>
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-2 border-b border-[#E5DAC8] bg-[#FAF7F2]">
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setError('');
          }}
          className={`py-3 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
            mode === 'login'
              ? 'bg-white text-[#2B0712] border-b-2 border-[#C9A25E]'
              : 'text-[#6E5C4E] hover:text-[#2B0712]'
          }`}
        >
          <LogIn className="w-4 h-4" />
          <span>লগইন</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('register');
            setError('');
          }}
          className={`py-3 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
            mode === 'register'
              ? 'bg-white text-[#2B0712] border-b-2 border-[#C9A25E]'
              : 'text-[#6E5C4E] hover:text-[#2B0712]'
          }`}
        >
          <UserPlus className="w-4 h-4" />
          <span>নতুন অ্যাকাউন্ট</span>
        </button>
      </div>

      <div className="p-6">
        {error && (
          <p className="mb-4 text-xs font-medium text-[#9A1B2E] bg-[#FDF2F3] border border-[#F3CCD2] rounded-lg px-3.5 py-2.5">
            {error}
          </p>
        )}

        {mode === 'login' ? (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#1D1215] mb-1">
                ফোন নম্বর অথবা ইমেইল *
              </label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="01XXXXXXXXX বা email@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#DCCFB9] text-sm focus:outline-none focus:border-[#C9A25E] focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1D1215] mb-1">
                পাসওয়ার্ড *
              </label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="আপনার পাসওয়ার্ড লিখুন"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#DCCFB9] text-sm focus:outline-none focus:border-[#C9A25E] focus:bg-white"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#07291F] hover:bg-[#0D4232] disabled:opacity-60 text-[#F3E2BE] font-semibold text-sm transition-colors cursor-pointer"
            >
              {loading ? 'লগইন হচ্ছে...' : 'লগইন করে পেমেন্টে যান'}
            </button>
            <p className="text-center text-xs text-[#6E5C4E]">
              অ্যাকাউন্ট নেই?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
                className="font-semibold text-[#7A1530] underline underline-offset-2 cursor-pointer"
              >
                এখনই রেজিস্টার করুন
              </button>
            </p>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            {/* Optional Profile Photo */}
            <div className="flex items-center gap-4 p-3 rounded-xl bg-[#FAF7F2] border border-[#EAE0D0]">
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt="Profile"
                  className="w-14 h-14 rounded-full object-cover border-2 border-[#C9A25E] shrink-0"
                />
              ) : (
                <div className="w-14 h-14 rounded-full bg-[#EFE8DC] border border-dashed border-[#C9A25E] flex items-center justify-center text-[#8F6B32] shrink-0">
                  <User className="w-6 h-6" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-[#1D1215]">প্রোফাইল ছবি (ঐচ্ছিক)</p>
                <p className="text-[11px] text-[#7D6A5B] mb-1.5">JPG, PNG বা WEBP (সর্বোচ্চ ৫ MB)</p>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2B0712] hover:bg-[#470E20] text-[#F8EBCE] text-xs font-semibold cursor-pointer">
                  <Camera className="w-3.5 h-3.5" />
                  <span>{uploadingPhoto ? 'আপলোড হচ্ছে...' : photoUrl ? 'ছবি পরিবর্তন করুন' : 'ছবি আপলোড করুন'}</span>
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

            <div className="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#1D1215] mb-1">
                  পূর্ণ নাম *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="আপনার নাম"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#DCCFB9] text-sm focus:outline-none focus:border-[#C9A25E] focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1D1215] mb-1">
                  ফোন নম্বর *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#DCCFB9] text-sm focus:outline-none focus:border-[#C9A25E] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1D1215] mb-1">
                ইমেইল (ঐচ্ছিক)
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#DCCFB9] text-sm focus:outline-none focus:border-[#C9A25E] focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1D1215] mb-1">
                সম্পূর্ণ ঠিকানা *
              </label>
              <textarea
                rows={2}
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="বাসা নং, রোড / গ্রাম, থানা, জেলা..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#DCCFB9] text-sm focus:outline-none focus:border-[#C9A25E] focus:bg-white resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1D1215] mb-1">
                পাসওয়ার্ড (সর্বনিম্ন ৬ অক্ষর) *
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                placeholder="একটি নিরাপদ পাসওয়ার্ড দিন"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#DCCFB9] text-sm focus:outline-none focus:border-[#C9A25E] focus:bg-white"
              />
            </div>

            <button
              type="submit"
              disabled={loading || uploadingPhoto}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#2B0712] to-[#4A0E22] hover:from-[#470E20] hover:to-[#63142E] disabled:opacity-60 text-[#F8EBCE] font-semibold text-sm transition-all cursor-pointer"
            >
              {loading ? 'অ্যাকাউন্ট তৈরি হচ্ছে...' : 'অ্যাকাউন্ট তৈরি করে পেমেন্টে যান'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
