import React, { useId } from 'react';

const paletteVariants = {
  heroToAbout: {
    topBg: 'bg-gray-50 dark:bg-[#07080d]',
    bottomFill: 'fill-gray-50 dark:fill-[#07080d]',
    ribbonFill: 'fill-amber-500/[0.045] dark:fill-amber-400/[0.04]'
  },
  grayToWhite: {
    topBg: 'bg-gray-50 dark:bg-[#07080d]',
    bottomFill: 'fill-white dark:fill-[#0b0d14]',
    ribbonFill: 'fill-amber-500/[0.04] dark:fill-amber-400/[0.035]'
  },
  whiteToGray: {
    topBg: 'bg-white dark:bg-[#0b0d14]',
    bottomFill: 'fill-gray-50 dark:fill-[#07080d]',
    ribbonFill: 'fill-amber-500/[0.04] dark:fill-amber-400/[0.035]'
  },
  whiteToFooter: {
    topBg: 'bg-white dark:bg-[#0b0d14]',
    bottomFill: 'fill-white dark:fill-[#07080d]',
    ribbonFill: 'fill-amber-500/[0.045] dark:fill-amber-400/[0.04]'
  }
};

/**
 * Renders a sculpted layered silk-curve transition with a tapered golden rim
 * between portfolio sections, eliminating harsh horizontal seam lines.
 */
export default function SectionDivider({ variant = 'grayToWhite', flip = false }) {
  const uid = useId().replace(/:/g, '');
  const gradId = `gold-rim-${uid}`;
  const palette = paletteVariants[variant] || paletteVariants.grayToWhite;

  const ribbonPath = flip
    ? 'M0,12 C380,48 1060,2 1440,34 L1440,56 L0,56 Z'
    : 'M0,34 C380,2 1060,48 1440,12 L1440,56 L0,56 Z';

  const mainFillPath = flip
    ? 'M0,20 C360,52 1080,6 1440,38 L1440,56 L0,56 Z'
    : 'M0,38 C360,6 1080,52 1440,20 L1440,56 L0,56 Z';

  const mainStrokePath = flip
    ? 'M0,20 C360,52 1080,6 1440,38'
    : 'M0,38 C360,6 1080,52 1440,20';

  return (
    <div
      aria-hidden="true"
      className={`relative w-full h-9 sm:h-12 md:h-14 ${palette.topBg} overflow-hidden pointer-events-none select-none -my-px transition-colors duration-300`}
    >
      <svg
        viewBox="0 0 1440 56"
        preserveAspectRatio="none"
        className="block w-full h-full"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#f59e0b" stopOpacity="0" />
            <stop offset="22%" stopColor="#f59e0b" stopOpacity="0.22" />
            <stop offset="50%" stopColor="#eab308" stopOpacity="0.65" />
            <stop offset="78%" stopColor="#f59e0b" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Soft translucent amber depth ribbon */}
        <path d={ribbonPath} className={palette.ribbonFill} />

        {/* Next section seamless curved surface */}
        <path
          d={mainFillPath}
          className={`${palette.bottomFill} transition-colors duration-300`}
        />

        {/* Tapered golden architectural rim line */}
        <path
          d={mainStrokePath}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}
