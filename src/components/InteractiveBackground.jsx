import React, { useEffect, useCallback } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { usePortfolio } from '../context/PortfolioContext';

export default function InteractiveBackground() {
  const portfolio = usePortfolio();
  const isDarkMode = portfolio?.isDarkMode ?? false;
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springX = useSpring(mouseX, { stiffness: 60, damping: 25 });
  const springY = useSpring(mouseY, { stiffness: 60, damping: 25 });

  const handleMouseMove = useCallback((e) => {
    // Subtle parallax offset (-25px to +25px)
    const x = ((e.clientX / window.innerWidth) - 0.5) * 50;
    const y = ((e.clientY / window.innerHeight) - 0.5) * 50;
    mouseX.set(x);
    mouseY.set(y);
  }, [mouseX, mouseY]);

  useEffect(() => {
    let frameId;
    const onMove = (e) => {
      if (!frameId) {
        frameId = requestAnimationFrame(() => {
          handleMouseMove(e);
          frameId = 0;
        });
      }
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", onMove);
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, [handleMouseMove]);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-[-1]">
      {/* Hardware-accelerated ambient ambient glow */}
      <motion.div
        className={`absolute -top-[20%] -left-[20%] w-[140%] h-[140%] pointer-events-none will-change-transform ${
          isDarkMode ? "opacity-30" : "opacity-20"
        }`}
        style={{
          background: isDarkMode
            ? "radial-gradient(circle at 50% 50%, rgba(245, 158, 11, 0.14) 0%, rgba(217, 119, 6, 0.06) 35%, transparent 70%)"
            : "radial-gradient(circle at 50% 50%, #fef3c7 0%, #fde68a 25%, #fcd34d 45%, transparent 70%)",
          x: springX,
          y: springY
        }}
      />

      {/* Floating subtle ambient particles */}
      {[...Array(4)].map((_, i) => (
        <motion.div
          key={i}
          className="fixed w-2 h-2 bg-amber-400 rounded-full opacity-35 will-change-transform"
          style={{
            left: `${20 + 20 * i}%`,
            top: `${25 + (i % 2) * 45}%`
          }}
          animate={{
            x: [0, 20, -15, 0],
            y: [0, -15, 20, 0],
            scale: [1, 1.15, 0.9, 1],
            opacity: [0.3, 0.6, 0.25, 0.3]
          }}
          transition={{
            duration: 10 + 2 * i,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 0.8 * i
          }}
        />
      ))}

      <div className="absolute inset-0 opacity-[0.03] interactive-grid pointer-events-none" />
    </div>
  );
}
