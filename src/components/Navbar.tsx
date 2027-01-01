import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Menu,
  MessageCircle,
  Play,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  buildWhatsAppLink,
  type CategoryKey,
  formatBDT,
  type Product,
  toBanglaNumber,
} from '../data/storeData';
import { useStore } from '../context/StoreContext';
import { useCustomerAuth } from '../context/CustomerAuthContext';
import { SafeImage } from './SafeImage';

type MegaKey = 'categories' | 'women' | 'men' | null;

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
  onOpenAccount?: () => void;
  onNavigateSection: (sectionId: string) => void;
  onOpenCategoryPage: (key: Exclude<CategoryKey, 'all'>) => void;
  onOpenProduct: (product: Product) => void;
}

export function Navbar({
  cartCount,
  onOpenCart,
  onOpenAccount,
  onNavigateSection,
  onOpenCategoryPage,
  onOpenProduct,
}: NavbarProps) {
  const { company, categories, products } = useStore();
  const { customer } = useCustomerAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeMega, setActiveMega] = useState<MegaKey>(null);
  const [mobileCatsOpen, setMobileCatsOpen] = useState(true);
  const headerRef = useRef<HTMLElement>(null);
  const closeTimeout = useRef<number | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setActiveMega(null);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveMega(null);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const openMega = (key: Exclude<MegaKey, null>) => {
    if (closeTimeout.current) window.clearTimeout(closeTimeout.current);
    setActiveMega(key);
  };

  const scheduleCloseMega = () => {
    if (closeTimeout.current) window.clearTimeout(closeTimeout.current);
    closeTimeout.current = window.setTimeout(() => setActiveMega(null), 180);
  };

  const handleLinkClick = (id: string) => {
    setMobileOpen(false);
    setActiveMega(null);
    onNavigateSection(id);
  };

  const handleCatClick = (key: Exclude<CategoryKey, 'all'>) => {
    setMobileOpen(false);
    setActiveMega(null);
    onOpenCategoryPage(key);
  };

  const handleProdClick = (product: Product) => {
    setMobileOpen(false);
    setActiveMega(null);
    onOpenProduct(product);
  };

  const womenFeatured = products.filter(
    (p) => p.category === 'three-piece' || p.category === 'saree' || p.category === 'cosmetics'
  ).slice(0, 4);

  const menFeatured = products.filter(
    (p) => p.category === 'panjabi' || p.category === 'shirt' || p.category === 'tshirt'
  ).slice(0, 4);

  return (
    <header
      ref={headerRef}
      onMouseLeave={scheduleCloseMega}
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
        scrolled || activeMega
          ? 'bg-[#160309]/98 backdrop-blur-md border-b border-[#C9A25E]/30 shadow-xl shadow-black/30'
          : 'bg-[#160309]/88 backdrop-blur-sm border-b border-white/5'
      }`}
    >
      {/* Dynamic Top Marquee Bar (Store Name, Location & Contact Info) */}
      {company && (
        <div className="top-marquee-wrap h-8 overflow-hidden bg-gradient-to-r from-[#07291F] via-[#1B050B] to-[#07291F] border-b border-[#C9A25E]/25 flex items-center">
          <div className="top-marquee-track items-center text-[11px] sm:text-xs font-medium text-[#F3E2BE] whitespace-nowrap">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center gap-6 px-4" aria-hidden={dup === 1}>
                <span className="font-semibold text-[#FFF7E8]">✨ {company.nameBn}</span>
                <span className="text-[#C9A25E]">•</span>
                <span>📍 {company.locationEn || company.locationBn}</span>
                <span className="text-[#C9A25E]">•</span>
                <span className="tabular-nums">
                  📞 মডারেটর: {company.primaryPhone} (WhatsApp / IMO)
                </span>
                <span className="text-[#C9A25E]">•</span>
                <span className="tabular-nums">
                  📞 পরিচালক: {company.directorPhone} (WhatsApp / IMO)
                </span>
                <span className="text-[#C9A25E]">•</span>
                <span>✉️ {company.email}</span>
                <span className="text-[#C9A25E]">•</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-20 flex items-center justify-between gap-4">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick('home')}
          className="font-display text-lg sm:text-xl md:text-2xl font-semibold tracking-wide text-[#F3E2BE] hover:text-white transition-colors whitespace-nowrap shrink-0 flex items-center gap-2.5 cursor-pointer"
        >
          {company?.logoCrest && (
            <img
              src={company.logoCrest}
              alt={company.nameBn}
              className="w-8 h-8 md:w-9 md:h-9 rounded-full object-cover border border-[#C9A25E]/55"
            />
          )}
          <span>{company?.shortNameBn || ''}</span>
        </button>

        {/* Zone 2: Multi Mega Menu Navigation */}
        <nav className="hidden md:flex items-center gap-5 lg:gap-7 text-[15px] font-medium text-[#EBDDC0]/90">
          <button
            type="button"
            onClick={() => handleLinkClick('home')}
            className="py-2 hover:text-[#E4C993] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            হোম
          </button>

          <button
            type="button"
            onMouseEnter={() => openMega('categories')}
            onClick={() => setActiveMega((p) => (p === 'categories' ? null : 'categories'))}
            aria-expanded={activeMega === 'categories'}
            className={`inline-flex items-center gap-1 py-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeMega === 'categories' ? 'text-[#E4C993]' : 'hover:text-[#E4C993]'
            }`}
          >
            <span>ক্যাটাগরি</span>
            <ChevronDown
              className={`w-4 h-4 transition-transform duration-200 ${activeMega === 'categories' ? 'rotate-180' : ''}`}
            />
          </button>

          <button
            type="button"
            onMouseEnter={() => openMega('women')}
            onClick={() => setActiveMega((p) => (p === 'women' ? null : 'women'))}
            aria-expanded={activeMega === 'women'}
            className={`inline-flex items-center gap-1 py-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeMega === 'women' ? 'text-[#E4C993]' : 'hover:text-[#E4C993]'
            }`}
          >
            <span>নারীদের</span>
            <ChevronDown
              className={`w-4 h-4 transition-transform duration-200 ${activeMega === 'women' ? 'rotate-180' : ''}`}
            />
          </button>

          <button
            type="button"
            onMouseEnter={() => openMega('men')}
            onClick={() => setActiveMega((p) => (p === 'men' ? null : 'men'))}
            aria-expanded={activeMega === 'men'}
            className={`inline-flex items-center gap-1 py-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeMega === 'men' ? 'text-[#E4C993]' : 'hover:text-[#E4C993]'
            }`}
          >
            <span>পুরুষদের</span>
            <ChevronDown
              className={`w-4 h-4 transition-transform duration-200 ${activeMega === 'men' ? 'rotate-180' : ''}`}
            />
          </button>

          <button
            type="button"
            onClick={() => handleLinkClick('video-showcase')}
            className="inline-flex items-center gap-1.5 py-2 hover:text-[#E4C993] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 text-[#E4C993]" fill="currentColor" />
            <span>ভিডিও</span>
          </button>

          <button
            type="button"
            onClick={() => handleLinkClick('reseller')}
            className="hidden lg:inline-block py-2 hover:text-[#E4C993] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            রিসেলার
          </button>

          <button
            type="button"
            onClick={() => handleLinkClick('contact')}
            className="py-2 hover:text-[#E4C993] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            যোগাযোগ
          </button>
        </nav>

        {/* Zone 3: Bag Button + Mobile Toggle */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {onOpenAccount && (
            <button
              type="button"
              onClick={() => {
                setActiveMega(null);
                onOpenAccount();
              }}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg border border-[#C9A25E]/40 hover:bg-white/10 text-[#F3E2BE] text-xs sm:text-sm font-medium transition-colors cursor-pointer shrink-0"
              aria-label="আমার অ্যাকাউন্ট"
            >
              {customer?.photoUrl ? (
                <img
                  src={customer.photoUrl}
                  alt={customer.fullName}
                  className="w-5 h-5 rounded-full object-cover border border-[#C9A25E]"
                />
              ) : (
                <User className="w-4 h-4 text-[#E4C993]" />
              )}
              <span className="hidden sm:inline max-w-[90px] truncate">
                {customer ? customer.fullName.split(' ')[0] : 'লগইন'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setActiveMega(null);
              onOpenCart();
            }}
            className="relative inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-lg bg-[#C9A25E] hover:bg-[#DFC086] text-[#1A040B] text-sm font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E4C993]"
            aria-label="শপিং ব্যাগ পেজ খুলুন"
          >
            <ShoppingBag className="w-4 h-4" strokeWidth={2} />
            <span className="hidden sm:inline">ব্যাগ</span>
            <motion.span
              key={cartCount}
              initial={{ scale: 0.75, opacity: 0.7 }}
              animate={{ scale: 1, opacity: 1 }}
              className="tabular-nums font-bold"
            >
              ({toBanglaNumber(cartCount)})
            </motion.span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#C9A25E]/35 text-[#F3E2BE] hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="মেনু"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Desktop Full-Width Mega Menus */}
      <AnimatePresence>
        {activeMega && (
          <motion.div
            key={activeMega}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onMouseEnter={() => openMega(activeMega)}
            onMouseLeave={scheduleCloseMega}
            className="hidden md:block absolute inset-x-0 top-full bg-[#1B050B] border-b border-[#C9A25E]/35 shadow-2xl shadow-black/55"
          >
            {activeMega === 'categories' && (
              <div className="max-w-7xl mx-auto px-6 lg:px-8 py-7 grid grid-cols-12 gap-8 items-start">
                <div className="col-span-9">
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-xs tracking-wide text-[#E4C993] font-medium">
                      সব {toBanglaNumber(categories.length)}টি ক্যাটাগরি পেজ · সরাসরি ভিজিট করুন
                    </p>
                    <button
                      type="button"
                      onClick={() => handleLinkClick('collection')}
                      className="inline-flex items-center gap-1 text-xs text-[#F3E2BE] hover:text-white underline underline-offset-4 cursor-pointer"
                    >
                      <span>সম্পূর্ণ কালেকশন দেখুন</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-6 gap-3.5">
                    {categories.slice(0, 6).map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => handleCatClick(cat.key as Exclude<CategoryKey, 'all'>)}
                        className="group text-left rounded-xl overflow-hidden bg-[#07291F] border border-[#C9A25E]/25 hover:border-[#E4C993] transition-all duration-200 hover:-translate-y-1 cursor-pointer"
                      >
                        <div className="aspect-[3/4] overflow-hidden bg-[#051B14]">
                          <SafeImage
                            src={cat.image}
                            alt={cat.titleBn}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>
                        <div className="p-2.5 border-t border-[#C9A25E]/20">
                          <p className="font-display text-sm font-bold text-[#FFF9EE] group-hover:text-[#E4C993] truncate">
                            {cat.titleBn}
                          </p>
                          <p className="text-[11px] text-[#C7B99D] truncate">{cat.countBn}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {company && (
                  <div className="col-span-3 rounded-xl p-5 bg-gradient-to-br from-[#07291F] to-[#0B392B] border border-[#C9A25E]/35 flex flex-col justify-between space-y-4">
                    <div>
                      {company.logoFull && (
                        <img
                          src={company.logoFull}
                          alt={company.nameBn}
                          className="w-full aspect-[16/10] object-cover rounded-lg border border-[#C9A25E]/30 mb-3"
                        />
                      )}
                      <h4 className="font-display text-base font-bold text-[#FFF7E8]">
                        {company.nameBn}
                      </h4>
                      <p className="text-xs text-[#D3C6AD] mt-1 leading-relaxed">
                        {company.sloganLine2}
                      </p>
                    </div>

                    <a
                      href={buildWhatsAppLink(
                        company.whatsappModerator,
                        'আসসালামু আলাইকুম, আমি নতুন কালেকশন দেখতে চাই।'
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-[#C9A25E] hover:bg-[#DFC086] text-[#1A040B] text-xs font-bold transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp: {company.primaryPhone}</span>
                    </a>
                  </div>
                )}
              </div>
            )}

            {activeMega === 'women' && (
              <div className="max-w-7xl mx-auto px-6 lg:px-8 py-7 grid grid-cols-12 gap-8 items-start">
                <div className="col-span-3 space-y-4">
                  <p className="text-xs text-[#E4C993] font-semibold tracking-wide">
                    নারীদের ফ্যাশন বিভাগসমূহ
                  </p>
                  <ul className="space-y-2.5 text-sm">
                    {[
                      { label: 'পিওর কটন থ্রি-পিস', key: 'three-piece' as const },
                      { label: 'পাকিস্তানি লন কালেকশন', key: 'three-piece' as const },
                      { label: 'বেনারসি ও সিল্ক শাড়ি', key: 'saree' as const },
                      { label: 'কসমেটিক্স ও গিফট সেট', key: 'cosmetics' as const },
                    ].map((item) => (
                      <li key={item.label}>
                        <button
                          type="button"
                          onClick={() => handleCatClick(item.key)}
                          className="flex items-center justify-between w-full text-left text-[#F3E2BE]/90 hover:text-[#E4C993] py-1 border-b border-white/10 cursor-pointer"
                        >
                          <span>{item.label}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={() => handleLinkClick('video-showcase')}
                    className="inline-flex items-center gap-2 text-xs text-[#E4C993] hover:text-white pt-2 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" fill="currentColor" />
                    <span>থ্রি-পিস ও শাড়ির ভিডিও দেখুন</span>
                  </button>
                </div>

                <div className="col-span-9 grid grid-cols-4 gap-4">
                  {womenFeatured.map((prod) => (
                    <button
                      key={prod.id}
                      type="button"
                      onClick={() => handleProdClick(prod)}
                      className="group text-left rounded-xl overflow-hidden bg-[#260812] border border-[#C9A25E]/25 hover:border-[#E4C993] transition-all cursor-pointer"
                    >
                      <div className="aspect-[4/4] overflow-hidden bg-[#120207]">
                        <SafeImage
                          src={prod.image}
                          alt={prod.nameBn}
                          className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                      <div className="p-3">
                        <p className="text-[11px] text-[#E4C993]/80 truncate">{prod.categoryLabelBn}</p>
                        <p className="font-display text-sm font-semibold text-[#FFF7E8] truncate mt-0.5">
                          {prod.nameBn}
                        </p>
                        <p className="text-xs font-bold text-[#E4C993] tabular-nums mt-1">
                          {formatBDT(prod.price)}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeMega === 'men' && (
              <div className="max-w-7xl mx-auto px-6 lg:px-8 py-7 grid grid-cols-12 gap-8 items-start">
                <div className="col-span-3 space-y-4">
                  <p className="text-xs text-[#E4C993] font-semibold tracking-wide">
                    পুরুষদের ফ্যাশন বিভাগসমূহ
                  </p>
                  <ul className="space-y-2.5 text-sm">
                    {[
                      { label: 'এমব্রয়ডারি পাঞ্জাবি', key: 'panjabi' as const },
                      { label: 'ফর্মাল ও অক্সফোর্ড শার্ট', key: 'shirt' as const },
                      { label: 'হেভি জিএসএম টি-শার্ট', key: 'tshirt' as const },
                    ].map((item) => (
                      <li key={item.label}>
                        <button
                          type="button"
                          onClick={() => handleCatClick(item.key)}
                          className="flex items-center justify-between w-full text-left text-[#F3E2BE]/90 hover:text-[#E4C993] py-1 border-b border-white/10 cursor-pointer"
                        >
                          <span>{item.label}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                  <div className="p-3.5 rounded-lg bg-[#07291F] border border-[#C9A25E]/30 text-xs text-[#DFD0B7]">
                    রং ও সেলাইয়ে ১০০% নিশ্চয়তা · সারা দেশে ক্যাশ অন ডেলিভারি।
                  </div>
                </div>

                <div className="col-span-9 grid grid-cols-4 gap-4">
                  {menFeatured.map((prod) => (
                    <button
                      key={prod.id}
                      type="button"
                      onClick={() => handleProdClick(prod)}
                      className="group text-left rounded-xl overflow-hidden bg-[#07291F] border border-[#C9A25E]/25 hover:border-[#E4C993] transition-all cursor-pointer"
                    >
                      <div className="aspect-[4/4] overflow-hidden bg-[#051B14]">
                        <SafeImage
                          src={prod.image}
                          alt={prod.nameBn}
                          className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                      <div className="p-3">
                        <p className="text-[11px] text-[#E4C993]/80 truncate">{prod.categoryLabelBn}</p>
                        <p className="font-display text-sm font-semibold text-[#FFF7E8] truncate mt-0.5">
                          {prod.nameBn}
                        </p>
                        <p className="text-xs font-bold text-[#E4C993] tabular-nums mt-1">
                          {formatBDT(prod.price)}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Drawer with Category Quick Grid */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden bg-[#1A040B] border-t border-[#C9A25E]/25 px-4 py-4 space-y-2 shadow-2xl max-h-[82vh] overflow-y-auto"
          >
            <button
              type="button"
              onClick={() => handleLinkClick('home')}
              className="block w-full text-left px-3 py-2.5 rounded-lg text-base font-medium text-[#F3E2BE] hover:bg-[#C9A25E]/15 cursor-pointer"
            >
              হোম
            </button>

            <div>
              <button
                type="button"
                onClick={() => setMobileCatsOpen((prev) => !prev)}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-base font-medium text-[#E4C993] hover:bg-[#C9A25E]/10 cursor-pointer"
              >
                <span>ক্যাটাগরি পেজসমূহ</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${mobileCatsOpen ? 'rotate-180' : ''}`}
                />
              </button>
              {mobileCatsOpen && (
                <div className="grid grid-cols-2 gap-2 pt-2 px-1">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleCatClick(cat.key as Exclude<CategoryKey, 'all'>)}
                      className="flex items-center gap-2.5 p-2 rounded-lg bg-[#07291F] border border-[#C9A25E]/25 text-left cursor-pointer"
                    >
                      <SafeImage
                        src={cat.image}
                        alt={cat.titleBn}
                        className="w-10 h-10 rounded object-cover shrink-0"
                      />
                      <span className="text-xs font-semibold text-[#FFF7E8] truncate">
                        {cat.titleBn}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => handleLinkClick('video-showcase')}
              className="flex items-center gap-2 w-full text-left px-3 py-2.5 rounded-lg text-base font-medium text-[#E4C993] hover:bg-[#C9A25E]/15 cursor-pointer"
            >
              <Play className="w-4 h-4" fill="currentColor" />
              <span>কালেকশন ভিডিও</span>
            </button>

            <button
              type="button"
              onClick={() => handleLinkClick('collection')}
              className="block w-full text-left px-3 py-2.5 rounded-lg text-base font-medium text-[#F3E2BE] hover:bg-[#C9A25E]/15 cursor-pointer"
            >
              সব কালেকশন
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('reseller')}
              className="block w-full text-left px-3 py-2.5 rounded-lg text-base font-medium text-[#F3E2BE] hover:bg-[#C9A25E]/15 cursor-pointer"
            >
              রিসেলার নিয়োগ
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('contact')}
              className="block w-full text-left px-3 py-2.5 rounded-lg text-base font-medium text-[#F3E2BE] hover:bg-[#C9A25E]/15 cursor-pointer"
            >
              যোগাযোগ
            </button>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
