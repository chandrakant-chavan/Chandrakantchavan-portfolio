import React from 'react';
import { motion } from 'framer-motion';
import {
  User,
  Heart,
  Target,
  Sparkles,
  Terminal,
  Cpu,
  Layers,
  Languages
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import Timeline3D from './Timeline3D';

const experiences = [
  {
    icon: Cpu,
    title: "Java Full Stack Intern — MTD, Mysuru",
    description: "Developed full-stack web application modules using React.js, Spring Boot, and MongoDB, focusing on reusable components and structured application development. Integrated RESTful APIs to enable frontend-backend communication and database operations.",
    year: "Jan 2026 – Feb 2026",
    color: "#f59e0b"
  },
  {
    icon: Brain,
    title: "AI/ML & Edge AI Architect — NeuralEye 3D",
    description: "Architected a hybrid Edge AI platform integrating YOLOv11, ONNX Runtime Web, WebAssembly SIMD, WebGPU, and multi-threaded Web Workers for real-time browser object detection achieving 35+ FPS and sub-30ms latency.",
    year: "Nov 2026 – Present",
    color: "#8b5cf6"
  },
  {
    icon: Layers,
    title: "Full-Stack Project Developer & AI Creator",
    description: "Built Campus Helpdesk System with role-based access, FitForge personal workout trainer with MySQL analytics, and CrazyBoy Creative AI Prompts with OpenAI image-to-prompt generation.",
    year: "2025 – 2026",
    color: "#ef4444"
  }
];

function Brain({ size = 22, ...props }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 1.98-3A2.5 2.5 0 0 1 9.5 2Z" />
      <path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-1.98-3A2.5 2.5 0 0 0 14.5 2Z" />
    </svg>
  );
}

const techChipBase =
  "font-mono px-2 py-0.5 rounded-md text-xs font-semibold inline-block border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm cursor-default";

const coreValues = [
  {
    icon: Heart,
    title: "Passion-Driven",
    description: "Every project is crafted with genuine enthusiasm, semantic elegance, and engineering dedication."
  },
  {
    icon: Target,
    title: "Detail-Oriented",
    description: "Meticulous attention to every micro-interaction, animation curve, pixel alignment, and user workflow."
  },
  {
    icon: Sparkles,
    title: "Innovation-Focused",
    description: "Relentlessly exploring emerging AI tools, full-stack frameworks, and high-performance paradigms."
  }
];

