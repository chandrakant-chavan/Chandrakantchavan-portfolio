import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { skills as fallbackSkills } from '../data/portfolioData';
import { usePortfolio } from '../context/PortfolioContext';
import {
  SiPython,
  SiJavascript,
  SiTypescript,
  SiReact,
  SiHtml5,
  SiTailwindcss,
  SiFramer,
  SiNodedotjs,
  SiFlask,
  SiSpringboot,
  SiExpress,
  SiMongodb,
  SiMysql,
  SiSupabase,
  SiPostgresql,
  SiGit,
  SiDocker,
  SiVite,
  SiPostman,
  SiRender,
  SiNetlify,
  SiVercel,
  SiPhp,
  SiBootstrap,
  SiLaravel,
  SiLinux,
  SiC,
  SiR,
  SiCplusplus,
  SiPandas,
  SiNumpy,
  SiChartdotjs,
  SiJson,
  SiPytorch,
  SiOpencv,
  SiFastapi,
  SiNextdotjs,
  SiThreedotjs,
  SiStreamlit,
  SiJupyter,
  SiNpm,
  SiComposer
} from 'react-icons/si';
import {
  VscVscode
} from 'react-icons/vsc';
import {
  FaJava,
  FaCss3Alt,
  FaFileExcel,
  FaFileWord,
  FaFilePowerpoint,
  FaInfinity
} from 'react-icons/fa';
import {
  Code,
  Cpu,
  Database,
  Terminal,
  Layers,
  ShieldCheck,
  Eye,
  Zap,
  Mail,
  Server,
  FileDown,
  BarChart3,
  Sparkles,
  Wand2,
  Brain,
  Wrench
} from 'lucide-react';

const iconMap = {
  // Programming Languages
  Python: SiPython,
  Java: FaJava,
  "C++": SiCplusplus,
  "C Language": SiC,
  C: SiC,
  "R Programming": SiR,
  R: SiR,
  "JavaScript (ES6+)": SiJavascript,
  JavaScript: SiJavascript,
  TypeScript: SiTypescript,
  PHP: SiPhp,
  SQL: Database,

  // AI/ML & Computer Vision
  "Generative AI": Brain,
  "Prompt Engineering": Brain,
  "Data Analysis": BarChart3,
  "Data Preparation": Database,
  "WebWorker Inference": Cpu,
  YOLOv11: Eye,
  PyTorch: SiPytorch,
  OpenCV: SiOpencv,
  Streamlit: SiStreamlit,
  "Jupyter Notebook": SiJupyter,
  Pandas: SiPandas,
  NumPy: SiNumpy,
  "ONNX Runtime Web": Zap,
  "SAHI (Slicing Aided Inference)": Cpu,
  "Real-Time Object Detection": Eye,

  // Frontend Development
  "React.js": SiReact,
  "Next.js": SiNextdotjs,
  "Three.js & 3D Web": SiThreedotjs,
  "Tailwind CSS": SiTailwindcss,
  "Framer Motion": SiFramer,
  HTML5: SiHtml5,
  CSS3: FaCss3Alt,
  "HTML5 & CSS3": SiHtml5,
  "AJAX (XMLHttpRequest)": Zap,
  AJAX: Zap,
  "Chart.js": SiChartdotjs,
  jsPDF: FileDown,
  "Bootstrap Icons": SiBootstrap,
  Bootstrap: SiBootstrap,

  // Backend Development
  FastAPI: SiFastapi,
  "Node.js": SiNodedotjs,
  "Express.js": SiExpress,
  "Spring Boot": SiSpringboot,
  "Laravel 10.x": SiLaravel,
  Laravel: SiLaravel,
  Nodemailer: Wrench,
  JSON: SiJson,
  "RESTful APIs": Layers,
  "REST APIs": Layers,
  "Hybrid AI Architecture": Brain,

  // Databases
  MySQL: SiMysql,
  MongoDB: SiMongodb,
  "Supabase (PostgreSQL)": SiSupabase,
  Supabase: SiSupabase,

  // Deployment Platforms
  Vercel: SiVercel,
  Netlify: SiNetlify,
  Render: SiRender,
  InfinityFree: FaInfinity,

  // Cloud, DevOps & Tools
  "VS Code": VscVscode,
  Composer: SiComposer,
  npm: SiNpm,
  "Power BI": BarChart3,
  "Google Workspace": Layers,
  "MS Excel": FaFileExcel,
  "Microsoft Excel": FaFileExcel,
  Excel: FaFileExcel,
  "MS Word": FaFileWord,
  "Microsoft Word": FaFileWord,
  "MS PowerPoint": FaFilePowerpoint,
  "Microsoft PowerPoint": FaFilePowerpoint,
  PowerPoint: FaFilePowerpoint,
  "XAMPP / WAMP": Wrench,
  Docker: SiDocker,
  "Git & GitHub": SiGit,
  Vite: SiVite,
  Postman: SiPostman,
  "Web Workers (Multi-Threading)": Cpu,
  "Application Security (JWT, CSP, HSTS)": ShieldCheck,
  Linux: SiLinux,
  "MERN Stack": Layers
};

