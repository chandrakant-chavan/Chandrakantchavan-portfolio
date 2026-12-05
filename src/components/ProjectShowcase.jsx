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
  X,
  CheckCircle2,
  Sparkles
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

const getModalStageTheme = (type) => {
  switch (type) {
    case 'ai/ml':
    case 'aiml':
    case 'ai':
      return {
        bg: 'from-[#050b16] via-[#091c2c] to-[#060d18]',
        glow: 'bg-cyan-500/25',
        glowSecondary: 'bg-blue-500/20'
      };
    case 'fullstack':
      return {
        bg: 'from-[#04120e] via-[#07261e] to-[#050f0d]',
        glow: 'bg-emerald-500/25',
        glowSecondary: 'bg-teal-500/20'
      };
    default:
      return {
        bg: 'from-[#140e05] via-[#241807] to-[#0e0b07]',
        glow: 'bg-amber-500/25',
        glowSecondary: 'bg-yellow-500/20'
      };
  }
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
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: idx * 0.1 }}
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
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 transform-gpu"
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
                      {proj.technologies.slice(0, isMobile ? 3 : proj.technologies.length).map((tech, techIdx) => (
                        <motion.span
                          key={tech}
                          initial={{ opacity: 0, scale: 0.8 }}
                          whileInView={{ opacity: 1, scale: 1 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.3, delay: techIdx * 0.05 }}
                          className="font-mono px-2.5 py-1 bg-gray-50 dark:bg-white/[0.04] border border-gray-200/70 dark:border-white/10 text-gray-700 dark:text-zinc-300 text-[11px] font-medium rounded-lg shadow-sm hover:border-amber-300 dark:hover:border-amber-500/40 hover:bg-amber-50/60 dark:hover:bg-amber-500/10 hover:text-amber-700 dark:hover:text-amber-300 transition-colors"
                        >
                          {tech}
                        </motion.span>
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
        {selectedProject && (() => {
          const stageTheme = getModalStageTheme(selectedProject.type);
          const ModalTypeIcon = typeIcons[selectedProject.type] || Globe;
          const cleanHost = selectedProject.demoUrl && selectedProject.demoUrl !== "#"
            ? selectedProject.demoUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')
            : selectedProject.title;

          return (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/75 dark:bg-black/82 backdrop-blur-sm p-3 sm:p-5 md:p-6"
              onClick={() => setSelectedProject(null)}
            >
              {/* Soft ambient glow behind modal */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
              >
                <div className="w-[520px] h-[520px] rounded-full bg-amber-500/15 blur-[120px]" />
              </div>

              <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                transition={{ type: "spring", damping: 25, stiffness: 300 }}
                className="relative max-w-5xl w-full bg-white dark:bg-[#0e111b] border border-gray-200/80 dark:border-white/10 rounded-3xl overflow-y-auto lg:overflow-hidden shadow-[0_25px_70px_-15px_rgba(0,0,0,0.45)] flex flex-col lg:flex-row max-h-[92vh]"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Left Column: Studio Hero Showcase Stage */}
                <div className={`relative w-full lg:w-[52%] bg-gradient-to-br ${stageTheme.bg} p-4 sm:p-6 lg:p-7 flex flex-col items-center justify-between overflow-hidden flex-shrink-0 border-b lg:border-b-0 lg:border-r border-gray-200/80 dark:border-white/10`}>
                  {/* Subtle tech grid & radial glow backdrop */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 opacity-25 pointer-events-none"
                    style={{
                      backgroundImage: 'radial-gradient(rgba(255,255,255,0.2) 1px, transparent 1px)',
                      backgroundSize: '20px 20px'
                    }}
                  />
                  <div aria-hidden="true" className={`absolute -top-16 -left-16 w-72 h-72 rounded-full ${stageTheme.glow} blur-3xl pointer-events-none`} />
                  <div aria-hidden="true" className={`absolute -bottom-16 -right-16 w-72 h-72 rounded-full ${stageTheme.glowSecondary} blur-3xl pointer-events-none`} />

                  {/* Top Stage Bar: Category Badge & Mobile Close Button */}
                  <div className="relative z-20 w-full flex items-center justify-between mb-4">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold font-mono ${getBadgeStyles(selectedProject.type)}`}>
                      <ModalTypeIcon size={12} className="shrink-0" />
                      <span>{getBadgeLabel(selectedProject.type)}</span>
                    </span>

                    <button
                      onClick={() => setSelectedProject(null)}
                      className="lg:hidden p-2 bg-white/10 hover:bg-white/20 text-white rounded-full transition-all duration-200 border border-white/15 shadow-lg group cursor-pointer hover:scale-105 active:scale-95"
                      aria-label="Close modal"
                    >
                      <X size={17} className="group-hover:rotate-90 transition-transform duration-300" />
                    </button>
                  </div>

                  {/* Framed Browser Showcase Window (hugs image aspect ratio so 100% of screenshot is visible) */}
                  <div className="relative z-10 w-fit max-w-full mx-auto my-auto rounded-2xl overflow-hidden bg-[#121622] border border-white/15 shadow-[0_24px_55px_rgba(0,0,0,0.65)] ring-1 ring-white/10">
                    {/* Sleek Browser Chrome Bar */}
                    <div className="h-7 px-3 bg-white/[0.06] border-b border-white/10 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="w-2.5 h-2.5 rounded-full bg-rose-500/85" />
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-400/85" />
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/85" />
                      </div>
                      <span className="text-[10px] sm:text-[11px] font-mono text-white/70 truncate px-2.5 py-0.5 rounded-md bg-black/30 border border-white/[0.06] max-w-[75%]">
                        {cleanHost}
                      </span>
                      <div className="w-6 shrink-0" />
                    </div>

                    {/* Full Uncropped HD Screenshot */}
                    <div className="relative bg-neutral-950 overflow-hidden flex items-center justify-center">
                      <img
                        src={selectedProject.image}
                        alt={selectedProject.title}
                        className="block w-auto max-w-full max-h-[30vh] sm:max-h-[36vh] lg:max-h-[52vh] object-contain transition-transform duration-500 hover:scale-[1.015]"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect fill="%23374151" width="400" height="300"/%3E%3Ctext fill="%239CA3AF" font-family="sans-serif" font-size="18" x="50%25" y="50%25" text-anchor="middle" dominant-baseline="middle"%3EImage unavailable%3C/text%3E%3C/svg%3E';
                        }}
                      />
                    </div>
                  </div>

                  {/* Subtle Stage Footer Meta */}
                  <div className="relative z-10 w-full flex items-center justify-center gap-2 mt-4 text-[11px] font-mono text-white/60">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>HD Production Preview</span>
                  </div>
                </div>

                {/* Right Column: Attractive Structured Project Details */}
                <div className="relative w-full lg:w-[48%] flex flex-col min-h-0 bg-gradient-to-b from-amber-50/40 via-white to-white dark:from-[#131726] dark:via-[#0e111b] dark:to-[#0e111b]">
                  {/* Top Bar (Desktop Close & Eyebrow) */}
                  <div className="hidden lg:flex items-center justify-between px-6 pt-5 pb-2 flex-shrink-0">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-widest text-amber-700 dark:text-amber-400 bg-amber-100/70 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-500/25 px-3 py-1 rounded-full">
                      <Sparkles size={12} />
                      Project Overview
                    </span>
                    <button
                      onClick={() => setSelectedProject(null)}
                      className="p-2 bg-gray-100 dark:bg-white/[0.07] hover:bg-gray-200 dark:hover:bg-white/15 text-gray-600 dark:text-zinc-300 rounded-full transition-all duration-200 border border-gray-200/80 dark:border-white/10 shadow-xs group cursor-pointer hover:scale-105 active:scale-95"
                      aria-label="Close modal"
                    >
                      <X size={17} className="group-hover:rotate-90 transition-transform duration-300" />
                    </button>
                  </div>

                  {/* Scrollable Details Body */}
                  <div className="flex-1 lg:overflow-y-auto px-5 py-5 sm:px-6 sm:py-5 lg:pt-3 space-y-4 sm:space-y-5 text-gray-900 dark:text-white min-h-0">
                    {/* Title */}
                    <div>
                      <h3 className="font-display text-xl sm:text-2xl font-bold bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-600 dark:from-amber-400 dark:via-amber-300 dark:to-yellow-400 bg-clip-text text-transparent leading-snug tracking-tight">
                        {selectedProject.title}
                      </h3>
                    </div>

                    {/* Styled Overview Box */}
                    <div className="p-3.5 sm:p-4 rounded-2xl bg-gray-50/90 dark:bg-white/[0.03] border border-gray-200/70 dark:border-white/[0.08]">
                      <p className="font-sans text-xs sm:text-sm text-gray-700 dark:text-zinc-300 leading-relaxed font-normal">
                        {selectedProject.description}
                      </p>
                    </div>

                    {/* Technologies Used */}
                    <div>
                      <h4 className="font-mono text-[11px] font-bold text-gray-500 dark:text-zinc-400 uppercase tracking-widest mb-2.5 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.8)]" />
                        Technologies Used
                      </h4>
                      <div className="flex flex-wrap gap-1.5 sm:gap-2">
                        {selectedProject.technologies.map((t) => (
                          <span
                            key={t}
                            className="font-mono px-2.5 sm:px-3 py-1 bg-amber-50/90 dark:bg-amber-500/10 text-amber-800 dark:text-amber-300 text-[11px] sm:text-xs font-semibold rounded-lg border border-amber-200/80 dark:border-amber-500/25 shadow-2xs hover:border-amber-400 dark:hover:border-amber-400/50 transition-colors"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Key Highlights */}
                    <div>
                      <h4 className="font-mono text-[11px] font-bold text-gray-500 dark:text-zinc-400 uppercase tracking-widest mb-2.5 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.8)]" />
                        Key Highlights
                      </h4>
                      <ul className="space-y-2">
                        {selectedProject.highlights.map((h, hIdx) => (
                          <li
                            key={hIdx}
                            className="flex items-start gap-2.5 p-2.5 sm:p-3 rounded-xl bg-white dark:bg-white/[0.03] border border-gray-100 dark:border-white/[0.07] shadow-2xs font-sans text-xs sm:text-[13px] text-gray-700 dark:text-zinc-300 leading-relaxed"
                          >
                            <CheckCircle2 size={15} className="text-amber-500 mt-0.5 shrink-0" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Bottom Action Footer (Live Demo & Code) */}
                  <div className="sticky bottom-0 lg:static flex-shrink-0 p-4 sm:p-5 bg-white/95 dark:bg-[#0a0c14]/95 backdrop-blur-md border-t border-gray-100 dark:border-white/[0.08] flex gap-3 sm:gap-4 z-20">
                    {selectedProject.demoUrl && selectedProject.demoUrl !== "#" ? (
                      <a
                        href={selectedProject.demoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white dark:text-neutral-950 font-bold rounded-xl shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40 transition-all duration-300 transform hover:scale-[1.01] active:scale-[0.99] text-xs sm:text-sm text-center cursor-pointer"
                      >
                        <span>Live Demo</span>
                        <ExternalLink size={16} />
                      </a>
                    ) : (
                      <button
                        disabled
                        className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-gray-200/70 dark:bg-neutral-800/50 text-gray-500 dark:text-neutral-500 font-semibold rounded-xl border border-gray-200 dark:border-neutral-800 text-xs sm:text-sm text-center cursor-not-allowed"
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
                        className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-white dark:bg-white/[0.07] hover:bg-gray-100 dark:hover:bg-white/[0.12] text-gray-900 dark:text-white font-bold rounded-xl border border-gray-200 dark:border-white/15 transition-all duration-300 transform hover:scale-[1.01] active:scale-[0.99] text-xs sm:text-sm text-center cursor-pointer shadow-sm"
                      >
                        <span>Code</span>
                        <GithubIcon size={16} />
                      </a>
                    ) : (
                      <button
                        disabled
                        className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-gray-200/70 dark:bg-neutral-800/50 text-gray-500 dark:text-neutral-500 font-semibold rounded-xl border border-gray-200 dark:border-neutral-800 text-xs sm:text-sm text-center cursor-not-allowed"
                      >
                        <span>Code (Private)</span>
                        <GithubIcon size={16} />
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            </motion.div>
          );
        })()}
      </AnimatePresence>
    </div>
  );
}