export default function AboutSection() {
  const portfolio = usePortfolio();
  const rawStats = portfolio?.personalInfo?.stats;

  const defaultStats = [
    { number: "6+", label: "DEPLOYED PROJECTS", color: "#f59e0b", statClass: "stat-amber text-amber-500" },
    { number: "2", label: "INTERNSHIPS COMPLETED", color: "#8b5cf6", statClass: "stat-purple text-purple-600" },
    { number: "BCA", label: "GRADUATE 2023–2026", color: "#059669", statClass: "stat-green text-emerald-600" },
    { number: "8+", label: "CERTIFICATIONS", color: "#f97316", statClass: "stat-orange text-orange-500" }
  ];

  const statsData = defaultStats.map((def, idx) => {
    if (rawStats && rawStats[idx]) {
      return {
        ...def,
        number: rawStats[idx].number || def.number,
        label: rawStats[idx].label ? rawStats[idx].label.toUpperCase() : def.label
      };
    }
    return def;
  });

  const languages = portfolio?.personalInfo?.languages || [
    { name: "English", level: "Professional" },
    { name: "Hindi", level: "Fluent" },
    { name: "Kannada", level: "Basic / Working" },
    { name: "Marathi", level: "Fluent / Conversational" }
  ];

  return (
    <div className="relative w-full max-w-7xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="text-center mb-10 md:mb-16"
      >
        <motion.div
          whileHover={{ scale: 1.04, y: -2 }}
          transition={{ type: "spring", stiffness: 350, damping: 22 }}
          className="inline-flex items-center gap-2 bg-amber-50/90 dark:bg-amber-500/10 border border-amber-200/70 dark:border-amber-500/25 rounded-full px-5 py-2 mb-4 shadow-sm cursor-default"
        >
          <User className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <span className="text-xs sm:text-sm text-amber-800 dark:text-amber-300 font-semibold font-mono tracking-tight">
            Biography & Background
          </span>
        </motion.div>
        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="text-3xl sm:text-4xl md:text-5xl font-bold font-display mb-4 bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-600 dark:from-amber-400 dark:via-amber-300 dark:to-yellow-400 bg-clip-text text-transparent tracking-tight"
        >
          About Me
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="font-sans text-sm sm:text-lg text-gray-600 dark:text-zinc-400 max-w-3xl mx-auto leading-relaxed"
        >
          An AI/ML-focused software engineer specializing in{" "}
          <span className="bg-gradient-to-r from-amber-600 to-yellow-600 dark:from-amber-400 dark:to-yellow-400 bg-clip-text text-transparent font-semibold">
            real-time computer vision & Edge AI
          </span>{" "}
          alongside modern full-stack web engineering.
        </motion.p>
      </motion.div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12 items-start overflow-x-clip">
        {/* Left Column: My Journey & Values */}
        <div className="space-y-6">
          {/* Card: My Journey (slides gently from outside left to original position) */}
          <motion.div
            initial={{ opacity: 0, x: -65 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: false, amount: 0.15 }}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            whileHover={{ y: -3, transition: { type: "spring", stiffness: 300, damping: 24 } }}
            className="bg-white dark:bg-[#111420] rounded-3xl p-6 md:p-8 border border-gray-100 dark:border-white/[0.08] shadow-[-4px_-4px_12px_rgba(255,255,255,1),4px_6px_16px_rgba(0,0,0,0.04)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.45)] hover:border-amber-200/70 dark:hover:border-amber-500/30 hover:shadow-[-4px_-4px_14px_rgba(255,255,255,1),6px_10px_24px_rgba(245,158,11,0.08)] relative overflow-hidden transition-all duration-300"
          >
            <motion.div
              initial={{ scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.75, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
              className="absolute top-0 left-0 bottom-0 w-1.5 bg-gradient-to-b from-amber-500 via-yellow-500 to-amber-600 origin-top"
            />
            <h3 className="font-display text-xl font-bold text-gray-900 dark:text-white mb-6 tracking-tight">
              My Journey
            </h3>
            <div className="space-y-5 text-gray-700 dark:text-zinc-300 font-sans text-sm md:text-base">
              <motion.p
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="leading-relaxed"
              >
                <span className="font-display bg-gradient-to-r from-amber-600 to-yellow-600 dark:from-amber-400 dark:to-yellow-400 bg-clip-text text-transparent font-bold text-lg">
                  Hi, I'm Chandrakant Chavan
                </span>{" "}
                — an AI/ML Engineer, Full-Stack Software Developer, and{" "}
                <span className="font-semibold text-amber-700 dark:text-amber-300">
                  BCA graduate (2026)
                </span>{" "}
                with hands-on experience in real-time computer vision (
                <span className={`${techChipBase} text-amber-800 dark:text-amber-300 bg-amber-50/90 dark:bg-amber-500/15 border-amber-200/70 dark:border-amber-500/35`}>
                  YOLOv11
                </span>
                ,{" "}
                <span className={`${techChipBase} text-emerald-800 dark:text-emerald-300 bg-emerald-50/90 dark:bg-emerald-500/15 border-emerald-200/70 dark:border-emerald-500/35`}>
                  PyTorch
                </span>
                ,{" "}
                <span className={`${techChipBase} text-yellow-800 dark:text-yellow-300 bg-yellow-50/90 dark:bg-yellow-500/15 border-yellow-200/70 dark:border-yellow-500/35`}>
                  ONNX Runtime Web
                </span>
                , SAHI),{" "}
                <span className={`${techChipBase} text-amber-800 dark:text-amber-300 bg-amber-50/90 dark:bg-amber-500/15 border-amber-200/70 dark:border-amber-500/35`}>
                  Python / FastAPI
                </span>
                , and modern frontend technologies.
              </motion.p>
              <motion.p
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="leading-relaxed"
              >
                Graduated with a{" "}
                <span className="font-semibold text-gray-900 dark:text-white">
                  Bachelor of Computer Applications (BCA)
                </span>{" "}
                from{" "}
                <span className="font-semibold text-amber-700 dark:text-amber-300">
                  Bansilal Vithaldas Darbar Degree College, Vijayapura
                </span>{" "}
                (affiliated with Rani Channamma University, Belagavi, RCUB, Karnataka) with an academic aggregate of{" "}
                <span className="font-bold text-amber-600 dark:text-amber-400">7.94 CGPA</span>. My core foundation includes Data Structures & Algorithms, DBMS, Web Technologies, Software Engineering, OOP, and AI.
              </motion.p>
              <motion.p
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="leading-relaxed"
              >
                Completed an internship as a{" "}
                <span className="font-bold text-amber-600 dark:text-amber-400">
                  Java Full Stack Intern at MTD, Mysuru
                </span>
                , developing full-stack web modules using{" "}
                <span className={`${techChipBase} text-amber-800 dark:text-amber-300 bg-amber-50/90 dark:bg-amber-500/15 border-amber-200/70 dark:border-amber-500/35`}>
                  React.js
                </span>
                ,{" "}
                <span className={`${techChipBase} text-emerald-800 dark:text-emerald-300 bg-emerald-50/90 dark:bg-emerald-500/15 border-emerald-200/70 dark:border-emerald-500/35`}>
                  Spring Boot
                </span>
                , and{" "}
                <span className={`${techChipBase} text-yellow-800 dark:text-yellow-300 bg-yellow-50/90 dark:bg-yellow-500/15 border-yellow-200/70 dark:border-yellow-500/35`}>
                  MongoDB
                </span>
                . Architected cutting-edge solutions including{" "}
                <span className="font-bold text-yellow-600 dark:text-yellow-400">
                  NeuralEye 3D Intelligence
                </span>{" "}
                (35+ FPS Edge AI object detection), Campus Helpdesk System with role-based access, FitForge, and CrazyBoy Creative AI Prompts.
              </motion.p>
            </div>
          </motion.div>

          {/* Core Values */}
          <div className="space-y-3.5">
            <h3 className="font-display text-lg font-bold text-gray-900 dark:text-white tracking-tight">
              Core Engineering Values
            </h3>
            {coreValues.map((val, idx) => {
              const Icon = val.icon;
              return (
                <motion.div
                  key={val.title}
                  initial={{ opacity: 0, x: -45 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: false, amount: 0.2 }}
                  transition={{ duration: 0.6, delay: 0.08 * idx, ease: [0.16, 1, 0.3, 1] }}
                  whileHover={{ y: -4, x: 4, scale: 1.01, transition: { type: "spring", stiffness: 350, damping: 22 } }}
                  className="flex items-start gap-4 p-4 sm:p-5 bg-white dark:bg-[#111420] rounded-2xl border border-gray-100 dark:border-white/[0.08] shadow-[-3px_-3px_8px_rgba(255,255,255,1),3px_4px_12px_rgba(0,0,0,0.04)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.4)] hover:border-amber-200/70 hover:shadow-[-4px_-4px_12px_rgba(255,255,255,1),4px_8px_20px_rgba(245,158,11,0.08)] dark:hover:border-amber-500/35 transition-all duration-300 group cursor-default"
                >
                  <div className="p-3 bg-amber-50/90 dark:bg-amber-500/10 border border-amber-200/50 dark:border-amber-500/25 rounded-xl flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0 group-hover:scale-110 group-hover:rotate-6 group-hover:bg-amber-100/80 dark:group-hover:bg-amber-500/20 transition-all duration-300">
                    <Icon size={20} />
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-gray-900 dark:text-white text-sm sm:text-base group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                      {val.title}
                    </h4>
                    <p className="font-sans text-xs sm:text-sm text-gray-600 dark:text-zinc-400 leading-relaxed mt-0.5">
                      {val.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Work Experience Highlight */}
        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, x: 65 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: false, amount: 0.15 }}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white dark:bg-[#111420] rounded-3xl p-6 md:p-8 border border-gray-100 dark:border-white/[0.08] shadow-[-4px_-4px_10px_rgba(255,255,255,1),4px_6px_16px_rgba(0,0,0,0.04)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.45)] hover:border-amber-200/70 dark:hover:border-amber-500/30 transition-all duration-300"
          >
            <h3 className="font-display text-xl font-bold text-gray-900 dark:text-white mb-6 tracking-tight">
              Verified Industry Experience
            </h3>
            <div className="space-y-4">
              {experiences.map((exp, idx) => {
                const Icon = exp.icon;
                return (
                  <motion.div
                    key={exp.title}
                    initial={{ opacity: 0, y: 20, scale: 0.98 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: false, amount: 0.2 }}
                    transition={{ duration: 0.5, delay: idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
                    whileHover={{ y: -4, scale: 1.01, transition: { type: "spring", stiffness: 340, damping: 22 } }}
                    className="flex items-start gap-4 p-5 bg-white dark:bg-white/[0.03] rounded-2xl border border-gray-100 dark:border-white/[0.08] shadow-[-3px_-3px_8px_rgba(255,255,255,1),3px_4px_12px_rgba(0,0,0,0.04)] dark:shadow-[0_6px_20px_rgba(0,0,0,0.3)] hover:border-amber-200/80 hover:shadow-[-4px_-4px_10px_rgba(255,255,255,1),4px_8px_20px_rgba(245,158,11,0.08)] dark:hover:border-amber-500/35 transition-all duration-300 group cursor-default"
                  >
                    <div className="p-3 rounded-full bg-gray-50 dark:bg-white/[0.05] border border-gray-100 dark:border-white/[0.08] group-hover:scale-110 group-hover:rotate-6 transition-all duration-300 shrink-0">
                      <Icon size={22} style={{ color: exp.color }} />
                    </div>
                    <div className="flex-1">
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-2">
                        <h4 className="font-display font-semibold text-gray-900 dark:text-white text-base sm:text-lg group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors duration-300">
                          {exp.title}
                        </h4>
                        <span className="font-mono text-xs font-bold px-3 py-1 rounded-full text-white shadow-sm bg-gradient-to-r from-amber-500 to-yellow-500 whitespace-nowrap shrink-0 self-start tracking-wide group-hover:scale-105 group-hover:shadow-md transition-all duration-300">
                          {exp.year}
                        </span>
                      </div>
                      <p className="font-sans text-xs sm:text-sm text-gray-600 dark:text-zinc-400 leading-relaxed">
                        {exp.description}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>

          {/* 4 Colorful Metric Cards matching exact user design */}
          <div className="grid grid-cols-2 gap-4">
            {statsData.map((stat, idx) => (
              <motion.div
                key={stat.label + idx}
                initial={{ opacity: 0, y: 20, scale: 0.9 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.08 * idx }}
                whileHover={{ y: -5, scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                className="relative overflow-hidden bg-white dark:bg-[#111420] rounded-2xl p-4 md:p-6 border border-gray-100 dark:border-white/[0.08] shadow-[-3px_-3px_8px_rgba(255,255,255,1),3px_4px_12px_rgba(0,0,0,0.04)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.4)] hover:border-amber-200/70 hover:shadow-[-4px_-4px_10px_rgba(255,255,255,1),4px_8px_20px_rgba(245,158,11,0.08)] dark:hover:border-amber-500/35 text-center transition-all duration-300 group cursor-default before:absolute before:top-0 before:left-0 before:right-0 before:h-1 before:bg-gradient-to-r before:from-amber-400 before:to-yellow-500 before:opacity-0 group-hover:before:opacity-100 before:transition-opacity"
              >
                <div
                  className={`text-3xl md:text-4xl font-display font-extrabold tracking-tight mb-1.5 group-hover:scale-105 transition-transform duration-300 ${stat.statClass}`}
                  style={{ color: stat.color }}
                >
                  {stat.number}
                </div>
                <div className="caption text-gray-600 dark:text-zinc-400 font-semibold tracking-wide uppercase text-xs sm:text-[11px] font-sans">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Languages Known Card matching exact user screenshot */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{ duration: 0.55, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            whileHover={{ y: -3, transition: { type: "spring", stiffness: 300, damping: 24 } }}
            className="bg-white dark:bg-[#111420] rounded-3xl p-5 md:p-6 border border-gray-100 dark:border-white/[0.08] shadow-[-3px_-3px_8px_rgba(255,255,255,1),3px_4px_12px_rgba(0,0,0,0.04)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.4)] hover:border-amber-200/70 hover:shadow-[-4px_-4px_10px_rgba(255,255,255,1),4px_8px_20px_rgba(245,158,11,0.08)] dark:hover:border-amber-500/35 transition-all duration-300"
          >
            <div className="flex items-center gap-2.5 mb-4">
              <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                <Languages size={18} />
              </div>
              <h4 className="font-display text-lg font-bold text-gray-900 dark:text-white">
                Languages Known
              </h4>
            </div>

            <div className="flex flex-wrap gap-2 md:gap-3">
              {languages.map((lang, idx) => (
                <motion.span
                  key={lang.name}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: false, amount: 0.2 }}
                  transition={{ duration: 0.35, delay: 0.06 * idx }}
                  whileHover={{ y: -2, scale: 1.04 }}
                  className="inline-flex items-center gap-2 px-3.5 py-2 bg-gray-50/80 dark:bg-white/[0.04] hover:bg-amber-50/70 dark:hover:bg-amber-500/10 border border-gray-200/70 dark:border-white/10 hover:border-amber-300 dark:hover:border-amber-500/40 rounded-xl text-sm font-semibold text-gray-800 dark:text-zinc-200 hover:text-amber-800 dark:hover:text-amber-300 shadow-sm transition-all duration-200 cursor-default"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                  <span>{lang.name}</span>
                  <span className="text-[11px] font-mono font-normal text-gray-600 dark:text-zinc-400 ml-0.5">
                    ({lang.level})
                  </span>
                </motion.span>
              ))}
            </div>

            <p className="text-xs md:text-sm text-gray-600 dark:text-zinc-400 mt-3 leading-relaxed">
              Multilingual proficiency enabling seamless communication with international clients and multidisciplinary agile teams.
            </p>
          </motion.div>
        </div>
      </div>

      {/* 3D Timeline Section */}
      <Timeline3D />
    </div>
  );
}
