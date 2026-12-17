import React, { useState, useEffect, lazy, Suspense } from 'react';
import { MotionConfig } from 'framer-motion';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import BackToTop from './components/BackToTop';
import RainEffect from './components/RainEffect';
import SectionDivider from './components/SectionDivider';
import useIsMobile from './hooks/useIsMobile';
import { projects as initialProjects, certifications as initialCertifications } from './data/portfolioData';
import {
  User,
  Briefcase,
  Code,
  Award,
  Layers,
  Mail
} from 'lucide-react';

// Below-the-fold sections lazy loaded so Hero paints instantaneously
const AboutSection = lazy(() => import('./components/AboutSection'));
const ProjectShowcase = lazy(() => import('./components/ProjectShowcase'));
const SkillsVisualization = lazy(() => import('./components/SkillsVisualization'));
const CertificationsSection = lazy(() => import('./components/CertificationsSection'));
const ServicesSection = lazy(() => import('./components/ServicesSection'));
const ContactSection = lazy(() => import('./components/ContactSection'));
const Footer = lazy(() => import('./components/Footer'));

// Secondary background enhancements (Loaded with idle delay)
const MouseFollower = lazy(() => import('./components/MouseFollower'));
const ScrollProgress = lazy(() => import('./components/ScrollProgress'));
const InteractiveBackground = lazy(() => import('./components/InteractiveBackground'));
const ResumeChatbot = lazy(() => import('./components/ResumeChatbot'));

function SectionWrapper({ children, id, className = "" }) {
  return (
    <section id={id} className={`relative ${className}`}>
      {children}
    </section>
  );
}

function DelayedMount({ children, delay = 1000 }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      if ("requestIdleCallback" in window) {
        window.requestIdleCallback(() => setMounted(true), { timeout: 2000 });
      } else {
        setMounted(true);
      }
    }, delay);
    return () => clearTimeout(timer);
  }, [delay]);

  return mounted ? children : null;
}

const navDots = [
  { id: "about", icon: User, label: "About" },
  { id: "work", icon: Briefcase, label: "Work" },
  { id: "skills", icon: Code, label: "Skills" },
  { id: "certifications", icon: Award, label: "Certifications" },
  { id: "services", icon: Layers, label: "Services" },
  { id: "contact", icon: Mail, label: "Contact" }
];

