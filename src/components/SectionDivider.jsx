import React from 'react';
import { motion } from 'framer-motion';

const bgVariants = {
  heroToAbout: 'from-gray-50 to-gray-50 dark:from-[#07080d] dark:to-[#07080d]',
  grayToWhite: 'from-gray-50 to-white dark:from-[#07080d] dark:to-[#0b0d14]',
  whiteToGray: 'from-white to-gray-50 dark:from-[#0b0d14] dark:to-[#07080d]',
  whiteToFooter: 'from-white to-white dark:from-[#0b0d14] dark:to-[#07080d]'
};

/**
 * Renders a smooth color-melting transition band with a tapered golden hairline
 * and centered diamond ornament between portfolio sections.
 */
export default function SectionDivider({ variant = 'grayToWhite' }) {
  const gradientClass = bgVariants[variant] || bgVariants.grayToWhite;

  return (
    <div
      aria-hidden="true"
      className={`relative w-full h-12 sm:h-16 bg-gradient-to-b ${gradientClass} flex items-center justify-center overflow-hidden pointer-events-none select-none transition-colors duration-300`}
    >
      {/* Soft warm radial aura behind center ornament */}
      <div className="absolute w-64 sm:w-96 h-8 bg-gradient-to-r from-transparent via-amber-400/20 dark:via-amber-500/15 to-transparent blur-xl" />

      {/* Tapered hairline + glowing amber diamond centerpiece */}
      <motion.div
        initial={{ opacity: 0.35, scaleX: 0.72 }}
        whileInView={{ opacity: 1, scaleX: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-4xl mx-auto px-6 flex items-center justify-center"
      >
        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-amber-300/60 dark:via-amber-500/35 to-amber-400/75 dark:to-amber-400/50" />

        <div className="mx-3 sm:mx-4 flex items-center gap-2 shrink-0">
          <span className="w-1 h-1 rounded-full bg-amber-400/70 dark:bg-amber-400/55" />
          <span className="w-2.5 h-2.5 rotate-45 rounded-[2px] bg-gradient-to-br from-amber-400 via-yellow-400 to-amber-500 shadow-[0_0_12px_rgba(245,158,11,0.55)] ring-4 ring-amber-400/15 dark:ring-amber-400/10" />
          <span className="w-1 h-1 rounded-full bg-amber-400/70 dark:bg-amber-400/55" />
        </div>

        <div className="h-px flex-1 bg-gradient-to-l from-transparent via-amber-300/60 dark:via-amber-500/35 to-amber-400/75 dark:to-amber-400/50" />
      </motion.div>
    </div>
  );
}
