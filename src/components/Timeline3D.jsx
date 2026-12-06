import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { milestones } from '../data/portfolioData';
import {
  GraduationCap,
  Code,
  Layers,
  Brain,
  Award
} from 'lucide-react';

const icons = [GraduationCap, Code, Layers, Brain, Award];

function TimelineItem({ item, Icon, isLeft }) {
  const itemRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: itemRef,
    offset: ["0 1", "0.5 0.5"]
  });

  const rotateY = useTransform(scrollYProgress, [0, 1], [isLeft ? -30 : 30, 0]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [0, 1]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.8, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [50, 0]);

  return (
    <div className={`relative flex items-center w-full justify-start md:justify-center ${
      isLeft ? "md:justify-start" : "md:justify-end"
    }`}>
      {/* Spacer for 2-column on desktop */}
      <div className={`hidden md:block w-1/2 ${isLeft ? "order-2" : "order-1"}`} />

      {/* Central milestone badge */}
      <motion.div
        ref={itemRef}
        style={{ scale, opacity }}
        className="absolute left-[32px] md:left-1/2 transform -translate-x-1/2 bg-white dark:bg-[#07080d] border-4 border-white dark:border-[#07080d] shadow-xl shadow-amber-500/20 w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center z-20 group"
      >
        <div className={`w-full h-full rounded-full ${item.color} flex items-center justify-center text-white shadow-inner relative overflow-hidden transition-transform duration-300 group-hover:scale-105`}>
          <Icon size={26} />
        </div>
      </motion.div>

      {/* Content Card */}
      <motion.div
        style={{ rotateY, opacity, scale, y, transformPerspective: 1000 }}
        className={`w-full md:w-[45%] pl-[80px] md:pl-0 ${
          isLeft ? "md:pr-10 order-1" : "md:pl-10 order-2"
        } z-10 relative`}
      >
        {/* Triangle arrow on desktop */}
        <div
          className={`hidden md:block absolute top-1/2 -mt-2 w-0 h-0 border-y-8 border-y-transparent ${
            isLeft ? "right-8 border-l-8 border-l-white dark:border-l-[#111420]" : "left-8 border-r-8 border-r-white dark:border-r-[#111420]"
          } z-30`}
        />

        <div className="bg-white dark:bg-[#111420] p-5 md:p-6 rounded-2xl shadow-xl shadow-gray-200/50 dark:shadow-[0_10px_30px_rgba(0,0,0,0.45)] hover:shadow-amber-500/10 border border-gray-100 dark:border-white/[0.08] hover:border-amber-200 dark:hover:border-amber-500/40 transition-all duration-300 group hover:-translate-y-1">
          <div className="flex items-start gap-3 mb-3 flex-wrap">
            <span className={`inline-flex items-center justify-center min-w-[130px] px-3.5 py-1.5 text-white text-xs md:text-sm font-mono font-semibold rounded-full ${item.color} shadow-md whitespace-nowrap tracking-wide`}>
              {item.year}
            </span>
            <h4 className="text-base md:text-xl font-display font-bold text-gray-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors flex-1 min-w-[200px]">
              {item.title}
            </h4>
          </div>
          <p className="text-sm md:text-base text-gray-600 dark:text-zinc-400 leading-relaxed font-normal">
            {item.description}
          </p>
        </div>
      </motion.div>
    </div>
  );
}

export default function Timeline3D() {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end end"]
  });

  const lineHeight = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <div
      ref={containerRef}
      className="relative w-full max-w-4xl mx-auto pt-10 pb-2 px-4 md:px-0 mt-6"
      style={{ position: "relative" }}
    >
      <div className="text-center mb-14">
        <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-200/50 dark:border-amber-500/25 mb-3 uppercase tracking-wider font-mono">
          <GraduationCap size={14} className="text-amber-500" />
          Milestones & Evolution
        </span>
        <h3 className="text-2xl sm:text-3xl md:text-4xl font-display font-bold text-gray-900 dark:text-white">
          Education & Career Journey
        </h3>
      </div>

      <div className="relative" style={{ perspective: "1000px", position: "relative" }}>
        {/* Animated timeline central bar */}
        <div className="absolute left-[32px] md:left-1/2 top-0 bottom-0 w-1 bg-gray-200/80 dark:bg-white/10 transform -translate-x-1/2 rounded-full overflow-hidden">
          <motion.div
            className="w-full bg-gradient-to-b from-amber-400 via-amber-500 to-yellow-600 shadow-sm"
            style={{ height: lineHeight, originY: 0 }}
          />
        </div>

        <div className="relative z-10 space-y-12 md:space-y-24">
          {milestones.map((m, idx) => {
            const Icon = icons[idx] || Award;
            const isLeft = m.align === "left";
            return <TimelineItem key={idx} item={m} Icon={Icon} isLeft={isLeft} />;
          })}
        </div>
      </div>
    </div>
  );
}