export default function App() {
  const [activeSection, setActiveSection] = useState("about");
  const isMobile = useIsMobile();

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: "-20% 0px -60% 0px", threshold: 0 }
    );

    ["about", "work", "skills", "certifications", "services", "contact"].forEach((id) => {
      const elem = document.getElementById(id);
      if (elem) observer.observe(elem);
    });

    return () => observer.disconnect();
  }, []);

  // Prefetch lazy section chunks and batch-decode HD images calmly after Hero renders
  useEffect(() => {
    let cancelled = false;

    const loadBatch = async (urls, batchSize = 3) => {
      for (let i = 0; i < urls.length; i += batchSize) {
        if (cancelled) return;
        const chunk = urls.slice(i, i + batchSize);
        await Promise.all(
          chunk.map(
            (src) =>
              new Promise((resolve) => {
                const img = new Image();
                img.decoding = 'async';
                img.onload = () => {
                  if (typeof img.decode === 'function') {
                    img.decode().catch(() => {}).finally(resolve);
                  } else {
                    resolve();
                  }
                };
                img.onerror = resolve;
                img.src = src;
              })
          )
        );
      }
    };

    const warmUp = () => {
      if (cancelled) return;
      // Warm lazy component chunks in scroll order
      Promise.allSettled([
        import('./components/AboutSection'),
        import('./components/ProjectShowcase'),
        import('./components/SkillsVisualization'),
        import('./components/CertificationsSection'),
        import('./components/ServicesSection'),
        import('./components/ContactSection'),
        import('./components/Footer'),
      ]).catch(() => {});

      const urls = [
        ...initialProjects.map((p) => p.image),
        ...initialCertifications.map((c) => c.image),
      ].filter(Boolean);
      loadBatch(urls, 3);
    };

    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(warmUp, { timeout: 600 });
      return () => {
        cancelled = true;
        window.cancelIdleCallback(id);
      };
    }
    const timer = setTimeout(warmUp, 220);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  const scrollTo = (id) => {
    setActiveSection(id);
    const elem = document.getElementById(id);
    if (elem) {
      const offset = 80;
      const top = elem.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: "smooth" });
    }
  };

  return (
    <MotionConfig reducedMotion="user">
    <main className="min-h-screen bg-gray-50 dark:bg-[#07080d] text-gray-900 dark:text-zinc-100 overflow-x-hidden max-w-[100vw] relative transition-colors duration-300" style={{ overflowX: "clip" }}>
        {/* Desktop Visual Effects */}
      {!isMobile && (
        <>
          <DelayedMount delay={1500}>
            <Suspense fallback={null}>
              <MouseFollower />
            </Suspense>
          </DelayedMount>

          <DelayedMount delay={1500}>
            <Suspense fallback={null}>
              <ScrollProgress />
            </Suspense>
          </DelayedMount>

          <DelayedMount delay={2000}>
            <Suspense fallback={null}>
              <InteractiveBackground />
            </Suspense>
          </DelayedMount>
        </>
      )}

      {/* Atmospheric Rain & Floating Tech Atmosphere Header Badges */}
      <RainEffect />

      {/* Navigation Header */}
      <Navbar activeSection={activeSection} setActiveSection={setActiveSection} />

      {/* Hero Section */}
      <Hero />

      <SectionDivider variant="heroToAbout" />

      {/* About Section */}
      <SectionWrapper id="about" className="py-10 md:py-16 px-4 sm:px-6 bg-gray-50 dark:bg-[#07080d] relative transition-colors duration-300">
        <div className="max-w-7xl mx-auto">
          <Suspense fallback={<div className="min-h-[360px]" />}>
            <AboutSection />
          </Suspense>
        </div>
      </SectionWrapper>

      <SectionDivider variant="grayToWhite" flip />

      {/* Work / Production Portfolio Section */}
      <SectionWrapper id="work" className="py-10 md:py-16 px-4 sm:px-6 bg-white dark:bg-[#0b0d14] relative transition-colors duration-300">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-200/50 dark:border-amber-500/25 mb-3 uppercase tracking-wider font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              Production Portfolio
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold mb-4 md:mb-6 text-gray-900 dark:text-white">
              Featured{" "}
              <span className="bg-gradient-to-r from-amber-500 to-yellow-500 bg-clip-text text-transparent">
                Work
              </span>
            </h2>
            <p className="text-base sm:text-lg text-gray-600 dark:text-zinc-400 max-w-2xl mx-auto leading-relaxed">
              A curated selection of production-grade systems showcasing my expertise in web engineering, AI architectures, and interactive 3D experiences.
            </p>
          </div>
          <Suspense fallback={<div className="min-h-[320px]" />}>
            <ProjectShowcase />
          </Suspense>
        </div>
      </SectionWrapper>

      <SectionDivider variant="whiteToGray" />

      {/* Skills Section */}
      <SectionWrapper id="skills" className="py-10 md:py-16 px-4 sm:px-6 bg-gray-50 dark:bg-[#07080d] relative transition-colors duration-300">
        <div className="max-w-7xl mx-auto">
          <Suspense fallback={<div className="min-h-[320px]" />}>
            <SkillsVisualization />
          </Suspense>
        </div>
      </SectionWrapper>

      <SectionDivider variant="grayToWhite" flip />

      {/* Certifications Section */}
      <SectionWrapper id="certifications" className="py-10 md:py-16 px-4 sm:px-6 bg-white dark:bg-[#0b0d14] relative transition-colors duration-300">
        <div className="max-w-7xl mx-auto">
          <Suspense fallback={<div className="min-h-[320px]" />}>
            <CertificationsSection />
          </Suspense>
        </div>
      </SectionWrapper>

      <SectionDivider variant="whiteToGray" />

      {/* Services Section */}
      <SectionWrapper id="services" className="py-10 md:py-16 px-4 sm:px-6 bg-gray-50 dark:bg-[#07080d] relative transition-colors duration-300">
        <div className="max-w-7xl mx-auto">
          <Suspense fallback={<div className="min-h-[280px]" />}>
            <ServicesSection />
          </Suspense>
        </div>
      </SectionWrapper>

      <SectionDivider variant="grayToWhite" flip />

      {/* Contact Section */}
      <SectionWrapper id="contact" className="py-10 md:py-16 px-4 sm:px-6 bg-white dark:bg-[#0b0d14] relative transition-colors duration-300">
        <div className="max-w-5xl mx-auto">
          <Suspense fallback={<div className="min-h-[320px]" />}>
            <ContactSection />
          </Suspense>
        </div>
      </SectionWrapper>

      <SectionDivider variant="whiteToFooter" />

      {/* Floating Right Navigation Pill (Desktop) */}
      <div className="fixed right-4 sm:right-6 top-1/2 transform -translate-y-1/2 z-40 hidden lg:flex flex-col gap-2.5 p-1.5 bg-white/40 dark:bg-[#111420]/60 hover:bg-white/70 dark:hover:bg-[#111420]/90 backdrop-blur-xl rounded-full border border-white/60 dark:border-white/10 shadow-[0_8px_25px_rgba(0,0,0,0.06)] dark:shadow-[0_8px_25px_rgba(0,0,0,0.45)] transition-all duration-300">
        {navDots.map((dot) => {
          const isActive = activeSection === dot.id;
          const Icon = dot.icon;
          return (
            <button
              key={dot.id}
              onClick={() => scrollTo(dot.id)}
              className={`p-3 rounded-full transition-all duration-300 group relative flex items-center justify-center hover:scale-110 active:scale-95 cursor-pointer ${
                isActive
                  ? "bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-md shadow-amber-500/35 ring-2 ring-amber-400/50"
                  : "bg-white dark:bg-[#181c2b] border border-gray-100 dark:border-white/10 text-gray-500 dark:text-zinc-400 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-amber-50/60 dark:hover:bg-amber-500/10 shadow-sm"
              }`}
              aria-label={`Jump to ${dot.label}`}
            >
              <Icon size={18} />
              <span className="absolute right-full mr-3 top-1/2 -translate-y-1/2 px-2.5 py-1 bg-gray-900 dark:bg-zinc-800 text-white text-xs font-semibold rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-200 whitespace-nowrap shadow-xl pointer-events-none z-50 before:absolute before:left-full before:top-1/2 before:-translate-y-1/2 before:border-4 before:border-transparent before:border-l-gray-900 dark:before:border-l-zinc-800">
                {dot.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Footer */}
      <Suspense fallback={null}>
        <Footer />
      </Suspense>

      {/* Floating AI Resume Chatbot */}
      <DelayedMount delay={2500}>
        <Suspense fallback={null}>
          <ResumeChatbot />
        </Suspense>
      </DelayedMount>

      {/* Mobile Back To Top Button */}
      <BackToTop />
    </main>
    </MotionConfig>
  );
}
