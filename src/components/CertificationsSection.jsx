import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { certifications as fallbackCertifications } from '../data/portfolioData';
import { usePortfolio } from '../context/PortfolioContext';
import TiltCard from './TiltCard';
import {
  Award,
  ExternalLink,
  CheckCircle,
  Eye,
  X
} from 'lucide-react';

export default function CertificationsSection() {
  const portfolio = usePortfolio();
  const certifications = portfolio?.certifications || fallbackCertifications;
  const [selectedCert, setSelectedCert] = useState(null);

  useEffect(() => {
    document.body.style.overflow = selectedCert ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [selectedCert]);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape") setSelectedCert(null);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  return (
    <div className="w-full max-w-7xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="text-center mb-10 md:mb-14"
      >
        <div className="inline-flex items-center gap-2 bg-amber-50/90 dark:bg-amber-500/10 border border-amber-200/70 dark:border-amber-500/25 rounded-full px-5 py-2 mb-4 shadow-sm">
          <Award className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <span className="text-xs sm:text-sm text-amber-800 dark:text-amber-300 font-semibold font-mono tracking-tight">
            Verified Credentials
          </span>
        </div>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-display mb-4 bg-gradient-to-r from-amber-600 to-yellow-600 dark:from-amber-400 dark:to-yellow-400 bg-clip-text text-transparent tracking-tight">
          Certifications
        </h2>
        <p className="font-sans text-sm sm:text-lg text-gray-600 dark:text-zinc-400 max-w-2xl mx-auto leading-relaxed">
          Industry-recognized credentials validating practical competence in AI/ML, Full-Stack Engineering, and Computer Science.
        </p>
      </motion.div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
        {certifications.map((cert, idx) => (
          <motion.div
            key={cert.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "120px" }}
            transition={{ duration: 0.35, delay: Math.min(0.03 * idx, 0.15) }}
            className="h-full"
          >
            <TiltCard
              maxTilt={5}
              glareOpacity={0.12}
              onClick={() => setSelectedCert(cert)}
              className="group relative bg-white dark:bg-[#111420] rounded-3xl p-4 md:p-5 border border-gray-100 dark:border-white/[0.08] shadow-[-4px_-4px_12px_rgba(255,255,255,1),4px_6px_16px_rgba(0,0,0,0.05)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.45)] hover:shadow-[-6px_-6px_16px_rgba(255,255,255,1),6px_12px_24px_rgba(245,158,11,0.12)] dark:hover:shadow-[0_14px_32px_rgba(245,158,11,0.14)] dark:hover:border-amber-500/35 transition-all duration-300 flex flex-col justify-between h-full cursor-pointer overflow-hidden"
            >
              <div className="relative z-10 flex flex-col justify-between h-full">
                <div>
                  {cert.image && (
                    <div className="shimmer-hover-trigger relative mb-4 rounded-2xl overflow-hidden bg-gray-50 dark:bg-white/[0.03] border border-gray-100/90 dark:border-white/[0.07] p-1.5 group-hover:border-amber-200/60 dark:group-hover:border-amber-500/40 transition-colors">
                      <img
                        src={cert.image}
                        alt={`${cert.title} certificate`}
                        width="400"
                        height="280"
                        decoding="async"
                        className="w-full h-36 md:h-44 object-contain object-center rounded-xl group-hover:scale-105 transition-transform duration-500 bg-white transform-gpu"
                        loading="eager"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                      <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all duration-300 rounded-xl">
                        <div className="px-3.5 py-1.5 bg-white/95 backdrop-blur-md rounded-full shadow-lg text-gray-900 flex items-center gap-1.5 transform scale-90 group-hover:scale-100 transition-transform">
                          <Eye size={14} className="text-amber-600" />
                          <span className="text-xs font-bold font-sans">View Credential</span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between mb-3">
                    <div className="text-xl p-1.5 rounded-xl bg-gray-50 dark:bg-white/[0.05] border border-gray-100 dark:border-white/10 shadow-sm inline-block group-hover:scale-110 transition-transform duration-300">
                      {cert.badge}
                    </div>
                    <span className="font-mono text-xs font-semibold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/10 border border-amber-200/60 dark:border-amber-500/25 px-3 py-1 rounded-full shadow-sm">
                      {cert.year}
                    </span>
                  </div>

                  <h3 className="font-display font-bold text-gray-900 dark:text-white text-sm md:text-base mb-2 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors leading-snug tracking-tight">
                    {cert.title}
                  </h3>
                </div>

                <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100 dark:border-white/[0.07]">
                  <span className="font-sans text-xs md:text-sm text-gray-600 dark:text-zinc-400 font-medium line-clamp-1">
                    {cert.issuer}
                  </span>
                  <div className="flex items-center gap-1 text-amber-600 dark:text-amber-400 text-xs font-bold font-mono group-hover:translate-x-0.5 transition-transform">
                    <span>Inspect</span>
                    <ExternalLink size={13} />
                  </div>
                </div>
              </div>
            </TiltCard>
          </motion.div>
        ))}
      </div>

      {/* Certificate Modal */}
      <AnimatePresence>
        {selectedCert && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/75 dark:bg-black/82 backdrop-blur-sm p-4 sm:p-6"
            onClick={() => setSelectedCert(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 14 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 14 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="relative max-w-4xl w-full bg-white dark:bg-[#111420] rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh] border border-gray-100 dark:border-white/10"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="p-4 sm:p-6 border-b border-gray-100 dark:border-white/10 flex items-center justify-between bg-gray-50/70 dark:bg-[#161a29]">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{selectedCert.badge}</span>
                  <div>
                    <h3 className="font-display text-base sm:text-xl font-bold text-gray-900 dark:text-white leading-snug">
                      {selectedCert.title}
                    </h3>
                    <p className="font-sans text-xs sm:text-sm text-gray-600 dark:text-zinc-400 flex items-center gap-2 mt-0.5">
                      <span className="font-semibold text-amber-700 dark:text-amber-400">{selectedCert.issuer}</span>
                      <span>•</span>
                      <span className="font-mono">{selectedCert.year}</span>
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedCert(null)}
                  className="p-2 rounded-full bg-gray-200/80 dark:bg-white/10 hover:bg-gray-300 dark:hover:bg-white/20 text-gray-700 dark:text-zinc-200 transition-all cursor-pointer"
                  aria-label="Close certificate preview"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Preview Image */}
              <div className="p-4 sm:p-8 bg-neutral-900 flex items-center justify-center overflow-auto max-h-[65vh]">
                {selectedCert.image ? (
                  <img
                    src={selectedCert.image}
                    alt={`${selectedCert.title} certificate full`}
                    className="max-h-[60vh] max-w-full object-contain rounded-lg shadow-2xl"
                  />
                ) : (
                  <div className="text-white py-16">No preview available</div>
                )}
              </div>

              {/* Footer */}
              <div className="p-4 sm:p-5 bg-white dark:bg-[#111420] border-t border-gray-100 dark:border-white/10 flex flex-wrap gap-3 items-center justify-between">
                <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 text-xs sm:text-sm font-semibold">
                  <CheckCircle size={16} />
                  <span>Credential verified & authentic</span>
                </div>
                <div className="flex items-center gap-2">
                  {selectedCert.link && selectedCert.link !== "#" && (
                    <a
                      href={selectedCert.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white text-xs sm:text-sm font-bold font-sans transition-all shadow-sm"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <span>Verify on Credly</span>
                      <ExternalLink size={14} />
                    </a>
                  )}
                  <button
                    onClick={() => setSelectedCert(null)}
                    className="px-5 py-2 rounded-xl bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/20 text-gray-800 dark:text-zinc-200 text-xs sm:text-sm font-bold font-sans transition-all cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
