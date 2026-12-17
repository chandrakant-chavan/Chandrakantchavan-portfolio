import React, { useCallback, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Brain,
  Code2,
  Database,
  GitBranch,
  GraduationCap,
  Pause,
  Play,
  Rocket,
  RotateCcw,
} from "lucide-react";
import Pipeline from "./ui/Pipeline";
import { usePortfolio } from "../context/PortfolioContext";

const DETAIL_ICONS = {
  graduation: GraduationCap,
  code: Code2,
  database: Database,
  brain: Brain,
  rocket: Rocket,
};

const CAREER_NODES = [
  {
    id: "bca-start",
    title: "Started BCA",
    description: "CS, DSA & 7.94 CGPA · 2023",
    icon: "graduation",
    duration: 950,
    stageLabel: "Stage 01 · Foundation",
    fullTitle: "Started BCA — Computer Science Foundations",
    period: "2023 – 2026",
    organization: "Bansilal Vithaldas Darbar Degree College · RCUB",
    details:
      "After completing PUC Science (74.5%) at SB Arts & KCP Science College, started BCA at BVDC Vijayapura (7.94 CGPA), building core mastery in Data Structures & Algorithms, DBMS, OOP, Web Technologies, Software Engineering, and AI.",
    tags: ["Data Structures", "DBMS", "OOP & Java", "Web Technologies", "7.94 CGPA"],
  },
  {
    id: "fullstack-projects",
    title: "Full-Stack Systems",
    description: "PHP, MySQL & OpenAI · 2025",
    icon: "code",
    duration: 1050,
    stageLabel: "Stage 02 · Web Platforms",
    fullTitle: "Full-Stack Systems — Production Web & Database Apps",
    period: "2025 – 2026",
    organization: "Full-Stack Engineering Projects",
    details:
      "Built the Campus Helpdesk System with role-based access control and full CRUD workflows, FitForge workout tracker backed by relational MySQL analytics, and CrazyBoy Creative AI Prompts integrating OpenAI image-to-prompt automation.",
    tags: ["PHP & MySQL", "React.js", "REST APIs", "OpenAI API", "RBAC & CRUD"],
  },
  {
    id: "mtd-intern",
    title: "Java Full Stack",
    description: "React · Spring Boot · Mongo",
    icon: "database",
    duration: 1150,
    stageLabel: "Stage 03A · MTD Internship",
    fullTitle: "Java Full Stack Intern — Enterprise Web Engineering",
    period: "Jan 2026 – Feb 2026",
    organization: "MTD, Mysuru",
    details:
      "Completed Java Full Stack Internship at MTD, Mysuru, building the EduFlow Student Enrollment System with React.js, Spring Boot, and MongoDB. Implemented RESTful APIs, responsive enrollment workflows, and scalable NoSQL data models.",
    tags: ["React.js", "Spring Boot", "Java", "MongoDB", "RESTful APIs"],
  },
  {
    id: "neuraleye-ai",
    title: "Edge AI & CV",
    description: "YOLOv11 · 35+ FPS · FastAPI",
    icon: "brain",
    duration: 1150,
    stageLabel: "Stage 03B · Applied AI/ML",
    fullTitle: "AI/ML & Edge Intelligence — NeuralEye 3D",
    period: "Nov 2026 – Present",
    organization: "NeuralEye 3D Intelligence",
    details:
      "Architected a hybrid Edge AI platform combining YOLOv11, PyTorch, ONNX Runtime Web, WebAssembly SIMD, WebGPU, SAHI, and multi-threaded Web Workers with Python FastAPI dual-engine inference delivering 35+ FPS at sub-30ms latency.",
    tags: ["YOLOv11 & PyTorch", "ONNX Runtime Web", "WebGPU & WASM", "FastAPI", "OpenCV"],
  },
  {
    id: "bca-graduate",
    title: "BCA Graduate",
    description: "6+ Projects · 8+ Certs",
    icon: "rocket",
    duration: 1200,
    stageLabel: "Stage 04 · Production Ready",
    fullTitle: "BCA Graduate — Industry-Ready Engineer",
    period: "2023 – 2026",
    organization: "RCUB Belagavi · 8+ Certifications",
    details:
      "Graduated Bachelor of Computer Applications (7.94 CGPA) backed by 6+ deployed projects, 2 internships, and 8+ verified certifications from IBM SkillsBuild, Google, MTD, uniathêna, GUVI|HCL, and PHN across AI/ML and Full-Stack engineering.",
    tags: ["6+ Deployed Projects", "2 Internships", "8+ Certifications", "AI/ML & Full-Stack"],
  },
];

