import React from 'react';
import { motion } from 'framer-motion';
import { services as fallbackServices } from '../data/portfolioData';
import { usePortfolio } from '../context/PortfolioContext';
import TiltCard from './TiltCard';
import {
  Code,
  Zap,
  Palette,
  Brain,
  Terminal,
  Database,
  Layers,
  Sparkles,
  ArrowRight
} from 'lucide-react';

const iconMap = {
  "Full-Stack Web Development": Code,
  "AI / ML Development": Zap,
  "UI/UX Design & Frontend": Palette,
  "Edge AI & Real-Time Computer Vision": Brain,
  "FastAPI & Python Backend Architecture": Terminal,
  "3D Spatial Visualization & WebGPU": Layers,
  "Database Design & Optimization": Database,
  "AI Prompt Engineering & Generative Tools": Sparkles,
  Code,
  Zap,
  Palette,
  Brain,
  Terminal,
  Database,
  Layers,
  Sparkles
};

const resolveIcon = (svc) => {
  if (typeof svc?.icon === 'function') return svc.icon;
  if (typeof svc?.icon === 'string' && iconMap[svc.icon]) return iconMap[svc.icon];
  if (svc?.title && iconMap[svc.title]) return iconMap[svc.title];
  const titleLower = (svc?.title || '').toLowerCase();
  if (titleLower.includes('full-stack') || titleLower.includes('web')) return Code;
  if (titleLower.includes('ai') || titleLower.includes('ml')) return Zap;
  if (titleLower.includes('ui') || titleLower.includes('design') || titleLower.includes('frontend')) return Palette;
  if (titleLower.includes('fastapi') || titleLower.includes('backend')) return Terminal;
  if (titleLower.includes('database')) return Database;
  return Code;
};

export default function ServicesSection() {
  const portfolio = usePortfolio();
  const rawServices = portfolio?.services || fallbackServices;
  const services = Array.isArray(rawServices) && rawServices.length > 0 ? rawServices : fallbackServices;

  const handleSelectService = (serviceTitle) => {
    window.dispatchEvent(new CustomEvent("select-service", {
      detail: serviceTitle
    }));
    const contactElem = document.getElementById("contact");
    if (contactElem) {
      const offset = 80;
      const top = contactElem.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: "smooth" });
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="text-center mb-10 md:mb-16"
      >
        <div className="inline-flex items-center gap-2 bg-amber-50/90 dark:bg-amber-500/10 border border-amber-200/70 dark:border-amber-500/25 rounded-full px-5 py-2 mb-4 shadow-sm">
          <Code className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <span className="text-xs sm:text-sm text-amber-800 dark:text-amber-300 font-semibold font-mono tracking-tight">
            Capabilities
          </span>
        </div>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-display mb-4 bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-600 dark:from-amber-400 dark:via-amber-300 dark:to-yellow-400 bg-clip-text text-transparent tracking-tight">
          Services & Solutions
        </h2>
        <p className="font-sans text-sm sm:text-lg text-gray-600 dark:text-zinc-400 max-w-2xl mx-auto leading-relaxed">
          Comprehensive digital solutions tailored to bring your ideas to life with modern architecture, rock-solid engineering, and creative excellence.
        </p>
      </motion.div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
        {services.map((svc, idx) => {
          const Icon = resolveIcon(svc);
          const gradient = svc.gradient || 'from-amber-500 to-yellow-500';
          const featList = Array.isArray(svc.features)
            ? svc.features
            : (typeof svc.features === 'string'
              ? svc.features.split(',').map(s => s.trim()).filter(Boolean)
              : []);

          return (
            <motion.div
              key={svc.id || idx}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: idx * 0.1 }}
              className="h-full"
            >
              <TiltCard
                maxTilt={4}
                glareOpacity={0.08}
                className="group relative bg-white dark:bg-[#111420] rounded-3xl p-6 sm:p-7 md:p-8 border border-gray-100/90 dark:border-white/[0.08] shadow-[-3px_-3px_10px_rgba(255,255,255,1),3px_5px_18px_rgba(0,0,0,0.05)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.45)] hover:shadow-[-4px_-4px_14px_rgba(255,255,255,1),6px_10px_24px_rgba(245,158,11,0.12)] dark:hover:shadow-[0_14px_32px_rgba(245,158,11,0.14)] dark:hover:border-amber-500/35 transition-all duration-300 flex flex-col justify-between h-full"
              >
                <div>
                  {/* Top Squircle Icon Badge */}
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center bg-gradient-to-br ${gradient} text-white shadow-md shadow-amber-500/20 mb-6 group-hover:scale-105 group-hover:rotate-6 transition-transform duration-300`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>

                  <h3 className="font-display text-lg sm:text-xl font-bold text-gray-900 dark:text-white mb-2.5 tracking-tight group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                    {svc.title}
                  </h3>

                  <p className="font-sans text-xs sm:text-sm text-gray-600 dark:text-zinc-400 leading-relaxed mb-6">
                    {svc.description}
                  </p>

                  {/* KEY HIGHLIGHTS Label & Bullets */}
                  <div className="mb-6">
                    <h4 className="font-mono text-[11px] font-bold tracking-widest text-gray-400 dark:text-zinc-500 uppercase mb-3">
                      KEY HIGHLIGHTS
                    </h4>
                    <ul className="space-y-2.5">
                      {featList.map((feat, fIdx) => (
                        <li key={fIdx} className="flex items-center text-xs sm:text-sm font-sans text-gray-700 dark:text-zinc-300">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mr-2.5 shrink-0" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Wide Amber Inquire Button (Matching Reference Animation) */}
                <motion.button
                  onClick={() => handleSelectService(svc.title)}
                  className="shimmer-hover-trigger w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white font-bold font-display text-xs sm:text-sm shadow-md shadow-amber-500/20 hover:shadow-lg hover:shadow-amber-500/35 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer mt-auto"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                >
                  <span>Inquire About Service</span>
                  <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
                </motion.button>
              </TiltCard>
            </motion.div>
          );
        })}
      </div>

      {/* Call to Action Banner matching reference portfolio */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.4 }}
        className="text-center mt-12 md:mt-16"
      >
        <motion.button
          onClick={() => handleSelectService("New Project Consultation")}
          className="shimmer-hover-trigger px-8 py-4 bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-500 text-white rounded-2xl font-bold font-display text-sm sm:text-base hover:from-amber-600 hover:to-yellow-600 shadow-lg shadow-amber-500/25 hover:shadow-xl hover:shadow-amber-500/40 transition-all duration-300 cursor-pointer inline-flex items-center gap-3 mx-auto"
          whileHover={{ scale: 1.04, y: -2 }}
          whileTap={{ scale: 0.96 }}
        >
          <span>Start Your Project</span>
          <motion.span
            animate={{ x: [0, 5, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            →
          </motion.span>
        </motion.button>
        <p className="font-sans text-gray-600 dark:text-zinc-400 text-sm mt-4 font-medium">
          Let&apos;s discuss how I can help bring your vision to life.
        </p>
      </motion.div>
    </div>
  );
}
