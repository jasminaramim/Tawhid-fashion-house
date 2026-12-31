import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '../context/StoreContext';

interface LogoLoaderProps {
  onFinish: () => void;
  durationMs?: number;
  label?: string;
}

export function LogoLoader({
  onFinish,
  durationMs = 2300,
  label = 'লোড হচ্ছে...',
}: LogoLoaderProps) {
  const { company } = useStore();
  const [visible, setVisible] = useState(true);

  const logoCrest = company?.logoCrest || '/assets/enhanced/logo_crest.jpg';
  const brandNameBn = company?.nameBn || 'লোড হচ্ছে...';
  const brandNameEn = company?.nameEn || '';

  useEffect(() => {
    setVisible(true);
    const hideTimer = window.setTimeout(() => {
      setVisible(false);
    }, durationMs);
    const doneTimer = window.setTimeout(() => {
      onFinish();
    }, durationMs + 420);

    return () => {
      window.clearTimeout(hideTimer);
      window.clearTimeout(doneTimer);
    };
  }, [durationMs, onFinish]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="tawhid-loader"
          initial={{ opacity: 0.96 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#140308] text-[#F5E6C8] px-6 overflow-hidden"
          role="status"
          aria-label="লোড হচ্ছে"
        >
          {/* Ambient radial glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute w-[420px] h-[420px] rounded-full bg-[#4A0D20]/45 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute w-[260px] h-[260px] rounded-full bg-[#C9A25E]/15 blur-2xl"
          />

          <div className="relative flex flex-col items-center text-center">
            {/* Rotating golden ring frame around the crest */}
            <div className="relative w-28 h-28 sm:w-32 sm:h-32 flex items-center justify-center mb-6">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-0 rounded-full border border-[#C9A25E]/30 border-t-[#E4C993] border-r-[#C9A25E]/70"
              />
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-2 rounded-full border border-[#C9A25E]/15 border-b-[#DFC086]/60"
              />
              <motion.div
                initial={{ scale: 0.78, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="w-20 h-20 sm:w-22 sm:h-22 rounded-full overflow-hidden border border-[#C9A25E]/65 shadow-2xl shadow-black/70 bg-[#1B050B]"
              >
                <img
                  src={logoCrest}
                  alt={brandNameBn}
                  className="w-full h-full object-cover"
                />
              </motion.div>
            </div>

            {/* Brand Title Reveal */}
            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-2xl sm:text-3xl font-bold tracking-wide text-[#FFF7E8]"
            >
              {brandNameBn}
            </motion.h1>

            {brandNameEn && (
              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="mt-1.5 text-xs sm:text-sm tracking-[0.28em] text-[#E4C993] font-medium"
              >
                {brandNameEn}
              </motion.p>
            )}

            {/* Elegant Gold Progress Line matching 2.3s duration */}
            <div className="mt-6 w-52 sm:w-60 h-[2px] rounded-full bg-white/10 overflow-hidden">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: durationMs / 1000, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: 'left center' }}
                className="h-full w-full bg-gradient-to-r from-[#8F6B32] via-[#F3E2BE] to-[#C9A25E]"
              />
            </div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.85 }}
              transition={{ duration: 0.45, delay: 0.3 }}
              className="mt-3 text-xs sm:text-sm text-[#DFD0B7]"
            >
              {label}
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
