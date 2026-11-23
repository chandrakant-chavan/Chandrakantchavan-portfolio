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
  const color = skill.color || '#f59e0b';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.3, delay: 0.015 * idx }}
      whileHover={{ y: -4, scale: 1.02 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative rounded-[26px] p-4 sm:p-5 border transition-all duration-300 flex flex-col items-center justify-between min-h-[148px] sm:min-h-[162px] cursor-default will-change-transform"
      style={{
        backgroundColor: isHovered ? `${color}14` : 'rgba(255, 255, 255, 0.95)',
        borderColor: isHovered ? `${color}45` : 'rgba(241, 245, 249, 0.9)',
        boxShadow: isHovered
          ? `0 12px 26px -6px ${color}35, 0 6px 12px -4px ${color}20`
          : '-2px -2px 10px rgba(255, 255, 255, 1), 0 4px 16px rgba(0, 0, 0, 0.04)'
      }}
    >
      {/* PRO Badge in top right */}
      {skill.isPro && (
        <span className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold font-mono tracking-wide bg-sky-50 text-sky-600 border border-sky-200/80 shadow-2xs">
          <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-pulse" />
          PRO
        </span>
      )}

      {/* Top Squircle Icon Badge */}
      <div
        className="w-12 h-12 sm:w-13 sm:h-13 rounded-2xl flex items-center justify-center transition-all duration-300 group-hover:scale-110 shadow-xs"
        style={{
          backgroundColor: isHovered ? `${color}25` : `${color}15`,
          border: `1px solid ${color}35`
        }}
      >
        <Icon
          className="w-6 h-6 sm:w-6.5 sm:h-6.5 transition-transform duration-300 group-hover:rotate-6"
          style={{ color: color }}
        />
      </div>

      {/* Skill Name */}
      <h3
        className="font-display font-bold text-xs sm:text-sm md:text-base transition-colors text-center mt-2.5 mb-1 line-clamp-1"
        style={{ color: isHovered ? color : '#111827' }}
      >
        {skill.name}
      </h3>

      {/* Purpose / Use Pill */}
      <div className="w-full flex justify-center mt-auto pt-1">
        <span
          className="inline-block px-3 py-1 rounded-full text-[11px] sm:text-xs font-medium transition-all font-sans text-center truncate max-w-full shadow-2xs"
          style={{
            backgroundColor: isHovered ? `${color}20` : 'rgba(249, 250, 251, 0.9)',
            color: isHovered ? color : '#6b7280',
            borderColor: isHovered ? `${color}40` : 'rgba(229, 231, 235, 0.7)',
            borderWidth: '1px',
            borderStyle: 'solid'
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