const CAREER_EDGES = [
  ["bca-start", "fullstack-projects"],
  ["fullstack-projects", "mtd-intern"],
  ["fullstack-projects", "neuraleye-ai"],
  ["mtd-intern", "bca-graduate"],
  ["neuraleye-ai", "bca-graduate"],
];

export default function Timeline3D() {
  const portfolio = usePortfolio();
  const isDarkMode = portfolio?.isDarkMode ?? false;

  const pipelineRef = useRef(null);
  const [selectedId, setSelectedId] = useState("bca-graduate");
  const [isPaused, setIsPaused] = useState(false);
  const [completedIds, setCompletedIds] = useState([]);

  const selectedStage = useMemo(
    () => CAREER_NODES.find((node) => node.id === selectedId) || CAREER_NODES[4],
    [selectedId]
  );

  const SelectedIcon = DETAIL_ICONS[selectedStage.icon] || Rocket;

  const handleTogglePlay = useCallback(() => {
    if (!pipelineRef.current) return;
    if (isPaused) {
      pipelineRef.current.play();
      setIsPaused(false);
    } else {
      pipelineRef.current.pause();
      setIsPaused(true);
    }
  }, [isPaused]);

  const handleReplay = useCallback(() => {
    if (!pipelineRef.current) return;
    setCompletedIds([]);
    setIsPaused(false);
    pipelineRef.current.run();
  }, []);

  const handleNodeComplete = useCallback((node) => {
    setCompletedIds((prev) => (prev.includes(node.id) ? prev : [...prev, node.id]));
  }, []);

  const handlePipelineReset = useCallback(() => {
    setCompletedIds([]);
  }, []);

  const completedCount = completedIds.length;

  return (
    <div className="mt-14 md:mt-20">
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="text-center max-w-3xl mx-auto mb-8 md:mb-10 px-2"
      >
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-50 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-500/20 text-amber-700 dark:text-amber-400 text-[11px] font-bold tracking-[0.14em] uppercase mb-4">
          <GitBranch className="w-3.5 h-3.5" />
          <span>Milestones &amp; Evolution</span>
        </div>

        <h3 className="text-3xl sm:text-4xl md:text-5xl font-extrabold font-display tracking-tight text-gray-900 dark:text-white">
          Education &amp; Career{" "}
          <span className="text-amber-500">Journey</span>
        </h3>

        <p className="mt-3 text-sm sm:text-base text-gray-600 dark:text-zinc-400 leading-relaxed max-w-2xl mx-auto">
          An interactive progression pipeline from Computer Science fundamentals through full-stack
          and applied AI engineering to production systems.
        </p>
      </motion.div>

      {/* Main Interactive Pipeline Card */}
      <motion.div
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-7xl mx-auto rounded-2xl border border-gray-200/85 dark:border-white/10 bg-white dark:bg-[#111420] shadow-xl shadow-gray-200/45 dark:shadow-black/35 overflow-hidden"
      >
        {/* Top Toolbar */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-gray-100 dark:border-white/[0.06] bg-gray-50/70 dark:bg-white/[0.02] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.55)]" />
            <span className="font-mono text-xs sm:text-[13px] font-semibold text-gray-800 dark:text-zinc-200">
              career_pipeline.dag
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium bg-amber-50 dark:bg-amber-500/15 border border-amber-200/80 dark:border-amber-500/30 text-amber-700 dark:text-amber-300">
              {completedCount}/{CAREER_NODES.length} stages complete
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 ml-auto">
            <span className="hidden md:inline text-xs text-gray-500 dark:text-zinc-400 mr-1.5">
              Hover to trace lineage · Click node to inspect
            </span>

            <button
              type="button"
              onClick={handleTogglePlay}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-gray-200 dark:border-white/10 bg-white dark:bg-[#161a29] text-gray-700 dark:text-zinc-200 hover:border-amber-400/70 dark:hover:border-amber-500/40 hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
            >
              {isPaused ? (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span>Play</span>
                </>
              ) : (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>Pause</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-600 text-white shadow-sm shadow-amber-500/25 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Replay</span>
            </button>
          </div>
        </div>

        {/* Interactive DAG Graph */}
        <Pipeline
          ref={pipelineRef}
          nodes={CAREER_NODES}
          edges={CAREER_EDGES}
          direction="auto"
          theme={isDarkMode ? "dark" : "light"}
          accentColor="#f59e0b"
          nodeWidth={228}
          radius={14}
          speed={1}
          pace={1}
          rest={2400}
          autoplay={true}
          loop={true}
          beam={true}
          grid={true}
          interactive={true}
          selectedId={selectedId}
          onNodeSelect={(node) => setSelectedId(node.id)}
          onNodeComplete={handleNodeComplete}
          onReset={handlePipelineReset}
          className="border-b border-gray-100 dark:border-white/[0.06]"
        />

        {/* Bottom Controls + Stage Inspector */}
        <div className="p-4 sm:p-6 space-y-4">
          {/* Quick Stage Tabs (wraps cleanly across rows on mobile like reference) */}
          <div className="flex flex-wrap items-center gap-2">
            {CAREER_NODES.map((node, index) => {
              const active = node.id === selectedId;
              const numLabel = String(index + 1).padStart(2, "0");

              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedId(node.id)}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer border ${
                    active
                      ? "bg-gradient-to-r from-amber-500 to-yellow-500 border-amber-500 text-white shadow-md shadow-amber-500/20"
                      : "bg-gray-50/80 dark:bg-[#161a29] border-gray-200/80 dark:border-white/10 text-gray-700 dark:text-zinc-300 hover:bg-amber-50/70 dark:hover:bg-amber-500/10 hover:border-amber-200 dark:hover:border-amber-500/35 hover:text-amber-800 dark:hover:text-white"
                  }`}
                >
                  <span
                    className={`font-mono text-[10px] px-1.5 py-0.5 rounded-md ${
                      active
                        ? "bg-white/25 text-white"
                        : "bg-white dark:bg-white/[0.06] border border-gray-200/70 dark:border-white/10 text-gray-500 dark:text-zinc-400"
                    }`}
                  >
                    {numLabel}
                  </span>
                  <span>{node.title}</span>
                </button>
              );
            })}
          </div>

          {/* Selected Stage Detail Card */}
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedStage.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="rounded-xl border border-amber-200/80 dark:border-amber-500/25 bg-gradient-to-br from-amber-50/60 via-white to-amber-50/30 dark:from-amber-500/[0.08] dark:via-[#141826] dark:to-amber-500/[0.03] p-4 sm:p-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-md shadow-amber-500/25">
                    <SelectedIcon className="w-5 h-5" />
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-mono uppercase tracking-wider">
                      <span className="font-bold text-amber-600 dark:text-amber-400">
                        {selectedStage.stageLabel}
                      </span>
                      <span className="text-gray-400 dark:text-zinc-500">·</span>
                      <span className="text-gray-500 dark:text-zinc-400 normal-case tracking-normal font-sans font-medium">
                        {selectedStage.organization}
                      </span>
                    </div>

                    <h4 className="mt-1 text-base sm:text-lg font-bold text-gray-900 dark:text-white leading-snug">
                      {selectedStage.fullTitle}
                    </h4>
                  </div>
                </div>

                <span className="self-start shrink-0 px-3 py-1 rounded-full text-xs font-mono font-semibold border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300">
                  {selectedStage.period}
                </span>
              </div>

              <p className="mt-3.5 text-sm text-gray-600 dark:text-zinc-300 leading-relaxed">
                {selectedStage.details}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {selectedStage.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 rounded-md text-xs font-medium bg-white dark:bg-white/[0.05] border border-gray-200/80 dark:border-white/10 text-gray-700 dark:text-zinc-300 shadow-2xs"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
