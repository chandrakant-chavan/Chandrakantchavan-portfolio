import React, { useEffect, useRef, useState } from 'react';

/**
 * Counts up smoothly from 0 when scrolled into view while preserving suffixes like "+" or "%".
 * Non-numeric values (e.g. "BCA") render directly without animation.
 */
export default function CountUp({ value, duration = 1400 }) {
  const strValue = String(value ?? '');
  const match = strValue.match(/^(\d+)(.*)$/);
  const target = match ? parseInt(match[1], 10) : 0;
  const suffix = match ? match[2] : '';
  const ref = useRef(null);
  const [n, setN] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el || !match) return;

    const reduce =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduce || typeof IntersectionObserver === 'undefined') {
      setN(target);
      return;
    }

    let raf = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const tick = (now) => {
          const p = Math.min((now - start) / duration, 1);
          setN(Math.round(target * (1 - Math.pow(1 - p, 3))));
          if (p < 1) {
            raf = requestAnimationFrame(tick);
          }
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [strValue, duration]);

  if (!match) return <>{strValue}</>;

  return (
    <>
      <span ref={ref} aria-hidden="true" className="tabular-nums">
        {n}
        {suffix}
      </span>
      <span className="sr-only">{strValue}</span>
    </>
  );
}
