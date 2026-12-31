import { BadgeCheck, CheckCircle2, MessageSquarePlus, Quote, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import { toBanglaNumber } from '../data/storeData';
import { useStore } from '../context/StoreContext';
import { SafeImage } from './SafeImage';
import { ReviewForm } from './ReviewForm';

const AVATAR_TONES = [
  'bg-[#2B0712] text-[#F3E2BE]',
  'bg-[#07291F] text-[#E4C993]',
  'bg-[#6E4F1D] text-[#FFF7E8]',
  'bg-[#4A1230] text-[#F8EBCE]',
];

export function TrustAndReviews() {
  const { company, testimonials } = useStore();
  if (!company) return null;

  const avgRating =
    testimonials.length > 0
      ? (
          testimonials.reduce((sum, t) => sum + (t.rating || 5), 0) / testimonials.length
        ).toFixed(1)
      : '4.9';

  return (
    <section className="py-16 md:py-24 bg-[#F3ECE1] border-y border-[#E3D8C5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Story Split */}
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center mb-16">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <span className="inline-flex w-fit items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#C9A25E]/40 text-xs font-semibold text-[#8F6B32] tracking-wide mb-3 shadow-xs">
              আমাদের অঙ্গীকার ও বাস্তব স্টক
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#1D1215] leading-[1.2] mb-4 text-balance">
              সরাসরি দেখে যাচাই করে নিন প্রতিটি পিওর কটন কালেকশন
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-[#4A3830] mb-7 max-w-xl">
              গাইবান্ধা, রংপুর থেকে সারা বাংলাদেশের ১৪ হাজারেরও বেশি মানুষের ভালোবাসা ও আস্থা নিয়ে আমরা কাজ করছি। ছবিতে যা দেখছেন, হাতে পেয়েও পাবেন ঠিক সেই আসল রং, কোমল সুতি কাপড় এবং নিখুঁত সেলাই।
            </p>

            <div className="grid sm:grid-cols-2 gap-3">
              {[
                'রং ও কাপড়ে ১০০% মানের নিশ্চয়তা',
                'সারা দেশে ক্যাশ অন ডেলিভারি সুবিধা',
                'পার্সেল হাতে পেয়ে দেখে নেওয়ার সুযোগ',
                'তাৎক্ষণিক মডারেটর ও ডিরেক্টর সাপোর্ট',
              ].map((point) => (
                <div
                  key={point}
                  className="bg-white/90 rounded-xl px-4 py-3 border border-[#E3D8C5] hover:border-[#C9A25E]/70 transition-colors flex items-center gap-3 text-sm text-[#2B1B1D] font-medium shadow-xs"
                >
                  <span className="w-7 h-7 rounded-full bg-[#E9F5F0] text-[#0A4D38] flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                  </span>
                  <span className="leading-snug">{point}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Real Brand Owner Stock Gallery (Clean framed cards, zero text overlap!) */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-5 items-stretch">
            <motion.figure
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.5 }}
              className="group bg-white rounded-2xl p-2.5 border border-[#E3D8C5] hover:border-[#C9A25E]/80 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col"
            >
              <div className="rounded-xl overflow-hidden bg-[#1E050D] aspect-[4/4]">
                <SafeImage
                  src={company.ownerLawnPhoto}
                  alt="পাকিস্তানি লন নতুন কালেকশন প্রদর্শন"
                  className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <figcaption className="px-2 pt-3 pb-1 text-center">
                <p className="font-display font-bold text-sm text-[#1D1215]">
                  পাকিস্তানি লন লাইভ কালেকশন
                </p>
                <p className="text-[11px] text-[#7D6A5B] mt-0.5">
                  শোরুম থেকে সরাসরি তোলা আসল ছবি
                </p>
              </figcaption>
            </motion.figure>

            <motion.figure
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="group bg-white rounded-2xl p-2.5 border border-[#E3D8C5] hover:border-[#C9A25E]/80 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col"
            >
              <div className="rounded-xl overflow-hidden bg-[#1E050D] aspect-[4/4]">
                <SafeImage
                  src={company.ownerNewStock}
                  alt={`নতুন স্টক এসেছে - ${company.nameBn}`}
                  className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <figcaption className="px-2 pt-3 pb-1 text-center">
                <p className="font-display font-bold text-sm text-[#1D1215]">
                  রেডি স্টক ডেলিভারির জন্য প্রস্তুত
                </p>
                <p className="text-[11px] text-[#7D6A5B] mt-0.5">
                  সারা দেশে দ্রুত কুরিয়ার সার্ভিস
                </p>
              </figcaption>
            </motion.figure>
          </div>
        </div>

        {/* Verified Customer Reviews — Balanced Split Stage */}
        <div className="pt-12 border-t border-[#DFD2BC]">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs sm:text-sm font-medium text-[#8F6B32] mb-1">
                ক্রেতাদের অভিজ্ঞতা ও মতামত
              </p>
              <h3 className="font-display text-2xl sm:text-4xl font-bold text-[#1D1215]">
                যাঁরা আমাদের ওপর বিশ্বাস রেখেছেন
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white border border-[#C9A25E]/40 shadow-xs">
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} className="w-4 h-4 text-[#C9A25E] fill-[#C9A25E]" />
                  ))}
                </div>
                <span className="font-bold text-sm text-[#1D1215] tabular-nums">
                  {toBanglaNumber(avgRating)} / ৫
                </span>
                <span className="text-xs text-[#7D6A5B] tabular-nums">
                  ({toBanglaNumber(testimonials.length)} রিভিউ)
                </span>
              </div>

              <a
                href="#write-review"
                className="lg:hidden inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#2B0712] text-[#F8EBCE] text-xs font-semibold"
              >
                <MessageSquarePlus className="w-3.5 h-3.5" />
                <span>রিভিউ লিখুন</span>
              </a>
            </div>
          </div>

          <div className="grid lg:grid-cols-12 gap-8 items-start">
            {/* Left: Review Cards Grid */}
            <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4 sm:gap-5">
              {testimonials.map((item, idx) => {
                const initial = (item.name || 'ক').trim().charAt(0).toUpperCase();
                const tone = AVATAR_TONES[idx % AVATAR_TONES.length];
                return (
                  <motion.article
                    key={item.id}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.4, delay: Math.min(idx * 0.05, 0.25) }}
                    className={`bg-white rounded-2xl p-5 border border-[#E5DAC8] hover:border-[#C9A25E]/80 hover:shadow-md transition-all duration-300 flex flex-col justify-between ${
                      idx === 0 && testimonials.length % 2 === 1 ? 'sm:col-span-2' : ''
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div className="flex items-center gap-0.5" aria-label={`${item.rating || 5} স্টার`}>
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`w-4 h-4 ${
                                s <= (item.rating || 5)
                                  ? 'text-[#C9A25E] fill-[#C9A25E]'
                                  : 'text-[#E3D8C5]'
                              }`}
                            />
                          ))}
                        </div>
                        <Quote className="w-6 h-6 text-[#C9A25E]/40" strokeWidth={1.5} />
                      </div>

                      <p className="text-sm sm:text-[15px] leading-relaxed text-[#2B1D1E] mb-4">
                        “{item.comment}”
                      </p>

                      {item.product && (
                        <span className="inline-block mb-4 px-2.5 py-1 rounded-full bg-[#FAF7F2] border border-[#E8DFD1] text-[11px] font-medium text-[#7A1530]">
                          {item.product}
                        </span>
                      )}
                    </div>

                    <div className="pt-3.5 border-t border-[#F0E8DA] flex items-center justify-between gap-2.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`w-9 h-9 rounded-full flex items-center justify-center font-display font-bold text-sm shrink-0 shadow-xs ${tone}`}
                        >
                          {initial}
                        </div>
                        <div className="min-w-0">
                          <p className="font-display font-bold text-[#1D1215] text-sm truncate flex items-center gap-1">
                            <span className="truncate">{item.name}</span>
                            <BadgeCheck className="w-3.5 h-3.5 text-[#0A4D38] shrink-0" />
                          </p>
                          <p className="text-[11px] text-[#7D6A5B] truncate">
                            {item.location}
                          </p>
                        </div>
                      </div>
                      <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#E9F5F0] text-[#0A4D38] whitespace-nowrap shrink-0">
                        {item.date}
                      </span>
                    </div>
                  </motion.article>
                );
              })}
            </div>

            {/* Right: Sticky Luxury Write-a-Review Card */}
            <div className="lg:col-span-5 lg:sticky lg:top-24" id="write-review">
              <ReviewForm
                heading="আপনার রিভিউ লিখুন"
                subheading="তাওহীদ ফ্যাশন হাউজ থেকে আপনার কেনাকাটার অভিজ্ঞতা জানান — আপনার মতামত আমাদের কাছে খুবই গুরুত্বপূর্ণ।"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
