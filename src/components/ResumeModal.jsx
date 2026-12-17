import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";
import pdfWorkerUrl from "pdfjs-dist/legacy/build/pdf.worker.min.mjs?url";
import {
  Award,
  Briefcase,
  Code2,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Globe,
  GraduationCap,
  Layers,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { usePortfolio } from "../context/PortfolioContext";
import {
  projects as fallbackProjects,
  skills as fallbackSkills,
  certifications as fallbackCertifications,
} from "../data/portfolioData";

if (typeof window !== "undefined") {
  pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
}

/**
 * Renders every page of a PDF onto responsive high-DPI canvases so it displays
 * crisply across all mobile, tablet, simulator, and desktop browsers without iframe blocks.
 */
function PdfCanvasViewer({ url, zoom = 1, onSwitchToSummary }) {
  const wrapperRef = useRef(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const [numPages, setNumPages] = useState(0);
  const [status, setStatus] = useState("loading"); // 'loading' | 'ready' | 'error'
  const [pageMeta, setPageMeta] = useState([]);
  const canvasRefs = useRef([]);
  const pdfDocRef = useRef(null);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;

    const update = () => {
      if (el.clientWidth > 0) {
        setContainerWidth((prev) =>
          Math.abs(prev - el.clientWidth) > 16 ? el.clientWidth : prev
        );
      }
    };
    update();

    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Load PDF document via standard fetch + Uint8Array so range/plugin blockers cannot fail
  useEffect(() => {
    let cancelled = false;
    let activeTask = null;
    setStatus("loading");
    setNumPages(0);

    const loadPdf = async () => {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const buffer = await response.arrayBuffer();
      if (cancelled) return;

      activeTask = pdfjsLib.getDocument({
        data: new Uint8Array(buffer),
        useWorkerFetch: false,
      });
      const pdf = await activeTask.promise;
      if (cancelled) {
        if (typeof activeTask?.destroy === "function") {
          Promise.resolve(activeTask.destroy()).catch(() => {});
        }
        return;
      }
      pdfDocRef.current = pdf;
      setNumPages(pdf.numPages);
      setStatus("ready");
    };

    loadPdf().catch(() => {
      if (!cancelled) {
        setStatus("error");
      }
    });

    return () => {
      cancelled = true;
      try {
        if (activeTask && typeof activeTask.destroy === "function") {
          Promise.resolve(activeTask.destroy()).catch(() => {});
        } else if (pdfDocRef.current?.loadingTask && typeof pdfDocRef.current.loadingTask.destroy === "function") {
          Promise.resolve(pdfDocRef.current.loadingTask.destroy()).catch(() => {});
        } else if (pdfDocRef.current && typeof pdfDocRef.current.destroy === "function") {
          Promise.resolve(pdfDocRef.current.destroy()).catch(() => {});
        }
      } catch {
        // ignore cleanup errors on unmount
      }
      pdfDocRef.current = null;
    };
  }, [url]);

  // Render pages once at high-DPI backing resolution (>= 1440px wide) so zoomed mobile views stay sharp with zero lag
  useEffect(() => {
    const pdf = pdfDocRef.current;
    if (!pdf || status !== "ready" || numPages === 0 || containerWidth === 0) return;

    let cancelled = false;
    const activeTasks = [];

    const renderPages = async () => {
      const targetCssWidth = Math.min(containerWidth - 24, 840);
      if (targetCssWidth <= 100) return;

      const dpr = Math.max(window.devicePixelRatio || 1, 2.5);
      const backingWidth = Math.min(Math.max(targetCssWidth * dpr, 1440), 1920);
      const nextMeta = [];

      for (let pageNum = 1; pageNum <= numPages; pageNum += 1) {
        if (cancelled) return;
        const canvas = canvasRefs.current[pageNum - 1];
        if (!canvas) continue;

        const page = await pdf.getPage(pageNum);
        if (cancelled) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const cssScale = targetCssWidth / baseViewport.width;
        const cssViewport = page.getViewport({ scale: cssScale });
        const backingScale = backingWidth / baseViewport.width;
        const pixelViewport = page.getViewport({ scale: backingScale });

        canvas.width = Math.floor(pixelViewport.width);
        canvas.height = Math.floor(pixelViewport.height);
        nextMeta[pageNum - 1] = {
          baseW: Math.floor(cssViewport.width),
          baseH: Math.floor(cssViewport.height),
        };

        const ctx = canvas.getContext("2d", { alpha: false });
        if (!ctx) continue;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";

        const renderTask = page.render({
          canvasContext: ctx,
          viewport: pixelViewport,
        });
        activeTasks.push(renderTask);

        try {
          await renderTask.promise;
        } catch (err) {
          if (err?.name !== "RenderingCancelledException") {
            throw err;
          }
        }
      }

      if (!cancelled) {
        setPageMeta(nextMeta);
      }
    };

    renderPages().catch(() => {
      if (!cancelled) setStatus("error");
    });

    return () => {
      cancelled = true;
      activeTasks.forEach((task) => {
        try {
          task.cancel();
        } catch {
          // ignore already finished render
        }
      });
    };
  }, [status, numPages, containerWidth]);

  return (
    <div ref={wrapperRef} className="w-full min-h-full overflow-x-auto px-3 py-4 sm:py-6 flex flex-col gap-4">
      {status === "loading" && (
        <div className="mx-auto flex flex-col items-center justify-center py-24 gap-3">
          <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-mono text-gray-500 dark:text-zinc-400">
            Rendering resume PDF…
          </p>
        </div>
      )}

      {status === "error" && (
        <div className="mx-auto max-w-md w-full my-12 p-6 rounded-2xl bg-white dark:bg-[#111420] border border-gray-200 dark:border-white/10 text-center space-y-3 shadow-sm">
          <FileText className="w-9 h-9 text-amber-500 mx-auto" />
          <h3 className="font-display font-bold text-base text-gray-900 dark:text-white">
            PDF preview unavailable
          </h3>
          <p className="text-xs text-gray-600 dark:text-zinc-400 leading-relaxed">
            You can inspect the formatted resume right here or download the original PDF file directly.
          </p>
          <div className="flex items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={onSwitchToSummary}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-amber-500 text-white hover:bg-amber-600 cursor-pointer"
            >
              Open Quick View
            </button>
            <a
              href={url}
              download="Chandrakant_Resume.pdf"
              className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-gray-200 dark:border-white/10 text-gray-700 dark:text-zinc-200"
            >
              Download PDF
            </a>
          </div>
        </div>
      )}

      {status === "ready" &&
        Array.from({ length: numPages }, (_, idx) => {
          const meta = pageMeta[idx];
          const displayW = meta ? Math.round(meta.baseW * zoom) : undefined;
          const displayH = meta ? Math.round(meta.baseH * zoom) : undefined;
          return (
            <div
              key={idx}
              className="mx-auto shrink-0 rounded-xl overflow-hidden bg-white border border-gray-200/80 dark:border-white/10 shadow-md transition-[width] duration-150 ease-out"
              style={displayW ? { width: displayW } : undefined}
            >
              <canvas
                ref={(el) => {
                  canvasRefs.current[idx] = el;
                }}
                className="block w-full"
                style={displayW && displayH ? { width: displayW, height: displayH } : undefined}
              />
              <div className="px-3 py-1.5 bg-gray-50 border-t border-gray-100 text-[10px] font-mono text-gray-400 text-right">
                Page {idx + 1} of {numPages}
              </div>
            </div>
          );
        })}
    </div>
  );
}

/**
 * Responsive in-page Resume Preview Modal rendered via a document.body portal
 * so it sits cleanly above the AI Chatbot and navigation controls on all devices.
 */
export default function ResumeModal({ isOpen, onClose, resumeUrl = "/Chandrakant_Resume.pdf" }) {
  const portfolio = usePortfolio();
  const personalInfo = portfolio?.personalInfo || {};
  const projects = portfolio?.projects || fallbackProjects;
  const skills = portfolio?.skills || fallbackSkills;
  const certifications = portfolio?.certifications || fallbackCertifications;

  const [viewMode, setViewMode] = useState("pdf");
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    if (isOpen) {
      setViewMode("pdf");
      setZoom(1);
    }
  }, [isOpen]);

  const zoomOut = () => setZoom((z) => Math.max(1, Number((z - 0.35).toFixed(2))));
  const zoomIn = () => setZoom((z) => Math.min(2.05, Number((z + 0.35).toFixed(2))));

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
    const pick = (cat, limit = 8) =>
      skills
        .filter((s) => s.category === cat)
        .slice(0, limit)
        .map((s) => s.name);

    return [
      {
        category: "AI & LLM Integration",
        items: ["OpenAI API", "Prompt Engineering", "YOLOv11", "PyTorch", "ONNX Runtime Web", "Computer Vision", "SAHI", "WebGPU / WASM"],
      },
      {
        category: "Frontend & Product UI",
        items: pick("Frontend", 7),
      },
      {
        category: "Backend, APIs & Security",
        items: ["Python FastAPI", "Node.js", "Express.js", "Java Spring Boot", "PHP / Laravel", "RESTful APIs", "RBAC & JWT", "Rate Limiting & CSP"],
      },
      {
        category: "Databases & Cloud",
        items: ["MySQL", "MongoDB", "Supabase (PostgreSQL)", "Docker", "Vercel", "Render", "Netlify", "Git & CI/CD"],
      },
      {
        category: "Data, BI & Office Suite",
        items: ["Power BI (Data Analytics)", "MS Excel (Pivot & Formulas)", "Google Workspace (Sheets/Docs)", "MS Word", "MS PowerPoint", "Data Reporting", "Postman", "VS Code"],
      },
    ];
  }, [skills]);

  const capabilities = useMemo(
    () => [
      {
        icon: Sparkles,
        title: "AI & LLM Workflow Integration",
        desc: "Embed OpenAI/LLM automation, intelligent assistants, and real-time computer vision directly into web products to cut manual workflows.",
      },
      {
        icon: Globe,
        title: "End-to-End SaaS & Web Platforms",
        desc: "Ship responsive React/Next.js frontends paired with FastAPI, Node.js, or Spring Boot backends built for global production traffic.",
      },
      {
        icon: ShieldCheck,
        title: "Secure APIs & Data Systems",
        desc: "Design normalized SQL/NoSQL schemas, role-based access control (RBAC), authentication, and hardened REST APIs.",
      },
      {
        icon: Layers,
        title: "Performance & Growth Engineering",
        desc: "Deliver sub-second page loads, technical SEO, clean architecture, and reliable cloud deployments on Vercel, Render & Docker.",
      },
    ],
    []
  );

  const resolvedUrl = personalInfo.resumeUrl || resumeUrl || "/Chandrakant_Resume.pdf";
  const email = personalInfo.email || "chandrakant150805@gmail.com";
  const phone = personalInfo.phone || "+91 9373817433";
  const location = personalInfo.location || "Vijayapura, Karnataka, India";

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-[99999] flex items-center justify-center bg-slate-950/75 dark:bg-black/85 backdrop-blur-sm p-2.5 sm:p-5"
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
            {/* Top Toolbar (order utilities keep Close pinned top-right on mobile and Zoom inside header, zero overlap over PDF) */}
            <div className="px-3.5 sm:px-6 py-3 sm:py-3.5 border-b border-gray-200/80 dark:border-white/[0.08] bg-gray-50/90 dark:bg-[#111420] shrink-0 flex flex-wrap items-center justify-between gap-2.5">
              {/* Row 1 Left: Title */}
              <div className="order-1 flex items-center gap-2.5 min-w-0 flex-1 md:flex-initial">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-yellow-500 text-white flex items-center justify-center shrink-0 shadow-sm shadow-amber-500/25">
                  <FileText className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-display text-sm sm:text-base font-bold text-gray-900 dark:text-white truncate leading-tight">
                    Chandrakant_Resume.pdf
                  </h2>
                  <p className="text-[11px] font-mono text-gray-500 dark:text-zinc-400 truncate">
                    BCA (7.94 CGPA) · AI/ML &amp; Full-Stack
                  </p>
                </div>
              </div>

              {/* Row 1 Right (Desktop rightmost): Open Tab, Download & Close */}
              <div className="order-2 md:order-3 flex items-center gap-1.5 sm:gap-2 shrink-0">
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
                  download="Chandrakant_Resume.pdf"
                  className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white shadow-sm shadow-amber-500/25 transition-all"
                  title="Download Chandrakant_Resume.pdf"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden min-[380px]:inline">Download</span>
                  <span className="hidden sm:inline">PDF</span>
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

              {/* Row 2 on Mobile / Center on Desktop: View Switch + Non-overlapping Zoom Badge */}
              <div className="order-3 md:order-2 flex items-center justify-between md:justify-end gap-2 w-full md:w-auto md:ml-auto pt-2 md:pt-0 border-t md:border-t-0 border-gray-200/70 dark:border-white/[0.06]">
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

                {viewMode === "pdf" && (
                  <div className="inline-flex items-center gap-0.5 p-0.5 rounded-xl bg-white dark:bg-[#161a29] border border-gray-200 dark:border-white/10 shadow-2xs">
                    <button
                      type="button"
                      onClick={zoomOut}
                      disabled={zoom <= 1}
                      aria-label="Zoom out PDF"
                      className="p-1.5 rounded-lg text-gray-600 dark:text-zinc-300 hover:bg-amber-50 dark:hover:bg-white/10 disabled:opacity-35 cursor-pointer disabled:cursor-default transition-colors"
                    >
                      <ZoomOut className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setZoom(1)}
                      className="px-2 py-0.5 text-[11px] font-mono font-bold text-gray-700 dark:text-zinc-200 hover:text-amber-600 dark:hover:text-amber-400 cursor-pointer"
                      title="Reset zoom to Fit Width"
                    >
                      {zoom === 1 ? "Fit" : `${Math.round(zoom * 100)}%`}
                    </button>
                    <button
                      type="button"
                      onClick={zoomIn}
                      disabled={zoom >= 2.05}
                      aria-label="Zoom in PDF"
                      className="p-1.5 rounded-lg text-gray-600 dark:text-zinc-300 hover:bg-amber-50 dark:hover:bg-white/10 disabled:opacity-35 cursor-pointer disabled:cursor-default transition-colors"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Content Area */}
            <div className="relative flex-1 min-h-0 overflow-y-auto bg-gray-100/80 dark:bg-[#080a10]">
              {viewMode === "pdf" ? (
                <PdfCanvasViewer
                  url={resolvedUrl}
                  zoom={zoom}
                  onSwitchToSummary={() => setViewMode("summary")}
                />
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
                            Full-Stack Software Engineer &amp; Applied AI Integration Specialist
                          </p>
                        </div>
                        <span className="self-start sm:self-auto px-3 py-1 rounded-full text-[11px] font-mono font-bold bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300 inline-flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          <span>Global Remote · Full-Time</span>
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
                          <span>{location} (IST · Remote Worldwide)</span>
                        </span>
                      </div>
                    </div>

                    {/* Executive Profile Summary */}
                    <div>
                      <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-2">
                        Executive Summary
                      </h4>
                      <p className="text-xs sm:text-sm leading-relaxed text-gray-700 dark:text-zinc-300">
                        Full-Stack Software Engineer and Applied AI Builder (BCA, 7.94 CGPA) experienced in taking products
                        from architecture to live production. Combines modern React/Next.js interfaces, Python FastAPI &amp;
                        Java Spring Boot APIs, and practical AI integration (OpenAI workflows, browser/cloud computer vision)
                        to help startups and engineering teams ship reliable, scalable systems quickly.
                      </p>
                    </div>

                    {/* Core Capabilities & Engineering Value */}
                    <div>
                      <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-3 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Core Engineering Capabilities</span>
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {capabilities.map((cap) => {
                          const CapIcon = cap.icon;
                          return (
                            <div
                              key={cap.title}
                              className="p-3.5 rounded-xl bg-amber-50/40 dark:bg-amber-500/[0.05] border border-amber-200/60 dark:border-amber-500/20"
                            >
                              <div className="flex items-center gap-2 font-bold text-xs sm:text-sm text-gray-900 dark:text-white">
                                <CapIcon className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                                <span>{cap.title}</span>
                              </div>
                              <p className="text-[11px] sm:text-xs text-gray-600 dark:text-zinc-400 mt-1.5 leading-relaxed">
                                {cap.desc}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Key Production Projects */}
                    <div>
                      <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-3 flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5" />
                        <span>Shipped Systems &amp; Case Studies ({projects.length})</span>
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {projects.map((p) => (
                          <div
                            key={p.id}
                            className="p-3 rounded-xl bg-gray-50 dark:bg-white/[0.03] border border-gray-100 dark:border-white/[0.06] flex flex-col justify-between gap-2"
                          >
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <span className="font-semibold text-xs sm:text-sm text-gray-900 dark:text-white line-clamp-1">
                                  {p.title}
                                </span>
                                {p.demoUrl && p.demoUrl !== "#" && (
                                  <a
                                    href={p.demoUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-amber-600 dark:text-amber-400 hover:underline shrink-0"
                                    title={`Open ${p.title}`}
                                  >
                                    <ExternalLink className="w-3.5 h-3.5" />
                                  </a>
                                )}
                              </div>
                              <p className="text-[11px] text-gray-600 dark:text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
                                {p.description}
                              </p>
                            </div>
                            <div className="flex flex-wrap gap-1">
                              {(p.technologies || []).slice(0, 4).map((tech) => (
                                <span
                                  key={tech}
                                  className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-white dark:bg-white/[0.05] border border-gray-200/70 dark:border-white/10 text-gray-600 dark:text-zinc-300"
                                >
                                  {tech}
                                </span>
                              ))}
                            </div>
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
                            <span className="font-bold text-gray-900 dark:text-white sm:min-w-[180px] shrink-0">
                              {grp.category}:
                            </span>
                            <span className="text-gray-600 dark:text-zinc-300">
                              {grp.items.join(" · ")}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Experience & Education */}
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

                    {/* Education */}
                    <div>
                      <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-3 flex items-center gap-1.5">
                        <GraduationCap className="w-3.5 h-3.5" />
                        <span>Education</span>
                      </h4>
                      <div className="space-y-2.5">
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

                    {/* Certifications & Collaboration */}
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

                    {/* Collaboration Footer */}
                    <div className="pt-4 border-t border-gray-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-gray-500 dark:text-zinc-400">
                      <span>Languages: English · Hindi · Marathi · Kannada</span>
                      <span>Remote Async · Agile Sprints · Direct Engineering Delivery</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
