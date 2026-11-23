import React, { useEffect, useCallback } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

export default function InteractiveBackground() {
  const mouseX = useMotionValue(50);
  const mouseY = useMotionValue(50);

  const springX = useSpring(mouseX, { stiffness: 100, damping: 30 });
  const springY = useSpring(mouseY, { stiffness: 100, damping: 30 });

  const gradient = useTransform(
    [springX, springY],
    ([x, y]) => `radial-gradient(circle at ${x}% ${y}%, #fef3c7 0%, #fde68a 25%, #fcd34d 50%, #ffffff 100%)`
  );

  const gridX = useTransform(springX, (v) => 0.01 * v);
  const gridY = useTransform(springY, (v) => 0.01 * v);

  const handleMouseMove = useCallback((e) => {
    const x = (e.clientX / window.innerWidth) * 100;
    const y = (e.clientY / window.innerHeight) * 100;
    mouseX.set(50 + 0.05 * (x - 50));
    mouseY.set(50 + 0.05 * (y - 50));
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
      <motion.div
        className="absolute inset-0 opacity-10 will-change-transform"
        style={{ background: gradient }}
      />
      {[...Array(5)].map((_, i) => (
        <motion.div
          key={i}
          className="fixed w-2 h-2 bg-amber-400 rounded-full opacity-40 will-change-transform"
          style={{
            left: `${20 + 15 * i}%`,
            top: `${30 + (i % 2) * 40}%`
          }}
          animate={{
            x: [0, 30, -20, 0],
            y: [0, -20, 30, 0],
            scale: [1, 1.2, 0.8, 1],
            opacity: [0.4, 0.8, 0.3, 0.4]
          }}
          transition={{
            duration: 8 + 2 * i,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 0.5 * i
          }}
        />
      ))}
      <motion.div
        className="absolute inset-0 opacity-5 interactive-grid will-change-transform"
        style={{ x: gridX, y: gridY }}
      />
    </div>
  );
}
