import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { projects as fallbackProjects } from '../data/portfolioData';
import { usePortfolio } from '../context/PortfolioContext';
import { getProjectColorClass } from '../utils/colorUtils';
import useIsMobile from '../hooks/useIsMobile';
import TiltCard from './TiltCard';
import {
  Globe,
  Smartphone,
  Layers,
  Brain,
  ExternalLink,
  Eye,
  X
} from 'lucide-react';

const GithubIcon = ({ size = 16, className = "" }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" width={size} height={size} className={className}>
    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
  </svg>
);

const typeIcons = {
  web: Globe,
  mobile: Smartphone,
  fullstack: Layers,
  'ai/ml': Brain,
  aiml: Brain,
  ai: Brain
};

const getBadgeStyles = (type) => {
  switch (type) {
    case 'ai/ml':
    case 'aiml':
    case 'ai':
      return 'bg-cyan-950/80 text-cyan-300 border border-cyan-400/50 shadow-[0_4px_16px_rgba(6,182,212,0.35)] backdrop-blur-md';
    case 'fullstack':
      return 'bg-emerald-950/75 text-emerald-300 border border-emerald-400/40 shadow-[0_4px_16px_rgba(5,150,105,0.3)] backdrop-blur-md';
    case 'web':
      return 'bg-amber-950/75 text-amber-300 border border-amber-400/40 shadow-[0_4px_16px_rgba(245,158,11,0.3)] backdrop-blur-md';
    case 'mobile':
      return 'bg-purple-950/75 text-purple-300 border border-purple-400/40 shadow-[0_4px_16px_rgba(139,92,246,0.3)] backdrop-blur-md';
    default:
      return 'bg-neutral-900/75 text-neutral-200 border border-white/20 shadow-[0_4px_16px_rgba(0,0,0,0.3)] backdrop-blur-md';
  }
};

const getBadgeLabel = (type) => {
  if (!type) return '';
  const lower = type.toLowerCase();
  if (lower === 'ai/ml' || lower === 'aiml') return 'AI/ML';
  if (lower === 'ai') return 'AI';
  return type.charAt(0).toUpperCase() + type.slice(1);
};

