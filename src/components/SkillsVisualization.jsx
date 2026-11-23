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
  FaFilePowerpoint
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
  FastAPI: SiFastapi,
  "Streamlit AI Apps": SiStreamlit,
  Streamlit: SiStreamlit,
  "Jupyter Notebook": SiJupyter,
  Jupyter: SiJupyter,
  "Machine Learning": Brain,
  "Deep Learning": Brain,
  "Edge AI Inference": Cpu,
  "SAHI (Sliced Inference)": Eye,
  "ONNX Runtime Web": Zap,

  // Frontend Development
  "React.js": SiReact,
  React: SiReact,
  "Next.js": SiNextdotjs,
  "Three.js & 3D Web": SiThreedotjs,
  "Tailwind CSS": SiTailwindcss,
  "Framer Motion": SiFramer,
  HTML5: SiHtml5,
  "HTML5 & CSS3": SiHtml5,
  "CSS3 & Responsive": FaCss3Alt,
  CSS3: FaCss3Alt,
  Bootstrap: SiBootstrap,
  "Responsive Design": Layers,

  // Backend Development
  "Node.js": SiNodedotjs,
  "Spring Boot": SiSpringboot,
  "Express.js": SiExpress,
  "Flask (Python)": SiFlask,
  Flask: SiFlask,
  "RESTful APIs": Server,
  "Backend Architecture": Terminal,

  // Databases & Cloud
  MySQL: SiMysql,
  "PostgreSQL (Supabase)": SiPostgresql,
  PostgreSQL: SiPostgresql,
  MongoDB: SiMongodb,
  "Supabase (PostgreSQL)": SiSupabase,
  Supabase: SiSupabase,

  // Cloud, DevOps & Tools
  "VS Code": VscVscode,
  Composer: SiComposer,
  npm: SiNpm,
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

const categories = ["All", "Programming", "Frontend", "AI/ML", "Backend", "Databases", "Tools"];

function SkillCard({ skill, idx }) {
  const [isHovered, setIsHovered] = useState(false);
  const Icon = iconMap[skill.name] || Code;
  const skillColor = skill.color || '#f59e0b';
  const skillLevel = skill.level || 85;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.3, delay: 0.015 * idx }}
      whileHover={{ y: -5, scale: 1.02 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative rounded-[24px] p-4 sm:p-5 border transition-all duration-300 flex flex-col items-center justify-between min-h-[162px] sm:min-h-[178px] cursor-pointer overflow-hidden will-change-transform"
      style={{
        backgroundColor: isHovered ? `${skillColor}15` : '#ffffff',
        borderColor: isHovered ? `${skillColor}50` : '#f1f5f9',
        boxShadow: isHovered
          ? `0 14px 30px -6px ${skillColor}35, 0 8px 14px -6px ${skillColor}20`
          : '-2px -2px 10px rgba(255, 255, 255, 1), 0 4px 16px rgba(0, 0, 0, 0.04)'
      }}
    >
      {/* Top right decorative pulse dot matching user reference image */}
      <div className="absolute top-3.5 right-3.5 flex items-center justify-center">
        {skill.isPro ? (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold font-mono tracking-wide bg-sky-50 text-sky-600 border border-sky-200/80 shadow-2xs">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-pulse" />
            PRO
          </span>
        ) : (
          <div
            className="w-5 h-5 rounded-full flex items-center justify-center transition-all duration-300"
            style={{
              backgroundColor: isHovered ? `${skillColor}20` : 'transparent',
              border: isHovered ? `1px solid ${skillColor}40` : '1px solid transparent'
            }}
          >
            <div
              className="w-2.5 h-2.5 rounded-full transition-all duration-300"
              style={{
                backgroundColor: isHovered ? skillColor : '#cbd5e1',
                transform: isHovered ? 'scale(1.2)' : 'scale(1)'
              }}
            />
          </div>
        )}
      </div>

      {/* Top Icon Badge in clean white squircle */}
      <div
        className="w-13 h-13 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center transition-all duration-300 group-hover:scale-105 shadow-xs bg-white"
        style={{
          border: isHovered ? `1.5px solid ${skillColor}55` : '1px solid #f1f5f9',
          boxShadow: isHovered ? `0 4px 14px ${skillColor}30` : '0 2px 6px rgba(0,0,0,0.03)'
        }}
      >
        <Icon
          className="w-7 h-7 sm:w-7.5 sm:h-7.5 transition-transform duration-300 group-hover:scale-110"
          style={{ color: skillColor }}
        />
      </div>

      {/* Skill Name */}
      <h3
        className="font-display font-bold text-xs sm:text-sm md:text-base transition-colors text-center mt-3 mb-2 line-clamp-1"
        style={{
          color: isHovered ? skillColor : '#1e293b'
        }}
      >
        {skill.name}
      </h3>

      {/* Category / Purpose & Percentage Label */}
      <div className="w-full mt-auto pt-1">
        <div className="w-full flex items-center justify-between text-[11px] font-mono font-bold tracking-wider mb-1.5 px-0.5">
          <span
            className="uppercase text-[10px] tracking-wider transition-colors font-bold"
            style={{ color: isHovered ? skillColor : '#64748b' }}
          >
            {skill.category || 'SKILL'}
          </span>
          <span
            className="font-bold text-[11px] transition-colors"
            style={{ color: isHovered ? skillColor : '#475569' }}
          >
            {skillLevel}%
          </span>
        </div>

        {/* Progress Bar matching user images */}
        <div className="w-full bg-slate-200/70 rounded-full h-1.5 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500 ease-out"
            style={{
              width: `${skillLevel}%`,
              backgroundColor: skillColor
            }}
          />
        </div>
      </div>
    </motion.div>
  );
}

export default function SkillsVisualization() {
  const portfolio = usePortfolio();
  const skills = portfolio?.skills || fallbackSkills;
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
        <div className="inline-flex items-center gap-2 bg-amber-50/90 border border-amber-200/70 rounded-full px-5 py-2 mb-4 shadow-sm">
          <Brain className="w-4 h-4 text-amber-600 shrink-0" />
          <span className="text-xs sm:text-sm text-amber-800 font-semibold font-mono tracking-tight">
            Core Competencies
          </span>
        </div>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-display mb-4 bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-600 bg-clip-text text-transparent tracking-tight">
          Technical Skills
        </h2>
        <p className="font-sans text-sm sm:text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
          Comprehensive technology stack across programming languages, AI/ML architectures, databases, and deployment platforms.
        </p>

        {/* Filter Pills */}
        <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2 p-1.5 bg-gray-100/90 rounded-2xl border border-gray-200/60 max-w-fit mx-auto mt-6 mb-8 md:mb-12 shadow-inner">
          {categories.map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`relative px-3.5 sm:px-5 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-bold font-mono tracking-wider transition-colors duration-300 cursor-pointer ${
                  isActive ? "text-amber-700" : "text-gray-600 hover:text-gray-900"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeSkillCategory"
                    className="absolute inset-0 bg-white rounded-xl shadow-sm border border-gray-200/70 -z-10"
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
      <motion.div layout className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5 sm:gap-4 md:gap-5">
        <AnimatePresence>
          {filteredSkills.map((skill, idx) => (
            <SkillCard key={skill.name} skill={skill} idx={idx} />
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
