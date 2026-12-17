import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Award,
  Briefcase,
  Code2,
  Download,
  ExternalLink,
  Eye,
  FileText,
  GraduationCap,
  Layers,
  Mail,
  MapPin,
  Phone,
  X,
} from "lucide-react";
import { usePortfolio } from "../context/PortfolioContext";
import {
  projects as fallbackProjects,
  skills as fallbackSkills,
  certifications as fallbackCertifications,
} from "../data/portfolioData";

/**
 * Responsive in-page Resume Preview Modal supporting native embedded PDF viewing
 * on desktop and a clean structured interactive resume view optimized for mobile & HR.
 */
export default function ResumeModal({ isOpen, onClose, resumeUrl = "/resume.pdf", isMobile = false }) {
  const portfolio = usePortfolio();
  const personalInfo = portfolio?.personalInfo || {};
  const projects = portfolio?.projects || fallbackProjects;
  const skills = portfolio?.skills || fallbackSkills;
  const certifications = portfolio?.certifications || fallbackCertifications;

  const [viewMode, setViewMode] = useState(() => (isMobile ? "summary" : "pdf"));
  const [pdfLoaded, setPdfLoaded] = useState(false);

  // Sync default mode when opened on mobile vs desktop
  useEffect(() => {
    if (isOpen) {
      setViewMode(isMobile ? "summary" : "pdf");
      setPdfLoaded(false);
    }
  }, [isOpen, isMobile]);

  // Lock body scroll & close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  const skillGroups = useMemo(() => {
    const categories = ["Programming", "AI/ML", "Frontend", "Backend", "Databases"];
    return categories.map((cat) => ({
      category: cat,
      items: skills
        .filter((s) => s.category === cat)
        .slice(0, 7)
        .map((s) => s.name),
    }));
  }, [skills]);

  const resolvedUrl = personalInfo.resumeUrl || resumeUrl || "/resume.pdf";
  const email = personalInfo.email || "chandrakant150805@gmail.com";
  const phone = personalInfo.phone || "+91 9373817433";
  const location = personalInfo.location || "Vijayapura, Karnataka, India";

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/75 dark:bg-black/85 backdrop-blur-sm p-2.5 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label="Resume Preview"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl h-[92vh] max-h-[880px] flex flex-col rounded-2xl sm:rounded-3xl bg-white dark:bg-[#0d101a] border border-gray-200/85 dark:border-white/10 shadow-2xl overflow-hidden"
          >
            {/* Top Toolbar */}
            <div className="px-3.5 sm:px-6 py-3 sm:py-3.5 border-b border-gray-200/80 dark:border-white/[0.08] bg-gray-50/90 dark:bg-[#111420] flex flex-wrap items-center justify-between gap-2.5 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-yellow-500 text-white flex items-center justify-center shrink-0 shadow-sm shadow-amber-500/25">
                  <FileText className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-display text-sm sm:text-base font-bold text-gray-900 dark:text-white truncate leading-tight">
                    Chandrakant_Chavan_Resume.pdf
                  </h2>
                  <p className="text-[11px] font-mono text-gray-500 dark:text-zinc-400 truncate">
                    BCA (7.94 CGPA) · AI/ML &amp; Full-Stack
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap ml-auto">
                {/* View Toggle Pill */}
                <div className="inline-flex items-center p-0.5 rounded-xl bg-gray-200/75 dark:bg-white/[0.06] border border-gray-200/70 dark:border-white/10">
                  <button
                    type="button"
                    onClick={() => setViewMode("pdf")}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-semibold transition-all cursor-pointer ${
                      viewMode === "pdf"
                        ? "bg-white dark:bg-[#1b2033] text-amber-600 dark:text-amber-400 shadow-xs"
                        : "text-gray-600 dark:text-zinc-400 hover:text-gray-900 dark:hover:text-white"
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("summary")}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-semibold transition-all cursor-pointer ${
                      viewMode === "summary"
                        ? "bg-white dark:bg-[#1b2033] text-amber-600 dark:text-amber-400 shadow-xs"
                        : "text-gray-600 dark:text-zinc-400 hover:text-gray-900 dark:hover:text-white"
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Quick View</span>
                  </button>
                </div>

                <a
                  href={resolvedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-gray-200 dark:border-white/10 bg-white dark:bg-[#161a29] text-gray-700 dark:text-zinc-200 hover:border-amber-400/70 hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                  title="Open PDF in new browser tab"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open Tab</span>
                </a>

                <a
                  href={resolvedUrl}
                  download="Chandrakant_Chavan_Resume.pdf"
                  className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white shadow-sm shadow-amber-500/25 transition-all"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PDF</span>
                </a>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close resume preview"
                  className="p-1.5 sm:p-2 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-[#161a29] text-gray-500 dark:text-zinc-400 hover:text-gray-900 dark:hover:text-white hover:border-gray-300 dark:hover:border-white/25 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Modal Content Area */}
            <div className="relative flex-1 min-h-0 overflow-y-auto bg-gray-100/80 dark:bg-[#080a10]">
              {viewMode === "pdf" ? (
                <div className="relative w-full h-full flex flex-col">
                  {!pdfLoaded && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gray-50 dark:bg-[#0b0d14] z-10 pointer-events-none">
                      <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
                      <p className="text-xs font-mono text-gray-500 dark:text-zinc-400">
                        Loading resume PDF preview…
                      </p>
                    </div>
                  )}

                  <iframe
                    title="Chandrakant Chavan Resume PDF Preview"
                    src={`${resolvedUrl}#view=FitH&navpanes=0`}
                    onLoad={() => setPdfLoaded(true)}
                    className="w-full flex-1 border-0 bg-white"
                  />

                  {/* Helpful mobile fallback strip if browser blocks inline PDF embed */}
                  <div className="sm:hidden px-3.5 py-2.5 bg-amber-50 dark:bg-amber-500/10 border-t border-amber-200/70 dark:border-amber-500/20 flex items-center justify-between gap-2 text-[11px] text-amber-800 dark:text-amber-300">
                    <span>PDF blank dikhe toh Quick View use karein:</span>
                    <button
                      type="button"
                      onClick={() => setViewMode("summary")}
                      className="shrink-0 font-bold underline cursor-pointer"
                    >
                      Quick View
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-3 sm:p-6 md:p-8">
                  <div className="max-w-3xl mx-auto rounded-2xl bg-white dark:bg-[#111420] border border-gray-200/80 dark:border-white/10 shadow-sm p-5 sm:p-8 space-y-6 text-gray-800 dark:text-zinc-200">
                    {/* Resume Sheet Header */}
                    <div className="border-b border-gray-200 dark:border-white/10 pb-5">
                      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                        <div>
                          <h3 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-gray-900 dark:text-white uppercase">
                            Chandrakant Chavan
                          </h3>
                          <p className="text-sm sm:text-base font-semibold text-amber-600 dark:text-amber-400 mt-0.5">
                            {personalInfo.roleTitle || "AI/ML Engineer & Full-Stack Software Developer"}
                          </p>
                        </div>
                        <span className="self-start sm:self-auto px-3 py-1 rounded-full text-[11px] font-mono font-bold bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300">
                          Available for Opportunities
                        </span>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-gray-600 dark:text-zinc-400">
                        <a href={`mailto:${email}`} className="inline-flex items-center gap-1.5 hover:text-amber-600 dark:hover:text-amber-400">
                          <Mail className="w-3.5 h-3.5 text-amber-500" />
                          <span>{email}</span>
                        </a>
                        <a href={`tel:${phone.replace(/\s+/g, "")}`} className="inline-flex items-center gap-1.5 hover:text-amber-600 dark:hover:text-amber-400">
                          <Phone className="w-3.5 h-3.5 text-amber-500" />
                          <span>{phone}</span>
                        </a>
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-amber-500" />
                          <span>{location}</span>
                        </span>
                      </div>
                    </div>

                    {/* Profile Summary */}
                    <div>
                      <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-2">
                        Professional Summary
                      </h4>
                      <p className="text-xs sm:text-sm leading-relaxed text-gray-700 dark:text-zinc-300">
                        BCA Graduate (7.94 CGPA, RCUB Belagavi) specializing in real-time Edge AI computer vision
                        (YOLOv11, PyTorch, ONNX Runtime Web, WebGPU, SAHI) and production full-stack engineering
                        using React.js, Python FastAPI, Java Spring Boot, Node.js, MySQL, and MongoDB.
                      </p>
                    </div>

                    {/* Education */}
                    <div>
                      <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-3 flex items-center gap-1.5">
                        <GraduationCap className="w-3.5 h-3.5" />
                        <span>Education</span>
                      </h4>
                      <div className="space-y-3">
                        <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-white/[0.03] border border-gray-100 dark:border-white/[0.06]">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-bold text-sm text-gray-900 dark:text-white">
                              Bachelor of Computer Applications (BCA)
                            </span>
                            <span className="font-mono text-xs font-semibold text-amber-600 dark:text-amber-400">
                              2023 – 2026 · 7.94 CGPA
                            </span>
                          </div>
                          <p className="text-xs text-gray-600 dark:text-zinc-400 mt-1">
                            Bansilal Vithaldas Darbar Degree College, Vijayapura (Rani Channamma University, Belagavi)
                          </p>
                        </div>
                        <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-white/[0.03] border border-gray-100 dark:border-white/[0.06]">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-bold text-sm text-gray-900 dark:text-white">
                              Pre-University Course (PUC) — Science
                            </span>
                            <span className="font-mono text-xs font-semibold text-amber-600 dark:text-amber-400">
                              2021 – 2023 · 74.5%
                            </span>
                          </div>
                          <p className="text-xs text-gray-600 dark:text-zinc-400 mt-1">
                            SB Arts &amp; KCP Science College, Vijayapura
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Experience */}
                    <div>
                      <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-3 flex items-center gap-1.5">
                        <Briefcase className="w-3.5 h-3.5" />
                        <span>Experience &amp; Applied AI</span>
                      </h4>
                      <div className="space-y-3">
                        <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-white/[0.03] border border-gray-100 dark:border-white/[0.06]">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-bold text-sm text-gray-900 dark:text-white">
                              AI/ML &amp; Edge Intelligence Architect — NeuralEye 3D
                            </span>
                            <span className="font-mono text-xs text-gray-500 dark:text-zinc-400">
                              Nov 2026 – Present
                            </span>
                          </div>
                          <p className="text-xs text-gray-600 dark:text-zinc-400 mt-1 leading-relaxed">
                            Architected dual-engine YOLOv11 + ONNX Runtime Web + WebGPU/WASM + Python FastAPI platform achieving 35+ FPS at sub-30ms latency.
                          </p>
                        </div>
                        <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-white/[0.03] border border-gray-100 dark:border-white/[0.06]">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-bold text-sm text-gray-900 dark:text-white">
                              Java Full Stack Intern — MTD, Mysuru
                            </span>
                            <span className="font-mono text-xs text-gray-500 dark:text-zinc-400">
                              Jan 2026 – Feb 2026
                            </span>
                          </div>
                          <p className="text-xs text-gray-600 dark:text-zinc-400 mt-1 leading-relaxed">
                            Engineered EduFlow Student Enrollment System modules with React.js, Spring Boot, RESTful APIs, and MongoDB.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Key Projects */}
                    <div>
                      <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-3 flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5" />
                        <span>Featured Projects ({projects.length})</span>
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {projects.map((p) => (
                          <div
                            key={p.id}
                            className="p-3 rounded-xl bg-gray-50 dark:bg-white/[0.03] border border-gray-100 dark:border-white/[0.06]"
                          >
                            <div className="font-semibold text-xs sm:text-sm text-gray-900 dark:text-white line-clamp-1">
                              {p.title}
                            </div>
                            <p className="text-[11px] text-gray-600 dark:text-zinc-400 mt-1 line-clamp-2">
                              {p.description}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Technical Skills */}
                    <div>
                      <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-3 flex items-center gap-1.5">
                        <Code2 className="w-3.5 h-3.5" />
                        <span>Core Technical Stack</span>
                      </h4>
                      <div className="space-y-2 text-xs">
                        {skillGroups.map((grp) => (
                          <div key={grp.category} className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-2">
                            <span className="font-bold text-gray-900 dark:text-white min-w-[105px]">
                              {grp.category}:
                            </span>
                            <span className="text-gray-600 dark:text-zinc-300">
                              {grp.items.join(" · ")}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Certifications */}
                    <div>
                      <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-2.5 flex items-center gap-1.5">
                        <Award className="w-3.5 h-3.5" />
                        <span>Verified Certifications ({certifications.length})</span>
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-gray-700 dark:text-zinc-300">
                        {certifications.map((c) => (
                          <div key={c.id} className="flex items-start gap-1.5">
                            <span className="text-amber-500 font-bold">•</span>
                            <span>
                              <strong className="font-semibold text-gray-900 dark:text-white">{c.title}</strong> — {c.issuer}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