const categories = ["All", "Programming", "Frontend", "AI/ML", "Backend", "Databases", "Deployment", "Tools"];

function getAdaptiveSkillColor(rawColor, isDarkMode) {
  if (!isDarkMode) return rawColor || '#f59e0b';
  const normalized = (rawColor || '').toLowerCase();
  if (normalized === '#000000' || normalized === '#000') return '#f4f4f5';
  if (normalized === '#150458') return '#818cf8';
  if (normalized === '#013243') return '#38bdf8';
  return rawColor || '#f59e0b';
}

function SkillCard({ skill, idx, isDarkMode }) {
  const [isHovered, setIsHovered] = useState(false);
  const Icon = iconMap[skill.name] || Code;
  const color = getAdaptiveSkillColor(skill.color, isDarkMode);

  const cardBg = isDarkMode
    ? (isHovered ? `${color}18` : '#111420')
    : (isHovered ? `${color}14` : '#ffffff');

  const cardBorder = isDarkMode
    ? (isHovered ? `1.5px solid ${color}60` : '1px solid rgba(255, 255, 255, 0.08)')
    : (isHovered ? `1.5px solid ${color}55` : '1px solid #f1f5f9');

  const cardShadow = isDarkMode
    ? (isHovered
        ? `0 16px 32px -8px ${color}30, 0 6px 14px -4px rgba(0, 0, 0, 0.5)`
        : '0 8px 24px rgba(0, 0, 0, 0.45)')
    : (isHovered
        ? `0 16px 32px -8px ${color}35, 0 6px 14px -4px ${color}20, -2px -2px 10px rgba(255, 255, 255, 1)`
        : '-3px -3px 12px rgba(255, 255, 255, 1), 0 4px 18px rgba(0, 0, 0, 0.04)');

  const iconBoxBg = isDarkMode
    ? (isHovered
        ? `linear-gradient(135deg, ${color}28 0%, #181c2e 100%)`
        : `linear-gradient(135deg, ${color}18 0%, #141826 100%)`)
    : (isHovered
        ? `linear-gradient(135deg, ${color}25 0%, #ffffff 100%)`
        : `linear-gradient(135deg, ${color}12 0%, #f8fafc 100%)`);

  const iconBoxShadow = isDarkMode
    ? (isHovered
        ? `0 8px 18px -2px ${color}30, inset 0 1px 1px rgba(255,255,255,0.08)`
        : `0 3px 10px rgba(0,0,0,0.35), inset 0 1px 1px rgba(255,255,255,0.05)`)
    : (isHovered
        ? `0 8px 18px -2px ${color}35, inset 0 1px 2px rgba(255,255,255,0.9)`
        : `0 3px 8px rgba(0,0,0,0.03), inset 0 1px 2px rgba(255,255,255,0.8)`);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.85 }}
      transition={{ duration: 0.35, delay: Math.min(0.02 * idx, 0.25) }}
      whileHover={{ y: -5, scale: 1.02 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative rounded-[26px] p-4 sm:p-5 transition-all duration-300 flex flex-col items-center justify-between min-h-[160px] sm:min-h-[175px] cursor-pointer overflow-hidden"
      style={{
        backgroundColor: cardBg,
        border: cardBorder,
        boxShadow: cardShadow
      }}
    >
      {/* Top ambient colored glowing accent bar */}
      <div
        className="absolute top-0 left-0 right-0 h-[3px] transition-all duration-300"
        style={{
          background: isHovered
            ? `linear-gradient(90deg, transparent, ${color}, transparent)`
            : `linear-gradient(90deg, transparent, ${color}40, transparent)`,
          opacity: isHovered ? 1 : 0.6
        }}
      />

      {/* Subtle ambient radial backlight on hover */}
      <div
        className="absolute inset-0 rounded-[26px] pointer-events-none transition-opacity duration-300 -z-10"
        style={{
          opacity: isHovered ? 0.35 : 0,
          background: `radial-gradient(circle at 50% 20%, ${color}, transparent 70%)`
        }}
      />

      {/* PRO Badge in top right */}
      {skill.isPro && (
        <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold font-mono tracking-wide bg-sky-50 dark:bg-sky-500/15 text-sky-600 dark:text-sky-300 border border-sky-200/80 dark:border-sky-400/30 shadow-2xs">
          <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-pulse" />
          PRO
        </span>
      )}

      {/* Top Icon Badge in rich 3D glass squircle */}
      <div
        className="w-13 h-13 sm:w-15 sm:h-15 rounded-2xl flex items-center justify-center transition-all duration-300 shadow-sm"
        style={{
          background: iconBoxBg,
          border: isHovered ? `1.5px solid ${color}50` : `1px solid ${color}25`,
          boxShadow: iconBoxShadow,
          transform: isHovered ? 'scale(1.08) translateY(-2px)' : 'scale(1)'
        }}
      >
        <Icon
          className="w-7 h-7 sm:w-8 sm:h-8 transition-all duration-300"
          style={{
            color: color,
            filter: isHovered ? `drop-shadow(0 3px 6px ${color}50)` : `drop-shadow(0 1px 2px ${color}25)`
          }}
        />
      </div>

      {/* Skill Name */}
      <h3
        className="font-display font-bold text-xs sm:text-sm md:text-base transition-colors duration-300 text-center mt-3 mb-2 line-clamp-1 tracking-tight"
        style={{
          color: isHovered ? color : (isDarkMode ? '#f4f4f5' : '#1e293b')
        }}
      >
        {skill.name}
      </h3>

      {/* Purpose / Use Pill */}
      <div className="w-full flex justify-center mt-auto pt-1">
        <span
          className="inline-block px-3 py-1 rounded-full text-[11px] sm:text-xs font-semibold transition-all duration-300 font-sans text-center truncate max-w-full shadow-2xs"
          style={{
            backgroundColor: isHovered ? `${color}20` : (isDarkMode ? 'rgba(255, 255, 255, 0.04)' : '#f8fafc'),
            color: isHovered ? color : (isDarkMode ? '#a1a1aa' : '#64748b'),
            border: isHovered ? `1px solid ${color}45` : (isDarkMode ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #e2e8f0'),
            transform: isHovered ? 'translateY(-1px)' : 'none'
          }}
        >
          {skill.purpose || skill.category}
        </span>
      </div>
    </motion.div>
  );
}

export default function SkillsVisualization() {
  const portfolio = usePortfolio();
  const skills = portfolio?.skills || fallbackSkills;
  const isDarkMode = portfolio?.isDarkMode ?? false;
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filteredSkills = skills.filter(
    (s) => selectedCategory === "All" || s.category === selectedCategory
  );

  return (
    <div className="w-full max-w-6xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="text-center mb-8 md:mb-12"
      >
        <div className="inline-flex items-center gap-2 bg-amber-50/90 dark:bg-amber-500/10 border border-amber-200/70 dark:border-amber-500/25 rounded-full px-5 py-2 mb-4 shadow-sm">
          <Brain className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <span className="text-xs sm:text-sm text-amber-800 dark:text-amber-300 font-semibold font-mono tracking-tight">
            Core Competencies
          </span>
        </div>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-display mb-4 bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-600 dark:from-amber-400 dark:via-amber-300 dark:to-yellow-400 bg-clip-text text-transparent tracking-tight">
          Technical Skills
        </h2>
        <p className="font-sans text-sm sm:text-lg text-gray-600 dark:text-zinc-400 max-w-2xl mx-auto leading-relaxed">
          Comprehensive technology stack across programming languages, AI/ML architectures, databases, and deployment platforms.
        </p>

        {/* Filter Pills */}
        <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2 p-1.5 bg-gray-100/90 dark:bg-white/[0.05] rounded-2xl border border-gray-200/60 dark:border-white/[0.08] max-w-fit mx-auto mt-6 mb-8 md:mb-12 shadow-inner">
          {categories.map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`relative px-3.5 sm:px-5 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-bold font-mono tracking-wider transition-colors duration-300 cursor-pointer ${
                  isActive ? "text-amber-700 dark:text-amber-300" : "text-gray-600 dark:text-zinc-400 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeSkillCategory"
                    className="absolute inset-0 bg-white dark:bg-amber-500/15 rounded-xl shadow-sm border border-gray-200/70 dark:border-amber-500/40 -z-10"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            );
          })}
        </div>
      </motion.div>

      {/* Skills Grid */}
      <motion.div
        layout
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5 sm:gap-4 md:gap-5"
      >
        <AnimatePresence mode="popLayout">
          {filteredSkills.map((skill, idx) => (
            <SkillCard key={skill.name} skill={skill} idx={idx} isDarkMode={isDarkMode} />
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
