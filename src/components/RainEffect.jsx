import React, { useRef, useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CloudRain, CloudOff, Sparkles, Droplets, Cpu, Layers } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import useIsMobile from '../hooks/useIsMobile';

export default function RainEffect() {
  const isMobile = useIsMobile();
  const portfolio = usePortfolio();
  const showHeroBadges = portfolio?.showHeroBadges ?? false;
  const setShowHeroBadges = portfolio?.setShowHeroBadges || (() => { });

  const canvasRef = useRef(null);
  const rainDropsRef = useRef([]);
  const splashParticlesRef = useRef([]);
  const animFrameRef = useRef(undefined);
  const isTabVisibleRef = useRef(true);
  const userToggledTechRef = useRef(false);

  const mousePosRef = useRef({
    x: -1000,
    y: -1000,
    vx: 0,
    lastX: -1000
  });

  const [rainActive, setRainActive] = useState(true);
  const [rainDensity, setRainDensity] = useState("normal"); // light, normal, heavy
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [techAtmosphereActive, setTechAtmosphereActive] = useState(() => !isMobile);

  useEffect(() => {
    if (!userToggledTechRef.current) {
      setTechAtmosphereActive(!isMobile);
    }
  }, [isMobile]);

  const handleMouseMove = useCallback((e) => {
    const m = mousePosRef.current;
    const dx = e.clientX - m.lastX;
    m.vx = 0.1 * dx;
    m.lastX = e.clientX;
    m.x = e.clientX;
    m.y = e.clientY;
  }, []);

  useEffect(() => {
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [handleMouseMove]);

  // Tab visibility management: Stop animation when user switches tabs (saves 100% CPU)
  useEffect(() => {
    const handleVisibility = () => {
      isTabVisibleRef.current = !document.hidden;
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  useEffect(() => {
    if (!rainActive) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const mult = rainDensity === "heavy" ? 1.4 : rainDensity === "light" ? 0.6 : 1;

    const initRain = () => {
      const drops = [];
      const maxDrops = width < 640 ? 35 : 120;
      const count = Math.min(maxDrops, Math.floor(((width * height) / (width < 640 ? 22000 : 16000)) * mult));
      for (let i = 0; i < count; i++) {
        const rand = Math.random();
        const layer = rand < 0.45 ? 0 : rand < 0.8 ? 1 : 2;
        let len, spd, w;
        if (layer === 0) {
          len = 10 + Math.random() * 8;
          spd = 5 + Math.random() * 6;
          w = 0.5;
        } else if (layer === 1) {
          len = 16 + Math.random() * 12;
          spd = 8 + Math.random() * 8;
          w = 0.8;
        } else {
          len = 22 + Math.random() * 18;
          spd = 11 + Math.random() * 10;
          w = 1.1;
        }
        drops.push({
          x: Math.random() * (width + 100) - 50,
          y: Math.random() * (height + 200) - 200,
          length: len,
          speed: spd,
          width: w,
          layer,
          windOffset: 0.2 * (Math.random() - 0.5)
        });
      }
      rainDropsRef.current = drops;
    };
    initRain();

    const handleResize = () => {
      if (canvas) {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
        initRain();
      }
    };
    window.addEventListener("resize", handleResize);

    const triggerSplash = (x, y, layer) => {
      if (layer === 0 || splashParticlesRef.current.length > 20) return;
      splashParticlesRef.current.push({
        x,
        y: y - 2,
        vx: 1.5 * (Math.random() - 0.5),
        vy: -1.2 * Math.random() - 0.8,
        opacity: 0.6,
        size: layer === 2 ? 1.5 : 1.0
      });
    };

    let lastTime = performance.now();
    const render = (time) => {
      if (!isTabVisibleRef.current) {
        animFrameRef.current = requestAnimationFrame(render);
        return;
      }

      const delta = Math.min((time - lastTime) / 16.67, 1.8);
      lastTime = time;
      ctx.clearRect(0, 0, width, height);

      const sec = 0.001 * time;
      const baseWind = 0.6 + 0.3 * Math.sin(0.8 * sec);
      const m = mousePosRef.current;
      m.vx *= 0.9;

      const drops = rainDropsRef.current;

      // Group drops by layer and batch draw in 3 single draw calls (Zero GC pressure)
      const layers = [[], [], []];
      for (let i = 0; i < drops.length; i++) {
        const drop = drops[i];
        let wind = baseWind + drop.windOffset;
        if (m.x > 0 && m.y > 0) {
          const dist = Math.hypot(drop.x - m.x, drop.y - m.y);
          if (dist < 80) {
            wind += m.vx * (1 - dist / 80) * 0.3;
          }
        }

        const endX = drop.x + wind * (0.12 * drop.length);
        const endY = drop.y + drop.length;
        layers[drop.layer].push(drop.x, drop.y, endX, endY);

        drop.y += drop.speed * delta;
        drop.x += wind * delta;

        if (drop.y + drop.length >= height - 6) {
          triggerSplash(endX, height - 2, drop.layer);
          drop.y = -drop.length - 20 * Math.random();
          drop.x = Math.random() * (width + 100) - 50;
        }
        if (drop.x > width + 60) drop.x = -40;
        else if (drop.x < -60) drop.x = width + 40;
      }

      // Draw Layer 0 (Distant Light Rain)
      if (layers[0].length > 0) {
        ctx.beginPath();
        for (let i = 0; i < layers[0].length; i += 4) {
          ctx.moveTo(layers[0][i], layers[0][i + 1]);
          ctx.lineTo(layers[0][i + 2], layers[0][i + 3]);
        }
        ctx.strokeStyle = "rgba(200, 225, 255, 0.22)";
        ctx.lineWidth = 0.6;
        ctx.stroke();
      }

      // Draw Layer 1 (Midground Rain)
      if (layers[1].length > 0) {
        ctx.beginPath();
        for (let i = 0; i < layers[1].length; i += 4) {
          ctx.moveTo(layers[1][i], layers[1][i + 1]);
          ctx.lineTo(layers[1][i + 2], layers[1][i + 3]);
        }
        ctx.strokeStyle = "rgba(220, 235, 255, 0.45)";
        ctx.lineWidth = 0.9;
        ctx.stroke();
      }

      // Draw Layer 2 (Crisp Foreground Rain)
      if (layers[2].length > 0) {
        ctx.beginPath();
        for (let i = 0; i < layers[2].length; i += 4) {
          ctx.moveTo(layers[2][i], layers[2][i + 1]);
          ctx.lineTo(layers[2][i + 2], layers[2][i + 3]);
        }
        ctx.strokeStyle = "rgba(240, 248, 255, 0.68)";
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      // Draw and update Splashes
      const splashes = splashParticlesRef.current;
      if (splashes.length > 0) {
        ctx.beginPath();
        for (let i = splashes.length - 1; i >= 0; i--) {
          const sp = splashes[i];
          sp.vy += 0.2 * delta;
          sp.x += sp.vx * delta;
          sp.y += sp.vy * delta;
          sp.opacity -= 0.04 * delta;
          if (sp.opacity <= 0 || sp.y > height) {
            splashes.splice(i, 1);
          } else {
            ctx.rect(sp.x, sp.y, sp.size, sp.size);
          }
        }
        ctx.fillStyle = "rgba(225, 240, 255, 0.5)";
        ctx.fill();
      }

      animFrameRef.current = requestAnimationFrame(render);
    };

    animFrameRef.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener("resize", handleResize);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [rainActive, rainDensity]);

  return (
    <div
      className="fixed inset-0 pointer-events-none z-[80] overflow-hidden"
      style={{
        maxWidth: "100vw",
        width: "100vw",
        overflowX: "clip",
        contain: "paint"
      }}
    >
      {/* Floating Tech Atmosphere Badges (matched to reference repo) */}
      {techAtmosphereActive && (
        <div
          className="absolute inset-0 pointer-events-none overflow-hidden select-none block"
          style={{
            maxWidth: "100vw",
            width: "100vw",
            overflowX: "clip",
            contain: "paint"
          }}
        >
          {/* Tech Glyph 1: <developer /> - Upper Left to Right */}
          <motion.div
            className="absolute top-4 sm:top-7 select-none pointer-events-none"
            initial={{ x: "-20vw" }}
            animate={{ x: "110vw" }}
            transition={{ duration: 65, repeat: Infinity, ease: "linear" }}
          >
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/75 dark:bg-[#111420]/75 backdrop-blur-md border border-amber-300/40 dark:border-amber-500/35 text-amber-700/80 dark:text-amber-300/90 font-mono text-[11px] font-semibold shadow-sm hover:shadow-md transition-shadow">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>{"<developer />"}</span>
            </div>
          </motion.div>

          {/* Tech Glyph 2: { AI / ML } - Upper Right to Left */}
          <motion.div
            className="absolute top-10 sm:top-14 select-none pointer-events-none hidden sm:block"
            initial={{ x: "110vw" }}
            animate={{ x: "-25vw" }}
            transition={{ duration: 75, repeat: Infinity, ease: "linear", delay: 5 }}
          >
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/75 dark:bg-[#111420]/75 backdrop-blur-md border border-yellow-300/40 dark:border-yellow-500/35 text-yellow-700/80 dark:text-yellow-300/90 font-mono text-[11px] font-semibold shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
              <span>{"{ AI / ML }"}</span>
            </div>
          </motion.div>

          {/* Tech Glyph 3: () => deploy() - Gliding across center */}
          <motion.div
            className="absolute top-2 sm:top-4 select-none pointer-events-none"
            initial={{ x: "25vw" }}
            animate={{ x: "115vw" }}
            transition={{ duration: 80, repeat: Infinity, ease: "linear" }}
          >
            <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/70 dark:bg-[#111420]/70 backdrop-blur-md border border-orange-300/30 dark:border-orange-500/30 text-orange-700/75 dark:text-orange-300/85 font-mono text-[10px] font-medium shadow-xs">
              <span>{"() => deploy()"}</span>
            </div>
          </motion.div>

          {/* Tech Glyph 4: React 19 - Subtle drifting badge */}
          <motion.div
            className="absolute top-16 sm:top-24 select-none pointer-events-none hidden sm:block"
            initial={{ x: "80vw" }}
            animate={{ x: "-20vw" }}
            transition={{ duration: 90, repeat: Infinity, ease: "linear" }}
          >
            <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/70 dark:bg-[#111420]/70 backdrop-blur-md border border-cyan-300/35 dark:border-cyan-500/30 text-cyan-800/75 dark:text-cyan-300/85 font-mono text-[10px] font-medium shadow-xs">
              <span className="text-cyan-500">⚛</span>
              <span>React 19</span>
            </div>
          </motion.div>

          {/* Tech Glyph 5: // 01001001 - Binary Matrix accent */}
          <motion.div
            className="absolute top-6 sm:top-10 select-none pointer-events-none"
            initial={{ x: "50vw" }}
            animate={{ x: "110vw" }}
            transition={{ duration: 85, repeat: Infinity, ease: "linear" }}
          >
            <div className="px-2 py-0.5 rounded-md bg-amber-50/60 dark:bg-[#111420]/65 backdrop-blur-xs border border-amber-200/30 dark:border-amber-500/25 text-amber-600/60 dark:text-amber-400/70 font-mono text-[9px] tracking-wider">
              {"// 01001001"}
            </div>
          </motion.div>

          {/* Tech Glyph 6: λ full-stack */}
          <motion.div
            className="absolute top-8 sm:top-12 select-none pointer-events-none"
            initial={{ x: "95vw" }}
            animate={{ x: "-25vw" }}
            transition={{ duration: 88, repeat: Infinity, ease: "linear" }}
          >
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/70 dark:bg-[#111420]/70 backdrop-blur-md border border-amber-300/30 dark:border-amber-500/30 text-amber-700/70 dark:text-amber-300/80 font-mono text-[10px]">
              <span className="text-amber-500 font-bold">λ</span>
              <span>full-stack</span>
            </div>
          </motion.div>

          {/* Subtle Ambient Tech Particles / Glowing Circuit Nodes */}
          <div className="absolute top-1/6 left-1/5 w-2 h-2 rounded-full bg-amber-400/40 blur-[1px] animate-pulse" />
          <div className="absolute top-1/4 right-1/4 w-1.5 h-1.5 rounded-full bg-yellow-400/50 blur-[1px] animate-ping" />
          <div className="absolute top-1/8 right-1/3 w-1 h-1 rounded-full bg-orange-400/45 blur-[0.5px] animate-pulse" />
        </div>
      )}

      {/* Atmospheric Rain Canvas */}
      {rainActive && (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none block"
          style={{ willChange: "transform" }}
        />
      )}

      {/* Atmospheric FX Controller Pill (Bottom-left on mobile, top-right on desktop) */}
      <div className="fixed bottom-9 left-4 sm:bottom-auto sm:left-auto sm:top-20 sm:right-6 pointer-events-auto z-40">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setSettingsOpen(!settingsOpen)}
          className={`w-9 h-9 sm:w-11 sm:h-11 rounded-full backdrop-blur-md border transition-all duration-300 shadow-lg flex items-center justify-center cursor-pointer ${rainActive
            ? "bg-white/95 sm:bg-amber-50/90 dark:bg-[#111420]/90 text-amber-500 dark:text-amber-400 border-amber-200/80 sm:border-amber-300 dark:border-amber-500/40 hover:bg-white sm:hover:bg-amber-100 dark:hover:bg-[#171b2b] shadow-amber-500/10 sm:shadow-amber-500/15"
            : "bg-white/90 dark:bg-[#111420]/90 text-gray-400 dark:text-zinc-500 border-gray-200 dark:border-white/10 hover:text-gray-600 dark:hover:text-zinc-300"
            }`}
          title="Atmospheric Weather Controls"
          aria-label="Toggle weather effects"
        >
          {rainActive ? (
            <CloudRain className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500 dark:text-amber-400" />
          ) : (
            <CloudOff className="w-4 h-4 sm:w-5 sm:h-5" />
          )}
        </motion.button>

        <AnimatePresence>
          {settingsOpen && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.94 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="absolute left-0 bottom-full mb-3 sm:left-auto sm:right-0 sm:bottom-auto sm:top-full sm:mt-3 w-64 p-3.5 bg-white/95 dark:bg-[#111420]/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-amber-100 dark:border-white/10 text-gray-800 dark:text-zinc-200 space-y-3.5 z-50 select-none"
            >
              {/* Header: Atmospheric FX */}
              <div className="flex items-center justify-between pb-2.5 border-b border-gray-100 dark:border-white/10">
                <span className="text-xs sm:text-sm font-bold text-gray-800 dark:text-white flex items-center gap-1.5 font-display">
                  <Sparkles className="w-4 h-4 text-amber-500 fill-amber-500/20" />
                  Atmospheric FX
                </span>
                <button
                  onClick={() => setRainActive(!rainActive)}
                  className={`text-xs px-3 py-1 rounded-full font-bold transition-all cursor-pointer ${rainActive
                    ? "bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 hover:bg-amber-200 dark:hover:bg-amber-500/30 shadow-xs"
                    : "bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-zinc-400 hover:bg-gray-200 dark:hover:bg-white/20"
                    }`}
                >
                  {rainActive ? "Disable" : "Enable"}
                </button>
              </div>

              {/* Rain Density */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-gray-500 dark:text-zinc-400 flex items-center gap-1.5 font-sans">
                  <Droplets className="w-3.5 h-3.5 text-sky-500" />
                  Rain Density
                </div>
                <div className="grid grid-cols-3 gap-1 bg-gray-100/90 dark:bg-white/[0.06] p-1 rounded-xl">
                  {["light", "normal", "heavy"].map((d) => (
                    <button
                      key={d}
                      onClick={() => {
                        setRainDensity(d);
                        if (!rainActive) setRainActive(true);
                      }}
                      className={`text-xs py-1.5 rounded-lg font-bold capitalize transition-all cursor-pointer ${rainDensity === d && rainActive
                        ? "bg-white dark:bg-amber-500/20 text-amber-600 dark:text-amber-300 shadow-xs scale-[1.02]"
                        : "text-gray-500 dark:text-zinc-400 hover:text-gray-800 dark:hover:text-white"
                        }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tech Atmosphere Toggle */}
              <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-white/10">
                <span className="text-xs font-semibold text-gray-600 dark:text-zinc-300 flex items-center gap-1.5 font-sans">
                  <Cpu className="w-3.5 h-3.5 text-amber-500" />
                  Tech Atmosphere
                </span>
                <button
                  onClick={() => {
                    userToggledTechRef.current = true;
                    setTechAtmosphereActive((prev) => !prev);
                  }}
                  className={`text-xs px-3 py-1 rounded-full font-bold transition-all cursor-pointer ${techAtmosphereActive
                    ? "bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 hover:bg-amber-200 dark:hover:bg-amber-500/30 shadow-xs"
                    : "bg-gray-100 dark:bg-white/10 text-gray-500 dark:text-zinc-400 hover:bg-gray-200 dark:hover:bg-white/20"
                    }`}
                >
                  {techAtmosphereActive ? "Visible" : "Hidden"}
                </button>
              </div>

              {/* Floating Badges Toggle */}
              <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-white/10">
                <span className="text-xs font-semibold text-gray-600 dark:text-zinc-300 flex items-center gap-1.5 font-sans">
                  <Layers className="w-3.5 h-3.5 text-amber-500" />
                  Floating Badges
                </span>
                <button
                  onClick={() => setShowHeroBadges(!showHeroBadges)}
                  className={`text-xs px-3 py-1 rounded-full font-bold transition-all cursor-pointer ${showHeroBadges
                    ? "bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 hover:bg-amber-200 dark:hover:bg-amber-500/30 shadow-xs"
                    : "bg-gray-100 dark:bg-white/10 text-gray-500 dark:text-zinc-400 hover:bg-gray-200 dark:hover:bg-white/20"
                    }`}
                >
                  {showHeroBadges ? "Visible" : "Hidden"}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
