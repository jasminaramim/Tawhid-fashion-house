import { useState } from 'react';
import {
  CheckCircle2,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquare,
  Phone,
  Send,
  Users,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { buildWhatsAppLink } from '../data/storeData';
import { useStore } from '../context/StoreContext';
import { SafeImage } from './SafeImage';

export function ResellerAndContact() {
  const { company } = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState('');
  const [interest, setInterest] = useState('থ্রি-পিস ও পাকিস্তানি লন');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  if (!company) return null;

  const handleResellerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    setSubmitting(true);
    setSubmitError('');
    try {
      const res = await fetch('/api/resellers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          district: district.trim(),
          interest,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setSubmitError(body.error || 'আবেদন পাঠানো যায়নি, অনুগ্রহ করে আবার চেষ্টা করুন।');
        return;
      }
      setSubmitted(true);
    } catch {
      setSubmitError('সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি।');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Reseller Opportunity Section */}
      <section id="reseller" className="py-16 md:py-24 bg-[#FAF7F2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-stretch bg-[#160309] rounded-2xl overflow-hidden border border-[#C9A25E]/30 shadow-2xl">
            {/* Left Reseller Visual */}
            <div className="lg:col-span-5 relative bg-[#250712] flex items-center justify-center p-6 sm:p-8">
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.6 }}
                className="w-full max-w-sm rounded-xl overflow-hidden border border-[#C9A25E]/40 shadow-xl"
              >
                <SafeImage
                  src={company.resellerPoster}
                  alt={`${company.nameBn} রিসেলার নিয়োগ`}
                  className="w-full h-full object-cover"
                />
              </motion.div>
            </div>

            {/* Right Interactive Inquiry Form */}
            <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 text-[#F8EFE0] flex flex-col justify-center">
              <p className="text-sm text-[#E4C993] mb-2 flex items-center gap-2">
                <Users className="w-4 h-4" />
                <span>ঘরে বসেই আয়ের সুযোগ</span>
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#FFF9EE] mb-4 text-balance">
                আমাদের সাথে রিসেলার হিসেবে যুক্ত হোন
              </h2>
              <p className="text-sm sm:text-base text-[#DFD0B7] leading-relaxed mb-7 max-w-xl">
                কোনো বড় পুঁজি ছাড়াই প্রিমিয়াম থ্রি-পিস, পাঞ্জাবি, শাড়ি ও কসমেটিক্স নিয়ে ব্যবসা শুরু করুন। আমাদের পক্ষ থেকে পাবেন পাইকারি রেট, হাই-কোয়ালিটি ছবি এবং সরাসরি ডেলিভারি সাপোর্ট।
              </p>

              {submitted ? (
                <div className="rounded-xl bg-[#07291F] border border-[#C9A25E]/40 p-6 space-y-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-6 h-6 text-[#E4C993] shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-display text-xl font-semibold text-[#FFF9EE]">
                        আবেদনটি সফলভাবে গ্রহণ করা হয়েছে!
                      </h3>
                      <p className="text-sm text-[#D8E5DF] mt-1">
                        ধন্যবাদ {name}। আমাদের মডারেটর দ্রুত {phone} নম্বরে অথবা WhatsApp-এ যোগাযোগ করবেন।
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <a
                      href={buildWhatsAppLink(
                        company.whatsappModerator,
                        `আসসালামু আলাইকুম, আমি রিসেলার হিসেবে যুক্ত হতে চাই।\nনাম: ${name}\nফোন: ${phone}\nজেলা: ${district || 'উল্লেখ নেই'}\nপছন্দের ক্যাটাগরি: ${interest}`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#C9A25E] text-[#1A040B] text-sm font-semibold hover:bg-[#DFC086] transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>WhatsApp-এ বার্তা পাঠান</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setName('');
                        setPhone('');
                        setDistrict('');
                      }}
                      className="px-4 py-2.5 rounded-lg border border-white/25 text-sm text-[#F3E2BE] hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      নতুন আবেদন
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleResellerSubmit} className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#E4C993] mb-1.5">
                      আপনার নাম *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="পূর্ণ নাম লিখুন"
                      className="w-full px-4 py-2.5 rounded-lg bg-[#280813] border border-[#C9A25E]/30 text-sm text-white placeholder:text-[#A99585] focus:outline-none focus:border-[#E4C993]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#E4C993] mb-1.5">
                      WhatsApp / মোবাইল নম্বর *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="01XXXXXXXXX"
                      className="w-full px-4 py-2.5 rounded-lg bg-[#280813] border border-[#C9A25E]/30 text-sm text-white placeholder:text-[#A99585] tabular-nums focus:outline-none focus:border-[#E4C993]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#E4C993] mb-1.5">
                      জেলা / ঠিকানা
                    </label>
                    <input
                      type="text"
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      placeholder="যেমন: গাইবান্ধা / রংপুর"
                      className="w-full px-4 py-2.5 rounded-lg bg-[#280813] border border-[#C9A25E]/30 text-sm text-white placeholder:text-[#A99585] focus:outline-none focus:border-[#E4C993]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#E4C993] mb-1.5">
                      আগ্রহের পণ্য
                    </label>
                    <select
                      value={interest}
                      onChange={(e) => setInterest(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-lg bg-[#280813] border border-[#C9A25E]/30 text-sm text-white focus:outline-none focus:border-[#E4C993]"
                    >
                      <option>থ্রি-পিস ও পাকিস্তানি লন</option>
                      <option>পাঞ্জাবি, শার্ট ও টি-শার্ট</option>
                      <option>শাড়ি ও কসমেটিক্স</option>
                      <option>সব ক্যাটাগরি</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2 pt-1 flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#C9A25E] hover:bg-[#DFC086] disabled:opacity-60 text-[#1A040B] font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Send className="w-4 h-4" />
                      <span>{submitting ? 'পাঠানো হচ্ছে...' : 'রিসেলার আবেদন পাঠান'}</span>
                    </button>
                    {submitError ? (
                      <span className="text-xs text-[#F59CA8]">{submitError}</span>
                    ) : (
                      <span className="text-xs text-[#CDBB9D]">
                        আবেদনটি সরাসরি অ্যাডমিন প্যানেলে সংরক্ষিত হবে
                      </span>
                    )}
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Contact & Leadership Concierge Section */}
      <section id="contact" className="py-16 md:py-24 bg-[#07291F] text-[#F7EEDB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-sm text-[#E4C993] mb-2">
              সৌজন্যে ও সরাসরি যোগাযোগ
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#FFF9EE] text-balance">
              যে কোনো প্রয়োজনে সরাসরি আমাদের সাথে কথা বলুন
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#D1C4AC]">
              {company.locationBn} · WhatsApp, IMO এবং Messenger-এ প্রতিদিন সক্রিয় সাপোর্ট।
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
            {/* Moderator Card */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.5 }}
              className="rounded-xl p-4 sm:p-6 bg-[#0B3629] border border-[#C9A25E]/30 flex flex-col justify-between gap-4 sm:gap-5"
            >
              <div>
                <p className="text-[11px] sm:text-xs text-[#E4C993] mb-1">মডারেটর · WhatsApp / IMO</p>
                <h3 className="font-display text-base sm:text-2xl font-bold text-[#FFF9EE] tabular-nums break-all">
                  {company.primaryPhone}
                </h3>
                <p className="hidden sm:block text-sm text-[#C7B99D] mt-2">
                  অর্ডার কনফার্মেশন, স্টক আপডেট এবং ডেলিভারি সংক্রান্ত যেকোনো তথ্যের জন্য।
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  href={`tel:${company.primaryPhoneRaw}`}
                  className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg bg-[#C9A25E] hover:bg-[#DFC086] text-[#1A040B] text-[11px] sm:text-xs font-semibold transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>কল</span>
                </a>
                <a
                  href={buildWhatsAppLink(company.whatsappModerator, `আসসালামু আলাইকুম, ${company.nameBn} মডারেটর!`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg border border-[#C9A25E]/45 text-[#F3E2BE] hover:bg-[#C9A25E]/15 text-[11px] sm:text-xs font-semibold transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </motion.div>

            {/* Director Card */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="rounded-xl p-4 sm:p-6 bg-[#0B3629] border border-[#C9A25E]/30 flex flex-col justify-between gap-4 sm:gap-5"
            >
              <div>
                <p className="text-[11px] sm:text-xs text-[#E4C993] mb-1">পরিচালক · WhatsApp / IMO</p>
                <h3 className="font-display text-sm sm:text-2xl font-bold text-[#FFF9EE] tabular-nums break-all">
                  {company.directorPhone}
                </h3>
                <p className="hidden sm:block text-sm text-[#C7B99D] mt-2">
                  পাইকারি অর্ডার, রিসেলার পার্টনারশিপ ও বিশেষ অভিযোগ বা পরামর্শের জন্য।
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  href={`tel:${company.directorPhone}`}
                  className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg bg-[#C9A25E] hover:bg-[#DFC086] text-[#1A040B] text-[11px] sm:text-xs font-semibold transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>কল</span>
                </a>
                <a
                  href={buildWhatsAppLink(company.whatsappDirector, `আসসালামু আলাইকুম, ${company.nameBn} পরিচালক মহোদয়!`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg border border-[#C9A25E]/45 text-[#F3E2BE] hover:bg-[#C9A25E]/15 text-[11px] sm:text-xs font-semibold transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </motion.div>

            {/* Email, Messenger & Address Card */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.5, delay: 0.16 }}
              className="rounded-xl p-5 sm:p-6 bg-[#0B3629] border border-[#C9A25E]/30 flex flex-col justify-between gap-4 col-span-2 lg:col-span-1"
            >
              <div className="space-y-3.5 text-sm">
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#E4C993] mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs text-[#C7B99D]">ইমেইল</p>
                    <a
                      href={`mailto:${company.email}`}
                      className="text-[#FFF9EE] hover:text-[#E4C993] font-medium break-all"
                    >
                      {company.email}
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MessageSquare className="w-4 h-4 text-[#E4C993] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-[#C7B99D]">মেসেঞ্জার পেজ</p>
                    <p className="text-[#FFF9EE] font-medium">
                      {company.messengerName}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#E4C993] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-[#C7B99D]">অবস্থান</p>
                    <p className="text-[#FFF9EE] font-medium">
                      {company.locationBn}
                    </p>
                    <p className="text-xs text-[#C7B99D]">
                      {company.primaryPhoneIntl}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </>
  );
}
