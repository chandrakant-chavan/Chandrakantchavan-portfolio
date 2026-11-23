import { useState, useEffect } from 'react';

export function useIsMobile(breakpoint = 768) {
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth < breakpoint);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < breakpoint);
    let timer;
    check();
    const debounced = () => {
      clearTimeout(timer);
      timer = setTimeout(check, 150);
    };
    window.addEventListener('resize', debounced);
    window.addEventListener('orientationchange', check);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', debounced);
      window.removeEventListener('orientationchange', check);
    };
  }, [breakpoint]);

  return isMobile;
}

export default useIsMobile;

