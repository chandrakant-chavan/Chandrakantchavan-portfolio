import React, { Suspense, lazy, useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import Sparkles from './Sparkles';
import Typewriter from './Typewriter';
import CountUp from './CountUp';
import useIsMobile from '../hooks/useIsMobile';
import { usePortfolio } from '../context/PortfolioContext';
import {
  Code2,
  Layers,
  ChevronRight,
  FileText
} from 'lucide-react';

const ResumeModal = lazy(() => import('./ResumeModal'));

export default function Hero() {
  const isMobile = useIsMobile();
  const portfolio = usePortfolio();
  const showHeroBadges = portfolio?.showHeroBadges ?? false;
  const [resumeOpen, setResumeOpen] = useState(false);
  const [hasOpenedResume, setHasOpenedResume] = useState(false);
  const handleCloseResume = useCallback(() => setResumeOpen(false), []);

  const personalInfo = portfolio?.personalInfo || {
    name: "CHANDRAKANT",
    lastName: "CHAVAN",
    statusText: "Available for freelance & full-time",
    bio: "AI/ML-focused Software Developer and BCA Graduate (2026) with hands-on experience in full-stack development and real-time computer vision applications. Experienced in building Edge AI solutions using YOLOv11, PyTorch, ONNX Runtime Web and FastAPI, with expertise in Python, React.js, Java, and modern backend technologies. Skilled in real-time object detection, browser-based AI inference, RESTful API development, database integration, and responsive web application development.",
    profileImage: "/profile.webp",
    resumeUrl: "/Chandrakant_Resume.pdf",
    typewriterTexts: [
      "AI/ML Engineer",
      "Full-Stack Developer",
      "UI/UX Designer",
      "Creative Developer",
      "Problem Solver"
    ],
    stats: [
      { number: "6+", label: "Deployed Projects", color: "#f59e0b" },
      { number: "2", label: "Internships Completed", color: "#8b5cf6" },
      { number: "BCA", label: "Graduate 2023–2026", color: "#059669" },
      { number: "8+", label: "Certifications", color: "#f97316" }
    ]
  };

  const heroContent = (
    <section className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center pt-16 sm:pt-20 md:pt-24 lg:pt-28 pb-10 sm:pb-14 md:pb-16 overflow-x-hidden max-w-[100vw] bg-gradient-to-br from-white via-amber-50/30 to-gray-50 dark:from-[#07080d] dark:via-[#0d0b14] dark:to-[#07080d] transition-colors duration-300" style={{ overflowX: "clip", contain: "paint" }}>
      {/* Background patterns and glowing orbs */}
      <div className="absolute inset-0 w-full h-full pointer-events-none">
        <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.06]">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(rgba(245, 158, 11, 0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(245, 158, 11, 0.3) 1px, transparent 1px)",
              backgroundSize: "80px 80px"
            }}
          />
        </div>

        {!isMobile && (
          <>
            <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-amber-200/30 dark:bg-amber-500/10 rounded-full blur-[120px] hidden md:block animate-pulse-orb pointer-events-none" />
            <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-yellow-200/30 dark:bg-yellow-500/10 rounded-full blur-[120px] hidden md:block animate-pulse-orb-delayed pointer-events-none" />
          </>
        )}
      </div>

      {/* Main Grid */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-8 lg:gap-12 items-center lg:items-end">
        {/* Profile Image (Right on desktop, top on mobile) */}
        <div className="flex justify-center items-end relative order-1 lg:order-2 py-2 sm:py-4 lg:py-0 pb-1 sm:pb-2.5 lg:pb-3 w-full">
          <div className="relative flex items-end justify-center transition-all duration-500 w-full max-w-[190px] min-[380px]:max-w-[215px] sm:max-w-[300px] md:max-w-[370px] lg:max-w-[420px] xl:max-w-[450px] sm:-translate-y-2 lg:-translate-y-2.5">
            {/* Glowing blur under profile */}
            <div
              aria-hidden="true"
              className="absolute w-[92%] h-[92%] bg-gradient-to-tr from-amber-400/30 via-yellow-300/25 to-orange-300/20 dark:from-amber-500/25 dark:via-yellow-500/15 dark:to-orange-500/10 rounded-full blur-2xl sm:blur-3xl pointer-events-none -z-10 animate-pulse-orb"
            />

            {/* Float badges (Controllable via Atmospheric FX dropdown) */}
            {showHeroBadges && (
              <>
                {/* Float badge 1 */}
                <div className="absolute -top-1 sm:top-1 md:top-0 lg:top-4 -left-4 sm:-left-9 md:-left-11 lg:-left-9 z-20 hidden min-[440px]:flex items-center gap-2 bg-white/95 dark:bg-[#111420]/90 backdrop-blur-md px-3 sm:px-4 py-1.5 sm:py-2 rounded-2xl border border-amber-200/70 dark:border-amber-500/30 shadow-[-2px_-2px_6px_rgba(255,255,255,1),2px_4px_12px_rgba(0,0,0,0.06)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.45)] animate-hero-float-1">
                  <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-amber-500 to-yellow-500 flex items-center justify-center text-white shadow-sm">
                    <Code2 size={13} />
                  </div>
                  <div className="flex flex-col text-left">
                    <span className="text-[10px] text-gray-600 dark:text-zinc-400 font-medium leading-none">Engineering</span>
                    <span className="text-xs font-bold text-gray-800 dark:text-zinc-100 font-display">Full-Stack &amp; AI</span>
                  </div>
                </div>

                {/* Float badge 2 */}
                <div className="absolute bottom-6 sm:bottom-4 md:bottom-4 lg:bottom-12 -right-3 sm:-right-10 md:-right-16 lg:-right-8 z-20 hidden min-[440px]:flex items-center gap-2 bg-white/95 dark:bg-[#111420]/90 backdrop-blur-md px-3 sm:px-4 py-1.5 sm:py-2 rounded-2xl border border-amber-200/70 dark:border-amber-500/30 shadow-[-2px_-2px_6px_rgba(255,255,255,1),2px_4px_12px_rgba(0,0,0,0.06)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.45)] animate-hero-float-2">
                  <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-yellow-500 to-amber-600 flex items-center justify-center text-white shadow-sm">
                    <Layers size={13} />
                  </div>
                  <div className="flex flex-col text-left">
                    <span className="text-[10px] text-gray-600 dark:text-zinc-400 font-medium leading-none">Track Record</span>
                    <span className="text-xs font-bold text-gray-800 dark:text-zinc-100 font-display">
                      {personalInfo.stats?.[0]?.number || "4+"} Production Projects
                    </span>
                  </div>
                </div>
              </>
            )}

            {/* Profile Image Picture Element */}
            <picture>
              <source type="image/webp" srcSet={personalInfo.profileImage || "/profile.webp"} />
              <img
                src={personalInfo.profileImage || "/profile.webp"}
                alt="Chandrakant Chavan (c_4_crazyboy) — AI/ML Engineer & Full-Stack Software Developer Portfolio, Karnataka, India"
                loading="eager"
                fetchPriority="high"
                decoding="sync"
                width="1223"
                height="1920"
                className="relative z-10 select-none w-full max-w-[190px] min-[380px]:max-w-[215px] sm:max-w-[300px] md:max-w-[370px] lg:max-w-[420px] xl:max-w-[450px] transition-transform duration-500 hover:scale-[1.02] cursor-pointer"
                style={{
                  height: "auto",
                  aspectRatio: "var(--hero-profile-ratio, 1223 / 1920)",
                  borderRadius: "var(--hero-profile-radius, 28px)",
                  maxWidth: "var(--hero-profile-size, 450px)",
                  filter: "drop-shadow(0 15px 25px rgba(245, 158, 11, 0.18)) drop-shadow(0 8px 16px rgba(0, 0, 0, 0.08))",
                  maskImage: "linear-gradient(to bottom, rgba(0,0,0,1) 91%, rgba(0,0,0,0) 100%)",
                  WebkitMaskImage: "linear-gradient(to bottom, rgba(0,0,0,1) 91%, rgba(0,0,0,0) 100%)",
                  transform: "translateZ(0)"
                }}
                onError={(e) => {
                  if (!e.currentTarget.dataset.fallback) {
                    e.currentTarget.dataset.fallback = 'true';
                    e.currentTarget.src = "/profile.png";
                  }
                }}
              />
            </picture>
          </div>
        </div>

        {/* Text & CTAs (Left on desktop) */}
        <div className="text-center lg:text-left order-2 lg:order-1 space-y-3 sm:space-y-4 md:space-y-5 py-1 sm:py-2 lg:py-4 relative">
          {/* Status pill */}
          <div className="inline-flex items-center gap-2 bg-white/95 dark:bg-[#111420]/90 backdrop-blur-md border border-amber-200/70 dark:border-amber-500/30 rounded-full px-4 sm:px-5 py-1.5 sm:py-2 shadow-[-2px_-2px_6px_rgba(255,255,255,1),2px_3px_8px_rgba(0,0,0,0.05)] dark:shadow-[0_4px_16px_rgba(0,0,0,0.4)] hover:shadow-md transition-all group cursor-default">
            <span className="relative flex h-2.5 w-2.5 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
            </span>
            <span className="text-xs sm:text-sm text-gray-700 dark:text-zinc-200 font-semibold tracking-tight">
              {personalInfo.statusText || "Available for freelance & full-time"}
            </span>
          </div>

          {/* Heading (Bold single-line on mobile matching reference proportion, stacked giant typography on desktop) */}
          <div className="relative z-10 w-full mt-1 sm:mt-[clamp(0.85rem,1.8vw,1.35rem)]">
            <h1
              className="-mx-1 sm:mx-0 font-black text-center lg:text-left font-display uppercase select-none flex flex-nowrap items-baseline justify-center gap-1.5 sm:block"
              style={{
                lineHeight: 1
              }}
            >
              <span className="inline sm:block text-gray-950 dark:text-white font-black whitespace-nowrap transition-colors duration-300 [font-size:clamp(1.56rem,6.7vw,2.35rem)] sm:[font-size:clamp(2.45rem,6.2vw,6.2rem)] leading-[1.02] sm:leading-[0.9] tracking-[-0.035em]">
                {personalInfo.name || "CHANDRAKANT"}
              </span>{" "}
              <span
                className="inline sm:block font-black text-transparent bg-clip-text whitespace-nowrap [font-size:clamp(1.56rem,6.7vw,2.35rem)] sm:[font-size:clamp(3.1rem,8.4vw,8.0rem)] leading-[1.02] sm:leading-[0.9] tracking-[-0.035em] sm:mt-[clamp(0.85rem,1.8vw,1.35rem)]"
                style={{
                  background: "linear-gradient(90deg, #d97706 0%, #f59e0b 22%, #eab308 50%, #f59e0b 78%, #d97706 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent"
                }}
              >
                {personalInfo.lastName || "CHAVAN"}
              </span>
            </h1>
          </div>

          {/* Typewriter role line */}
          <div className="text-base min-[380px]:text-lg sm:text-2xl md:text-3xl lg:text-4xl h-8 sm:h-12 md:h-14 lg:h-16 flex justify-center lg:justify-start items-center leading-none mt-1 sm:mt-[clamp(0.85rem,1.8vw,1.35rem)]">
            <span className="text-gray-600 dark:text-zinc-400 mr-2 font-light">Digital</span>
            <Typewriter
              texts={personalInfo.typewriterTexts || [
                "AI/ML Engineer",
                "Full-Stack Developer",
                "UI/UX Designer",
                "Creative Developer",
                "Problem Solver"
              ]}
              className="font-display font-bold bg-gradient-to-r from-amber-600 to-yellow-600 dark:from-amber-400 dark:to-yellow-400 bg-clip-text text-transparent"
              speed={100}
              delay={2000}
            />
          </div>

          {/* Bio text */}
          <p className="text-xs min-[380px]:text-sm sm:text-base lg:text-xl text-gray-700 dark:text-zinc-300 max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal px-1 sm:px-0">
            BCA graduate specializing in{" "}
            <span className="text-amber-600 dark:text-amber-400 font-semibold">
              full-stack development
            </span>{" "}
            and{" "}
            <span className="text-yellow-600 dark:text-yellow-400 font-semibold">
              AI/ML integration
            </span>
            . Proven expertise building{" "}
            <span className="font-mono text-[11px] min-[380px]:text-xs sm:text-sm text-amber-700 dark:text-amber-300 bg-amber-50/90 dark:bg-amber-500/10 border border-amber-200/60 dark:border-amber-500/30 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-md font-semibold inline-block my-0.5 shadow-sm">
              scalable web applications
            </span>{" "}
            with React, Node.js, and Flask, backed by 2 internships and 6+ deployed projects.
          </p>

          {/* Action buttons (Exactly matching Image 4) */}
          <div className="flex flex-col min-[400px]:flex-row gap-3 sm:gap-4 justify-center lg:justify-start pt-2">
            <button
              onClick={() => {
                const elem = document.getElementById("work");
                if (elem) {
                  const offset = 80;
                  const top = elem.getBoundingClientRect().top + window.scrollY - offset;
                  window.scrollTo({ top, behavior: "smooth" });
                }
              }}
              className="shimmer-hover-trigger overflow-hidden group relative px-5 min-[380px]:px-6 sm:px-8 py-3 sm:py-3.5 md:py-4 bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-500 text-white rounded-xl sm:rounded-2xl font-bold font-display tracking-tight text-xs min-[380px]:text-sm sm:text-base flex items-center justify-center gap-2 sm:gap-3 hover:from-amber-600 hover:to-yellow-600 hover:scale-[1.03] active:scale-[0.96] transition-all duration-300 shadow-lg shadow-amber-500/30 hover:shadow-xl hover:shadow-amber-500/45 cursor-pointer w-full min-[400px]:w-auto"
            >
              <span>View My Work</span>
              <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              type="button"
              onClick={() => {
                setHasOpenedResume(true);
                setResumeOpen(true);
              }}
              className="group px-5 min-[380px]:px-6 sm:px-8 py-3 sm:py-3.5 md:py-4 border-2 border-gray-200/80 dark:border-white/15 bg-white/95 dark:bg-[#111420]/90 backdrop-blur-sm text-gray-900 dark:text-zinc-100 rounded-xl sm:rounded-2xl font-bold font-display tracking-tight text-xs min-[380px]:text-sm sm:text-base flex items-center justify-center gap-2 sm:gap-3 hover:border-amber-400 dark:hover:border-amber-400/60 hover:bg-white dark:hover:bg-[#161a29] hover:text-amber-600 dark:hover:text-amber-400 hover:scale-[1.03] active:scale-[0.96] shadow-sm dark:shadow-[0_4px_16px_rgba(0,0,0,0.35)] hover:shadow-md transition-all duration-300 cursor-pointer w-full min-[400px]:w-auto"
            >
              <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500 group-hover:scale-110 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-all" />
              <span>Resume</span>
            </button>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 lg:gap-4 pt-3 sm:pt-4">
            {(personalInfo.stats || [
              { number: "6+", label: "Deployed Projects" },
              { number: "2", label: "Internships Completed" },
              { number: "BCA", label: "Graduate 2023–2026" },
              { number: "8+", label: "Certifications" }
            ]).map((stat, sIdx) => (
              <motion.div
                key={stat.label || sIdx}
                initial={{ opacity: 0, scale: 0.9, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.15 + sIdx * 0.07 }}
                className="shimmer-hover-trigger group relative p-2.5 min-[380px]:p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-white/95 dark:bg-[#111420]/90 border border-gray-100 dark:border-white/[0.08] shadow-[-3px_-3px_8px_rgba(255,255,255,1),3px_4px_12px_rgba(0,0,0,0.04)] dark:shadow-[0_6px_20px_rgba(0,0,0,0.45)] hover:shadow-[-4px_-4px_12px_rgba(255,255,255,1),4px_8px_20px_rgba(245,158,11,0.12)] dark:hover:shadow-[0_10px_24px_rgba(245,158,11,0.14)] dark:hover:border-amber-500/35 hover:-translate-y-1 hover:scale-[1.02] transition-all duration-300 text-center lg:text-left overflow-hidden cursor-default before:absolute before:top-0 before:left-0 before:right-0 before:h-0.5 before:bg-gradient-to-r before:from-amber-400 before:to-yellow-500 before:scale-x-0 group-hover:before:scale-x-100 before:transition-transform before:duration-300"
              >
                <div className="text-xl min-[380px]:text-2xl sm:text-3xl md:text-3xl font-black bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-600 dark:from-amber-400 dark:via-amber-300 dark:to-yellow-400 bg-clip-text text-transparent mb-0.5 sm:mb-1 font-display tracking-tight group-hover:scale-105 transition-transform duration-300 origin-left">
                  <CountUp value={stat.number} />
                </div>
                <div className="text-[10px] min-[380px]:text-[11px] sm:text-xs text-gray-600 dark:text-zinc-400 font-semibold leading-tight font-sans">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );

  const modalEl = (
    <Suspense fallback={null}>
      {hasOpenedResume && (
        <ResumeModal
          isOpen={resumeOpen}
          onClose={handleCloseResume}
          resumeUrl={personalInfo.resumeUrl || "/Chandrakant_Resume.pdf"}
          isMobile={isMobile}
        />
      )}
    </Suspense>
  );

  return isMobile ? (
    <>
      {heroContent}
      {modalEl}
    </>
  ) : (
    <>
      <Sparkles
        sparkColor="#f59e0b"
        sparkSize={12}
        sparkRadius={25}
        sparkCount={12}
        duration={600}
      >
        {heroContent}
      </Sparkles>
      {modalEl}
    </>
  );
}
