import React, { useRef, useCallback } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import useIsMobile from '../hooks/useIsMobile';

export function TiltCard({
  children,
  className = "",
  maxTilt = 5,
  glareOpacity = 0.12,
  onClick
}) {
  const isMobile = useIsMobile();
  const cardRef = useRef(null);

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(50);
  const glareOp = useMotionValue(0);

  const springRotateX = useSpring(rotateX, { stiffness: 350, damping: 28, mass: 0.4 });
  const springRotateY = useSpring(rotateY, { stiffness: 350, damping: 28, mass: 0.4 });
  const springGlareOp = useSpring(glareOp, { stiffness: 350, damping: 30 });

  const glareBackground = useTransform(
    [glareX, glareY],
    ([x, y]) => `radial-gradient(circle at ${x}% ${y}%, rgba(245, 158, 11, 0.35), transparent 65%)`
  );

  const handleMouseMove = useCallback((e) => {
    if (isMobile || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    rotateX.set(((y - centerY) / centerY) * -maxTilt);
    rotateY.set(((x - centerX) / centerX) * maxTilt);
    glareX.set((x / rect.width) * 100);
    glareY.set((y / rect.height) * 100);
    glareOp.set(glareOpacity);
  }, [isMobile, maxTilt, glareOpacity, rotateX, rotateY, glareX, glareY, glareOp]);

  const handleMouseLeave = useCallback(() => {
    rotateX.set(0);
    rotateY.set(0);
    glareOp.set(0);
  }, [rotateX, rotateY, glareOp]);

  if (isMobile) {
    return (
      <div className={`relative ${className}`} onClick={onClick}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      style={{
        rotateX: springRotateX,
        rotateY: springRotateY,
        transformPerspective: 1000,
        transformStyle: "preserve-3d"
      }}
      className={`relative will-change-transform ${className}`}
    >
      <motion.div
        className="pointer-events-none absolute inset-0 rounded-[inherit] z-30"
        style={{
          opacity: springGlareOp,
          background: glareBackground
        }}
      />
      {children}
    </motion.div>
  );
}

export default TiltCard;