export default function ProjectShowcase() {
  const isMobile = useIsMobile();
  const portfolio = usePortfolio();
  const projects = portfolio?.projects || fallbackProjects;
  const [selectedProject, setSelectedProject] = useState(null);

  useEffect(() => {
    document.body.style.overflow = selectedProject ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [selectedProject]);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape") setSelectedProject(null);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  return (
    <div className="w-full">
      {/* Project Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
        {projects.map((proj, idx) => {
          const TypeIcon = typeIcons[proj.type] || Globe;
          return (
            <motion.div
              key={proj.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "120px" }}
              transition={{ duration: 0.35, delay: Math.min(0.04 * idx, 0.16) }}
              className="h-full"
            >
              <TiltCard
                maxTilt={5}
                glareOpacity={0.15}
                className="group relative bg-white dark:bg-[#111420] rounded-3xl p-3 sm:p-4 border border-gray-100/90 dark:border-white/[0.08] shadow-[-4px_-4px_12px_rgba(255,255,255,1),4px_6px_18px_rgba(0,0,0,0.05)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.45)] hover:shadow-[-6px_-6px_16px_rgba(255,255,255,1),6px_14px_28px_rgba(245,158,11,0.12)] dark:hover:shadow-[0_14px_34px_rgba(245,158,11,0.14)] dark:hover:border-amber-500/35 transition-all duration-300 flex flex-col justify-between h-full"
              >
                <div>
                  {/* Image container */}
                  <div className="p-1.5 rounded-2xl bg-gray-50 dark:bg-white/[0.03] border border-gray-100 dark:border-white/[0.07] mb-4 overflow-hidden">
                    <div
                      className="shimmer-hover-trigger relative h-44 sm:h-48 md:h-52 overflow-hidden rounded-xl cursor-pointer bg-gray-100 dark:bg-zinc-900"
                      onClick={() => setSelectedProject(proj)}
                    >
                      <img
                        src={proj.image}
                        alt={`${proj.title} - ${proj.description.substring(0, 100)}`}
                        loading="eager"
                        decoding="async"
                        width="400"
                        height="225"
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 transform-gpu"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect fill="%23374151" width="400" height="300"/%3E%3Ctext fill="%239CA3AF" font-family="sans-serif" font-size="18" x="50%25" y="50%25" text-anchor="middle" dominant-baseline="middle"%3EImage unavailable%3C/text%3E%3C/svg%3E';
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 via-transparent to-transparent opacity-60" />

                      {/* View Details hover overlay */}
                      <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all duration-300">
                        <div className="p-2.5 bg-white/95 backdrop-blur-md rounded-full shadow-lg text-gray-900 transform scale-90 group-hover:scale-100 transition-transform duration-300 flex items-center gap-1.5 px-3.5">
                          <Eye size={16} className="text-amber-600" />
                          <span className="text-xs font-bold font-sans">Details</span>
                        </div>
                      </div>

                      {/* Category tag - Glassmorphism positioned at bottom-left */}
                      <div className={`absolute bottom-3 left-3 z-20 flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold font-mono tracking-wide ${getBadgeStyles(proj.type)} transition-transform duration-300 group-hover:scale-105`}>
                        <TypeIcon size={12} className="shrink-0" />
                        <span>{getBadgeLabel(proj.type)}</span>
                      </div>

                      {/* Quick demo / github action buttons */}
                      <div className="absolute top-3 right-3 flex gap-2 z-20">
                        {proj.demoUrl && (
                          <motion.button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (proj.demoUrl !== "#") window.open(proj.demoUrl, "_blank");
                            }}
                            disabled={proj.demoUrl === "#"}
                            title={proj.demoUrl === "#" ? "Demo coming soon!" : `View live demo`}
                            aria-label={`View live demo of ${proj.title}`}
                            className={`p-2 rounded-full bg-white/95 backdrop-blur-md text-gray-800 shadow-sm border border-gray-100 transition-all duration-300 ${
                              proj.demoUrl === "#"
                                ? "opacity-50 cursor-not-allowed"
                                : "hover:shadow-md hover:text-amber-600 hover:scale-110"
                            }`}
                            whileHover={proj.demoUrl !== "#" ? { scale: 1.15 } : {}}
                            whileTap={proj.demoUrl !== "#" ? { scale: 0.92 } : {}}
                          >
                            <ExternalLink size={15} />
                          </motion.button>
                        )}

                        {proj.githubUrl && (
                          <motion.button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (proj.githubUrl !== "#") window.open(proj.githubUrl, "_blank");
                            }}
                            disabled={proj.githubUrl === "#"}
                            title={proj.githubUrl === "#" ? "Source code is private" : `View code`}
                            aria-label={`View source code of ${proj.title}`}
                            className={`p-2 rounded-full bg-white/95 backdrop-blur-md text-gray-800 shadow-sm border border-gray-100 transition-all duration-300 ${
                              proj.githubUrl === "#"
                                ? "opacity-50 cursor-not-allowed"
                                : "hover:shadow-md hover:text-amber-600 hover:scale-110"
                            }`}
                            whileHover={proj.githubUrl !== "#" ? { scale: 1.15 } : {}}
                            whileTap={proj.githubUrl !== "#" ? { scale: 0.92 } : {}}
                          >
                            <GithubIcon size={15} />
                          </motion.button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Info */}
                  <div className="px-2 pb-2">
                    <h3 className="font-display text-base sm:text-lg md:text-xl font-bold text-gray-900 dark:text-white mb-2 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors duration-300 leading-snug tracking-tight">
                      {proj.title}
                    </h3>
                    <p className="font-sans text-xs sm:text-sm text-gray-600 dark:text-zinc-400 leading-relaxed mb-4 line-clamp-3">
                      {proj.description}
                    </p>

                    {/* Tech pills */}
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {proj.technologies.slice(0, isMobile ? 3 : proj.technologies.length).map((tech) => (
                        <span
                          key={tech}
                          className="font-mono px-2.5 py-1 bg-gray-50 dark:bg-white/[0.04] border border-gray-200/70 dark:border-white/10 text-gray-700 dark:text-zinc-300 text-[11px] font-medium rounded-lg shadow-sm hover:border-amber-300 dark:hover:border-amber-500/40 hover:bg-amber-50/60 dark:hover:bg-amber-500/10 hover:text-amber-700 dark:hover:text-amber-300 transition-colors"
                        >
                          {tech}
                        </span>
                      ))}
                      {isMobile && proj.technologies.length > 3 && (
                        <span className="font-mono px-2.5 py-1 bg-gray-50 dark:bg-white/[0.04] border border-gray-200/70 dark:border-white/10 text-gray-500 dark:text-zinc-400 text-[11px] font-medium rounded-lg shadow-sm">
                          +{proj.technologies.length - 3}
                        </span>
                      )}
                    </div>

                    {/* Highlights */}
                    <div className="space-y-2 pt-2 border-t border-gray-100 dark:border-white/[0.07]">
                      <h4 className="font-mono text-[11px] font-bold text-gray-500 dark:text-zinc-400 uppercase tracking-wider">
                        Key Highlights
                      </h4>
                      <div className="space-y-1.5">
                        {proj.highlights.slice(0, 3).map((hl, hIdx) => (
                          <div key={hIdx} className="flex items-center font-sans text-xs text-gray-700 dark:text-zinc-300">
                            <div className="w-3.5 h-3.5 rounded-full bg-gray-50 dark:bg-white/[0.06] border border-gray-200/50 dark:border-white/10 flex items-center justify-center mr-2 flex-shrink-0 group-hover:scale-110 transition-transform">
                              <div className={`w-1.5 h-1.5 rounded-full ${getProjectColorClass(proj.color)}`} />
                            </div>
                            <span className="line-clamp-1">{hl}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </TiltCard>
            </motion.div>
          );
        })}
      </div>

      {/* GitHub Projects CTA */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.4 }}
        className="text-center mt-10 md:mt-12"
      >
        <motion.button
          onClick={() => {
            window.open(portfolio?.personalInfo?.socials?.github || "https://github.com/chandrakant-chavan", "_blank");
          }}
          className="px-8 py-4 bg-gradient-to-r from-amber-500 to-yellow-500 text-white rounded-2xl font-bold text-sm sm:text-base hover:from-amber-600 hover:to-yellow-600 shadow-lg shadow-amber-500/25 hover:shadow-xl hover:shadow-amber-500/40 transition-all duration-300 cursor-pointer"
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
        >
          View All Projects on GitHub
        </motion.button>
      </motion.div>

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-3 sm:p-5 md:p-6"
            onClick={() => setSelectedProject(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 14 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 14 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="relative max-w-3xl lg:max-w-4xl w-full bg-neutral-900 border border-neutral-800/90 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh] sm:max-h-[90vh]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Button */}
              <button
                onClick={() => setSelectedProject(null)}
                className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 z-30 p-2.5 bg-neutral-900/90 hover:bg-neutral-800 text-white rounded-full transition-all duration-300 border border-neutral-700/80 shadow-lg group cursor-pointer hover:scale-105 active:scale-95"
                aria-label="Close modal"
              >
                <X size={18} className="group-hover:rotate-90 transition-transform duration-300" />
              </button>

              {/* Horizontal Top Image Banner */}
              <div className="relative w-full h-52 sm:h-68 md:h-80 bg-neutral-950 flex items-center justify-center overflow-hidden flex-shrink-0 border-b border-neutral-800">
                {/* Ambient Blurred Background for perfect aspect ratios */}
                <img
                  src={selectedProject.image}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover blur-lg opacity-25 scale-105 pointer-events-none select-none"
                />

                {/* Main Crisp Image */}
                <img
                  src={selectedProject.image}
                  alt={selectedProject.title}
                  className="relative z-10 max-w-full max-h-full object-contain p-2 sm:p-4 transition-transform duration-500 hover:scale-[1.02]"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect fill="%23374151" width="400" height="300"/%3E%3Ctext fill="%239CA3AF" font-family="sans-serif" font-size="18" x="50%25" y="50%25" text-anchor="middle" dominant-baseline="middle"%3EImage unavailable%3C/text%3E%3C/svg%3E';
                  }}
                />

                {/* Subtle bottom gradient to blend into dark modal body */}
                <div className="absolute inset-0 bg-gradient-to-t from-neutral-900 via-transparent to-transparent z-10 pointer-events-none" />

                {/* Category Badge on Image */}
                <div className="absolute top-3.5 left-3.5 sm:top-4 sm:left-4 z-20">
                  <span className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold font-mono ${getBadgeStyles(selectedProject.type)}`}>
                    {(() => {
                      const ModalTypeIcon = typeIcons[selectedProject.type] || Globe;
                      return <ModalTypeIcon size={12} className="shrink-0" />;
                    })()}
                    <span>{getBadgeLabel(selectedProject.type)}</span>
                  </span>
                </div>
              </div>

              {/* Modal Details (Scrollable Body) */}
              <div className="flex-1 overflow-y-auto p-5 sm:p-7 md:p-8 space-y-5 sm:space-y-6 text-white scrollbar-thin scrollbar-thumb-neutral-700 scrollbar-track-transparent min-h-0">
                {/* Title & Category info */}
                <div>
                  <h3 className="font-display text-xl sm:text-2xl md:text-3xl font-bold bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-500 bg-clip-text text-transparent leading-snug tracking-tight">
                    {selectedProject.title}
                  </h3>
                </div>

                {/* Description */}
                <p className="font-sans text-xs sm:text-sm md:text-base text-neutral-300 leading-relaxed font-normal">
                  {selectedProject.description}
                </p>

                {/* Technologies Used */}
                <div>
                  <h4 className="font-mono text-[11px] sm:text-xs font-bold text-neutral-400 uppercase tracking-widest mb-2.5 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]" />
                    Technologies Used
                  </h4>
                  <div className="flex flex-wrap gap-1.5 sm:gap-2">
                    {selectedProject.technologies.map((t) => (
                      <span
                        key={t}
                        className="font-mono px-2.5 sm:px-3 py-1 bg-neutral-800/90 text-amber-300 text-[11px] sm:text-xs font-medium rounded-lg border border-neutral-700/80 shadow-xs hover:border-amber-400/50 transition-colors"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Key Highlights */}
                <div>
                  <h4 className="font-mono text-[11px] sm:text-xs font-bold text-neutral-400 uppercase tracking-widest mb-2.5 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]" />
                    Key Highlights
                  </h4>
                  <ul className="space-y-2 sm:space-y-2.5">
                    {selectedProject.highlights.map((h, hIdx) => (
                      <li key={hIdx} className="flex items-start font-sans text-xs sm:text-sm text-neutral-300 leading-relaxed">
                        <span className="text-amber-400 font-bold mr-2.5 text-base leading-none select-none">•</span>
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Bottom Action Footer (Live Demo & Code) */}
              <div className="flex-shrink-0 p-4 sm:p-5 bg-neutral-900/95 border-t border-neutral-800/90 flex gap-3 sm:gap-4 z-20 backdrop-blur-md">
                {selectedProject.demoUrl && selectedProject.demoUrl !== "#" ? (
                  <a
                    href={selectedProject.demoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-neutral-950 font-bold rounded-xl shadow-lg shadow-amber-500/20 hover:shadow-amber-500/35 transition-all duration-300 transform hover:scale-[1.01] active:scale-[0.99] text-xs sm:text-sm md:text-base text-center cursor-pointer"
                  >
                    <span>Live Demo</span>
                    <ExternalLink size={16} />
                  </a>
                ) : (
                  <button
                    disabled
                    className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-neutral-800/50 text-neutral-500 font-semibold rounded-xl border border-neutral-800 text-xs sm:text-sm md:text-base text-center cursor-not-allowed"
                  >
                    <span>Live Demo (Coming Soon)</span>
                    <ExternalLink size={16} />
                  </button>
                )}

                {selectedProject.githubUrl && selectedProject.githubUrl !== "#" ? (
                  <a
                    href={selectedProject.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-neutral-800 hover:bg-neutral-700 text-white font-bold rounded-xl border border-neutral-700 transition-all duration-300 transform hover:scale-[1.01] active:scale-[0.99] text-xs sm:text-sm md:text-base text-center cursor-pointer shadow-sm hover:border-neutral-600"
                  >
                    <span>Code</span>
                    <GithubIcon size={16} />
                  </a>
                ) : (
                  <button
                    disabled
                    className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-neutral-800/50 text-neutral-500 font-semibold rounded-xl border border-neutral-800 text-xs sm:text-sm md:text-base text-center cursor-not-allowed"
                  >
                    <span>Code (Private)</span>
                    <GithubIcon size={16} />
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
