import React, { useState, useEffect } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

export default function MouseFollower() {
  const [active, setActive] = useState(false);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springXFast = useSpring(mouseX, { stiffness: 500, damping: 30 });
  const springYFast = useSpring(mouseY, { stiffness: 500, damping: 30 });

  const springXSlow = useSpring(mouseX, { stiffness: 150, damping: 20 });
  const springYSlow = useSpring(mouseY, { stiffness: 150, damping: 20 });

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

  return (
    <>
      <motion.div
        className="fixed top-0 left-0 w-6 h-6 bg-amber-500/30 rounded-full pointer-events-none z-50 mix-blend-difference will-change-transform"
        style={{
          x: springXFast,
          y: springYFast,
          translateX: "-50%",
          translateY: "-50%",
          opacity: active ? 1 : 0
        }}
      />
      <motion.div
        className="fixed top-0 left-0 w-12 h-12 border border-amber-400/50 rounded-full pointer-events-none z-40 will-change-transform"
        style={{
          x: springXSlow,
          y: springYSlow,
          translateX: "-50%",
          translateY: "-50%",
          opacity: active ? 1 : 0
        }}
      />
    </>
  );
}
