import React, { useState, useEffect } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

export default function MouseFollower() {
  const [active, setActive] = useState(false);
  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const springXFast = useSpring(mouseX, { stiffness: 600, damping: 35, mass: 0.1 });
  const springYFast = useSpring(mouseY, { stiffness: 600, damping: 35, mass: 0.1 });

  const springXSlow = useSpring(mouseX, { stiffness: 180, damping: 24, mass: 0.3 });
  const springYSlow = useSpring(mouseY, { stiffness: 180, damping: 24, mass: 0.3 });

  useEffect(() => {
    const handleMove = (e) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      if (!active) setActive(true);
    };

    const handleLeave = () => setActive(false);

    window.addEventListener("mousemove", handleMove, { passive: true });
    window.addEventListener("mouseleave", handleLeave, { passive: true });
    return () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mouseleave", handleLeave);
    };
  }, [active, mouseX, mouseY]);

  if (!active) return null;

  return (
    <>
      {/* Center sharp glowing dot */}
      <motion.div
        className="fixed top-0 left-0 w-2.5 h-2.5 bg-amber-500 rounded-full pointer-events-none z-50 shadow-[0_0_8px_rgba(245,158,11,0.8)] will-change-transform"
        style={{
          x: springXFast,
          y: springYFast,
          translateX: "-50%",
          translateY: "-50%"
        }}
      />
      {/* Outer fluid aura ring */}
      <motion.div
        className="fixed top-0 left-0 w-10 h-10 border border-amber-500/40 bg-amber-500/5 rounded-full pointer-events-none z-40 backdrop-blur-[0.5px] will-change-transform"
        style={{
          x: springXSlow,
          y: springYSlow,
          translateX: "-50%",
          translateY: "-50%"
        }}
      />
    </>
  );
}
