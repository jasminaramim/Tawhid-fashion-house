import { ArrowDownRight, MessageCircle, ShieldCheck, Sparkles, Truck, Users } from 'lucide-react';
import { motion } from 'framer-motion';
import { buildWhatsAppLink, formatBDT } from '../data/storeData';
import { useStore } from '../context/StoreContext';
import { SafeImage } from './SafeImage';

export function HeroSection() {
  const { company, products } = useStore();
  if (!company) return null;

  const waHref = buildWhatsAppLink(
    company.whatsappModerator,
    `আসসালামু আলাইকুম, ${company.nameBn}-এর নতুন কালেকশন সম্পর্কে জানতে চাই।`
  );

  const heroFeatured = products.filter((p) => p.featured).slice(0, 3);
  const glimpseProducts = heroFeatured.length === 3 ? heroFeatured : products.slice(0, 3);

  const HERO_METRICS = [
    { icon: Users, value: `${company.followers}+`, label: 'বিশ্বস্ত ফেসবুক ফলোয়ার' },
    { icon: Sparkles, value: '১০০%', label: 'পিওর কটন ও লন নিশ্চয়তা' },
    { icon: Truck, value: '৬৪ জেলা', label: 'ক্যাশ অন ডেলিভারি সুবিধা' },
    { icon: ShieldCheck, value: '০% ছাড়', label: 'পণ্য ও বিশ্বাসের মানে' },
  ];

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-[#160309] text-[#F8F1E4] pt-24 md:pt-28"
    >
      {/* Subtle luxury silk radial ambient glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -right-32 w-[540px] h-[540px] rounded-full bg-[#4D0F24]/50 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-12 -left-24 w-[420px] h-[420px] rounded-full bg-[#0A3A2B]/35 blur-3xl"
      />

      {/* Animated Floating Yellow / Gold Bubbles (left, right, up, down) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {[
          { left: '6%', top: '16%', size: 18, dx: 48, dy: -42, dur: 9, delay: 0, op: 0.35 },
          { left: '16%', top: '68%', size: 28, dx: -36, dy: -56, dur: 11, delay: 0.8, op: 0.28 },
          { left: '28%', top: '28%', size: 12, dx: 54, dy: 34, dur: 8, delay: 1.5, op: 0.42 },
          { left: '42%', top: '76%', size: 22, dx: -44, dy: -38, dur: 10, delay: 0.4, op: 0.3 },
          { left: '52%', top: '14%', size: 14, dx: -52, dy: 46, dur: 9.5, delay: 1.2, op: 0.38 },
          { left: '64%', top: '58%', size: 32, dx: 40, dy: -48, dur: 12, delay: 0.2, op: 0.22 },
          { left: '78%', top: '20%', size: 16, dx: -48, dy: 36, dur: 8.5, delay: 1.8, op: 0.4 },
          { left: '88%', top: '62%', size: 24, dx: -38, dy: -52, dur: 10.5, delay: 0.6, op: 0.3 },
          { left: '36%', top: '48%', size: 10, dx: 44, dy: -32, dur: 7.5, delay: 2.0, op: 0.45 },
          { left: '72%', top: '82%', size: 20, dx: -32, dy: -44, dur: 9.2, delay: 1.0, op: 0.32 },
          { left: '94%', top: '34%', size: 14, dx: -46, dy: 40, dur: 8.8, delay: 1.4, op: 0.36 },
          { left: '10%', top: '42%', size: 26, dx: 52, dy: 28, dur: 11.5, delay: 0.9, op: 0.24 },
        ].map((b, i) => (
          <motion.span
            key={i}
            style={{
              left: b.left,
              top: b.top,
              width: b.size,
              height: b.size,
              opacity: b.op,
              background:
                'radial-gradient(circle at 30% 30%, #FFF6B3 0%, #FACC15 45%, rgba(201,162,94,0.18) 100%)',
              boxShadow: '0 0 18px rgba(250, 204, 21, 0.35)',
            }}
            animate={{
              x: [0, b.dx, -b.dx * 0.6, b.dx * 0.4, 0],
              y: [0, b.dy, b.dy * 0.3, -b.dy * 0.7, 0],
              scale: [1, 1.18, 0.92, 1.12, 1],
            }}
            transition={{
              duration: b.dur,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: b.delay,
            }}
            className="absolute rounded-full"
          />
        ))}
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 lg:pb-16">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Editorial Column */}
          <div className="lg:col-span-6 flex flex-col justify-center py-4 lg:py-8">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="text-sm text-[#E4C993] tracking-wide mb-4 flex items-center flex-wrap gap-2"
            >
              <span>{company.locationBn}</span>
              <span aria-hidden="true" className="opacity-50">·</span>
              <span className="tabular-nums">{company.followers} ফলোয়ার</span>
              <span aria-hidden="true" className="opacity-50">·</span>
              <span className="tabular-nums">{company.following} ফলোয়িং</span>
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-[clamp(2.15rem,4.2vw,3.75rem)] font-bold leading-[1.2] text-[#FFF9EE] text-balance"
            >
              {company.sloganLine1}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="mt-5 text-base sm:text-lg leading-relaxed text-[#E7D8C0] max-w-xl"
            >
              {company.sloganLine2} পাকিস্তানি লন, এমব্রয়ডারি থ্রি-পিস, পাঞ্জাবি, শাড়ি, শার্ট, টি-শার্ট ও প্রিমিয়াম কসমেটিক্সের এক বিশ্বস্ত ঠিকানা।
            </motion.p>

            {/* Primary CTA + Secondary Contact Action */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <a
                href="#collection"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-lg bg-[#C9A25E] hover:bg-[#DFC086] text-[#1A040B] font-semibold text-base transition-all duration-200 hover:-translate-y-0.5 shadow-lg shadow-[#C9A25E]/20 whitespace-nowrap shrink-0"
              >
                <span>কালেকশন দেখুন</span>
                <ArrowDownRight className="w-4 h-4" />
              </a>

              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg border border-[#C9A25E]/45 text-[#F3E2BE] hover:bg-[#C9A25E]/15 hover:border-[#E4C993] font-medium text-base transition-all duration-200 whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp অর্ডার</span>
              </a>
            </motion.div>

            {/* Quiet direct hotline info */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.36 }}
              className="mt-8 pt-6 border-t border-[#C9A25E]/20 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#D8C7AB]"
            >
              <span>
                মডারেটর:{' '}
                <a
                  href={`tel:${company.primaryPhoneRaw}`}
                  className="text-[#F3E2BE] hover:text-white font-semibold tabular-nums"
                >
                  {company.primaryPhone}
                </a>
              </span>
              <span aria-hidden="true" className="hidden sm:inline opacity-40">·</span>
              <span>
                ইমেইল:{' '}
                <a
                  href={`mailto:${company.email}`}
                  className="text-[#F3E2BE] hover:text-white"
                >
                  {company.email}
                </a>
              </span>
            </motion.div>
          </div>

          {/* Right Editorial Visual Column */}
          <div className="lg:col-span-6 relative flex items-center justify-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full grid grid-cols-12 gap-3 sm:gap-4 items-stretch"
            >
              {/* Main Logo Velvet Showcase Card */}
              <div className="col-span-12 rounded-2xl overflow-hidden border border-[#C9A25E]/35 bg-[#120207] shadow-2xl shadow-black/50 relative aspect-[16/10] sm:aspect-[16/9]">
                <SafeImage
                  src={company.logoFull}
                  alt={company.nameBn}
                  loading="eager"
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-x-0 bottom-0 h-px gold-shimmer-line" />
              </div>

              {/* Three Dynamic Featured Product Glimpses from MongoDB */}
              {glimpseProducts.map((item, idx) => (
                <motion.a
                  key={item.id}
                  href={`#/product/${item.id}`}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.65, delay: 0.15 + idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
                  whileHover={{ y: -4 }}
                  className="col-span-4 group relative rounded-xl overflow-hidden border border-[#C9A25E]/30 bg-[#260812] aspect-[3/4] block shadow-lg"
                >
                  <SafeImage
                    src={item.image}
                    alt={item.nameBn}
                    className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent flex flex-col justify-end p-2.5 sm:p-3">
                    <span className="text-[11px] sm:text-xs font-medium text-[#FFF7E8] leading-snug truncate">
                      {item.nameBn}
                    </span>
                    <span className="text-[11px] sm:text-xs text-[#E4C993] font-semibold tabular-nums">
                      {formatBDT(item.price)}
                    </span>
                  </div>
                </motion.a>
              ))}
            </motion.div>
          </div>
        </div>
      </div>

      {/* Full-Width 4-Column Trust Metric Strip Below Hero Split */}
      <div className="border-t border-[#C9A25E]/20 bg-[#0F0206]/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {HERO_METRICS.map((metric, idx) => {
            const Icon = metric.icon;
            return (
              <motion.div
                key={metric.label}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
                className="flex items-center gap-3.5"
              >
                <div className="w-10 h-10 rounded-lg bg-[#C9A25E]/15 border border-[#C9A25E]/30 flex items-center justify-center text-[#E4C993] shrink-0">
                  <Icon className="w-5 h-5" strokeWidth={1.6} />
                </div>
                <div>
                  <div className="font-display text-lg sm:text-xl font-bold text-[#FFF7E8] tabular-nums">
                    {metric.value}
                  </div>
                  <div className="text-xs sm:text-sm text-[#CDBB9D]">
                    {metric.label}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
