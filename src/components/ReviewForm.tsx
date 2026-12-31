import { useState } from 'react';
import { CheckCircle2, Send, Sparkles, Star } from 'lucide-react';
import { useStore } from '../context/StoreContext';

interface ReviewFormProps {
  productName?: string;
  productCode?: string;
  heading?: string;
  subheading?: string;
}

export function ReviewForm({
  productName = '',
  productCode = '',
  heading = 'আপনার রিভিউ লিখুন',
  subheading = 'আমাদের পণ্য ও সেবা সম্পর্কে আপনার অভিজ্ঞতা সবার সাথে শেয়ার করুন।',
}: ReviewFormProps) {
  const { refreshStorefront } = useStore();
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [product, setProduct] = useState(productName);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const ratingLabels = ['', 'অসন্তুষ্ট', 'মোটামুটি', 'ভালো', 'খুব ভালো', 'অসাধারণ'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !comment.trim()) {
      setError('অনুগ্রহ করে আপনার নাম ও রিভিউ লিখুন।');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/testimonials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          location: location.trim() || 'বাংলাদেশ',
          product: productName || product.trim(),
          productCode,
          rating,
          comment: comment.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'রিভিউ জমা দেওয়া যায়নি।');
        return;
      }
      setName('');
      setLocation('');
      if (!productName) setProduct('');
      setRating(5);
      setComment('');
      setSuccess(true);
      await refreshStorefront();
    } catch {
      setError('সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি।');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#C9A25E]/40 overflow-hidden shadow-lg shadow-[#2B0712]/5">
      {/* Luxury Header Band */}
      <div className="bg-gradient-to-br from-[#1C040C] via-[#2B0712] to-[#160309] px-5 sm:px-7 py-5 text-[#F8EBCE] border-b border-[#C9A25E]/30">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#E4C993] mb-1">
          <Sparkles className="w-3.5 h-3.5" />
          <span>ক্রেতার মতামত</span>
        </div>
        <h3 className="font-display text-xl sm:text-2xl font-bold text-[#FFF9EE]">
          {heading}
        </h3>
        <p className="text-xs sm:text-sm text-[#DECDB2] mt-1 leading-relaxed">
          {subheading}
        </p>
      </div>

      <div className="p-5 sm:p-6">
        {success && (
          <div className="mb-4 rounded-xl bg-[#E9F5F0] border border-[#0A4D38]/25 p-3.5 flex items-center gap-2.5 text-sm text-[#0A4D38] font-medium">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>ধন্যবাদ! আপনার মূল্যবান রিভিউ সফলভাবে প্রকাশ করা হয়েছে।</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Interactive Star Rating Pill */}
          <div className="rounded-xl bg-[#FAF7F2] border border-[#EAE0D0] px-4 py-3 flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs sm:text-sm font-semibold text-[#1D1215]">
              আপনার রেটিং দিন
            </label>
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((star) => {
                const active = star <= (hoverRating || rating);
                return (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    aria-label={`${star} স্টার`}
                    className="p-0.5 cursor-pointer transition-transform hover:scale-110"
                  >
                    <Star
                      className={`w-5 h-5 sm:w-6 sm:h-6 ${
                        active ? 'text-[#C9A25E] fill-[#C9A25E]' : 'text-[#D6C8B4]'
                      }`}
                    />
                  </button>
                );
              })}
              <span className="ml-2 text-xs font-semibold text-[#7A1530] whitespace-nowrap">
                {ratingLabels[hoverRating || rating]}
              </span>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#2B1D1E] mb-1">
                আপনার নাম *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (success) setSuccess(false);
                }}
                placeholder="যেমন: তানিয়া আক্তার"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#DCCFB9] text-sm focus:outline-none focus:border-[#C9A25E] focus:bg-white transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#2B1D1E] mb-1">
                জেলা / এলাকা
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="যেমন: ঢাকা / গাইবান্ধা"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#DCCFB9] text-sm focus:outline-none focus:border-[#C9A25E] focus:bg-white transition-colors"
              />
            </div>
          </div>

          {!productName && (
            <div>
              <label className="block text-xs font-semibold text-[#2B1D1E] mb-1">
                কোন পণ্যটি কিনেছেন? (ঐচ্ছিক)
              </label>
              <input
                type="text"
                value={product}
                onChange={(e) => setProduct(e.target.value)}
                placeholder="যেমন: রোজ পিংক কটন থ্রি-পিস"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#DCCFB9] text-sm focus:outline-none focus:border-[#C9A25E] focus:bg-white transition-colors"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#2B1D1E] mb-1">
              আপনার মতামত / রিভিউ *
            </label>
            <textarea
              rows={3}
              required
              value={comment}
              onChange={(e) => {
                setComment(e.target.value);
                if (success) setSuccess(false);
              }}
              placeholder="কাপড়ের মান, রঙ বা ডেলিভারি সম্পর্কে আপনার অভিজ্ঞতা লিখুন..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#DCCFB9] text-sm focus:outline-none focus:border-[#C9A25E] focus:bg-white resize-none transition-colors"
            />
          </div>

          {error && (
            <p className="text-xs font-medium text-[#9A1B2E] bg-[#FDF2F3] border border-[#F3CCD2] rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#2B0712] to-[#4A0E22] hover:from-[#470E20] hover:to-[#63142E] disabled:opacity-60 text-[#F8EBCE] text-sm font-semibold shadow-md transition-all cursor-pointer"
          >
            <Send className="w-4 h-4 text-[#E4C993]" />
            <span>{submitting ? 'জমা হচ্ছে...' : 'রিভিউ জমা দিন'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
