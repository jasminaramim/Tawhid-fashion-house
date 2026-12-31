import { useEffect, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  MessageCircle,
  Pause,
  Play,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  buildWhatsAppLink,
  type Product,
  toBanglaNumber,
} from '../data/storeData';
import { useStore } from '../context/StoreContext';
import { SafeImage } from './SafeImage';

const CHAPTER_DURATION_MS = 5200;

interface VideoShowcaseSectionProps {
  onSelectProduct: (product: Product) => void;
}

export function VideoShowcaseSection({ onSelectProduct }: VideoShowcaseSectionProps) {
  const { company, videoReels, products } = useStore();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [expanded, setExpanded] = useState(false);

  const safeIndex = videoReels.length > 0 ? activeIndex % videoReels.length : 0;
  const current = videoReels[safeIndex];
  const linkedProduct = current?.linkedProductCode
    ? products.find((p) => p.code === current.linkedProductCode)
    : undefined;

  useEffect(() => {
    if (!isPlaying || videoReels.length === 0) return;
    const stepMs = 80;
    const increment = (stepMs / CHAPTER_DURATION_MS) * 100;

    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev + increment >= 100) {
          setActiveIndex((idx) => (idx + 1) % videoReels.length);
          return 0;
        }
        return prev + increment;
      });
    }, stepMs);

    return () => window.clearInterval(timer);
  }, [isPlaying, videoReels.length]);

  if (!current) return null;

  const goTo = (idx: number) => {
    if (videoReels.length === 0) return;
    setActiveIndex((idx + videoReels.length) % videoReels.length);
    setProgress(0);
  };

  return (
    <section
      id="video-showcase"
      className="relative py-16 md:py-24 bg-[#140308] text-[#F8EFE0] overflow-hidden border-y border-[#C9A25E]/25"
    >
      {/* Subtle Ambient Gold/Emerald Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/4 w-[500px] h-[500px] rounded-full bg-[#4A0E22]/45 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 right-1/4 w-[440px] h-[440px] rounded-full bg-[#0A3B2C]/35 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading Row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs sm:text-sm text-[#E4C993] tracking-wide mb-2">
              শোরুম রিল ও লাইভ ভিডিও প্রিভিউ
            </p>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-[#FFF9EE] text-balance">
              বড় পর্দায় দেখুন আমাদের শোরুম কালেকশন
            </h2>
          </div>
          <p className="text-sm text-[#D6C6AD] max-w-md">
            আমাদের আসল শোরুমের পরিষ্কার ছবি ও রিল প্রিভিউতে প্রতিটি থ্রি-পিস ও নতুন স্টকের মান সরাসরি যাচাই করুন।
          </p>
        </div>

        {/* Luxury Split Stage: Large Portrait Reel Player Left + Details & 4 Reel Cards Right */}
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left: Prominent Portrait Reel Player */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="relative flex-1 rounded-2xl overflow-hidden border border-[#C9A25E]/45 bg-[#090104] shadow-2xl shadow-black/60 aspect-[3/4] max-h-[640px] w-full mx-auto">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0.25, scale: 1.0 }}
                  animate={{
                    opacity: 1,
                    scale: isPlaying ? 1.07 : 1.0,
                  }}
                  exit={{ opacity: 0.25 }}
                  transition={{
                    opacity: { duration: 0.5 },
                    scale: { duration: CHAPTER_DURATION_MS / 1000, ease: 'linear' },
                  }}
                  className="absolute inset-0"
                >
                  {current.videoUrl ? (
                    <video
                      key={current.videoUrl}
                      src={current.videoUrl}
                      poster={current.image}
                      controls
                      playsInline
                      className="w-full h-full object-cover bg-black"
                    />
                  ) : (
                    <SafeImage
                      src={current.image}
                      alt={current.title}
                      loading="eager"
                      className={`w-full h-full object-cover ${current.positionClass || 'object-top'}`}
                    />
                  )}
                </motion.div>
              </AnimatePresence>

              {/* Soft Top/Bottom Scrims (Keeps center image crystal clear!) */}
              <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/65 to-transparent pointer-events-none" />
              <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/85 via-black/35 to-transparent pointer-events-none" />

              {/* Top Controls */}
              <div className="absolute top-4 inset-x-4 flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-black/55 backdrop-blur-md border border-[#C9A25E]/40 text-xs text-[#F3E2BE]">
                  <span>{current.tag}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{current.duration}</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsPlaying((p) => !p)}
                    aria-label={isPlaying ? 'পজ করুন' : 'চালান'}
                    className="w-9 h-9 rounded-full bg-black/55 hover:bg-[#C9A25E] hover:text-[#1A040B] text-[#F3E2BE] border border-[#C9A25E]/40 backdrop-blur-md flex items-center justify-center transition-colors cursor-pointer"
                  >
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setExpanded(true)}
                    aria-label="বড় পর্দায় দেখুন"
                    className="w-9 h-9 rounded-full bg-black/55 hover:bg-[#C9A25E] hover:text-[#1A040B] text-[#F3E2BE] border border-[#C9A25E]/40 backdrop-blur-md flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Center Play button only when paused */}
              {!isPlaying && (
                <button
                  type="button"
                  onClick={() => setIsPlaying(true)}
                  aria-label="চালু করুন"
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full bg-[#C9A25E]/95 text-[#1A040B] flex items-center justify-center shadow-2xl hover:scale-105 transition-transform cursor-pointer"
                >
                  <Play className="w-7 h-7 ml-1" fill="currentColor" />
                </button>
              )}

              {/* Bottom Timeline Bar & Reel Counter */}
              <div className="absolute bottom-4 inset-x-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs text-[#F3E2BE]">
                  <span className="tabular-nums font-medium">
                    রিল {toBanglaNumber(safeIndex + 1)} / {toBanglaNumber(videoReels.length)}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => goTo(safeIndex - 1)}
                      aria-label="আগের রিল"
                      className="w-8 h-8 rounded-full bg-black/55 hover:bg-[#C9A25E] hover:text-[#1A040B] border border-white/25 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => goTo(safeIndex + 1)}
                      aria-label="পরের রিল"
                      className="w-8 h-8 rounded-full bg-black/55 hover:bg-[#C9A25E] hover:text-[#1A040B] border border-white/25 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${videoReels.length}, minmax(0, 1fr))` }}>
                  {videoReels.map((chap, idx) => (
                    <button
                      key={chap.id}
                      type="button"
                      onClick={() => goTo(idx)}
                      aria-label={`${chap.title} চালান`}
                      className="h-1.5 rounded-full bg-white/25 overflow-hidden cursor-pointer"
                    >
                      <div
                        className="h-full bg-[#E4C993] transition-[width] duration-75"
                        style={{
                          width:
                            idx < safeIndex
                              ? '100%'
                              : idx === safeIndex
                                ? `${progress}%`
                                : '0%',
                        }}
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Editorial Details + 2x2 Clear Reel Selector Cards */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-6">
            <div className="rounded-2xl bg-[#1F060E] border border-[#C9A25E]/30 p-6 sm:p-8">
              <p className="text-xs text-[#E4C993] tracking-wide mb-2">
                {current.tag} · {current.duration}
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#FFF9EE] leading-snug mb-3">
                {current.title}
              </h3>
              <p className="text-sm sm:text-base text-[#E2D4BC] leading-relaxed mb-6">
                {current.caption}
              </p>

              <div className="flex flex-wrap items-center gap-3">
                {linkedProduct && (
                  <button
                    type="button"
                    onClick={() => onSelectProduct(linkedProduct)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#C9A25E] hover:bg-[#DFC086] text-[#1A040B] text-sm font-bold transition-colors cursor-pointer"
                  >
                    <span>পণ্যটি বিস্তারিত দেখুন</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}

                {company && (
                  <a
                    href={buildWhatsAppLink(
                      company.whatsappModerator,
                      `আসসালামু আলাইকুম, আমি শোরুম রিল দেখে "${current.title}" অর্ডার করতে চাই।`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#C9A25E]/45 text-[#F3E2BE] hover:bg-[#C9A25E]/15 text-sm font-medium transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp লাইভ অর্ডার</span>
                  </a>
                )}
              </div>
            </div>

            {/* Reel Thumbnail Cards (2x2 on both Mobile and Desktop right pane) */}
            <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
              {videoReels.map((chap, idx) => {
                const active = idx === safeIndex;
                return (
                  <button
                    key={chap.id}
                    type="button"
                    onClick={() => {
                      goTo(idx);
                      setIsPlaying(true);
                    }}
                    className={`group text-left rounded-xl overflow-hidden border transition-all duration-300 cursor-pointer bg-[#1F060E] flex flex-col sm:flex-row ${
                      active
                        ? 'border-[#E4C993] ring-1 ring-[#E4C993]/60 -translate-y-0.5'
                        : 'border-[#C9A25E]/25 hover:border-[#C9A25E]/70'
                    }`}
                  >
                    <div className="relative w-full sm:w-28 aspect-[4/4] sm:aspect-auto sm:min-h-[116px] overflow-hidden bg-black shrink-0">
                      <SafeImage
                        src={chap.image}
                        alt={chap.title}
                        className={`w-full h-full object-cover ${chap.positionClass || 'object-top'} transition-transform duration-500 group-hover:scale-105`}
                      />
                      <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                            active
                              ? 'bg-[#C9A25E] text-[#1A040B]'
                              : 'bg-black/60 text-white border border-white/40 group-hover:bg-[#C9A25E] group-hover:text-[#1A040B]'
                          }`}
                        >
                          <Play className="w-3.5 h-3.5 ml-0.5" fill="currentColor" />
                        </div>
                      </div>
                    </div>

                    <div className="p-3 sm:p-3.5 flex flex-col justify-center min-w-0">
                      <p className="text-[10px] sm:text-xs text-[#E4C993] truncate mb-0.5">
                        {chap.tag} · {chap.duration}
                      </p>
                      <p className="font-display text-xs sm:text-sm font-semibold text-[#FFF7E8] line-clamp-2 leading-snug">
                        {chap.title}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Expanded Fullscreen Reel Lightbox */}
      <AnimatePresence>
        {expanded && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/92 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setExpanded(false)}
              aria-label="বন্ধ করুন"
              className="absolute top-5 right-5 w-11 h-11 rounded-full bg-white/15 hover:bg-[#C9A25E] hover:text-[#1A040B] text-white flex items-center justify-center transition-colors cursor-pointer z-10"
            >
              <X className="w-6 h-6" />
            </button>
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className="w-full max-w-lg max-h-[90vh] rounded-2xl overflow-hidden border border-[#C9A25E]/40 bg-[#120207] shadow-2xl flex flex-col"
            >
              <div className="relative flex-1 overflow-hidden bg-black max-h-[75vh]">
                {current.videoUrl ? (
                  <video
                    src={current.videoUrl}
                    poster={current.image}
                    controls
                    autoPlay
                    playsInline
                    className="w-full h-full max-h-[75vh] object-contain bg-black"
                  />
                ) : (
                  <SafeImage
                    src={current.image}
                    alt={current.title}
                    className={`w-full h-full object-contain ${current.positionClass || 'object-center'}`}
                  />
                )}
              </div>
              <div className="p-4 sm:p-5 border-t border-[#C9A25E]/25">
                <p className="text-xs text-[#E4C993] mb-0.5">{current.tag}</p>
                <h3 className="font-display text-lg font-bold text-white">
                  {current.title}
                </h3>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
