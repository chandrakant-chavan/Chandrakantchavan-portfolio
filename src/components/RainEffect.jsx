import React, { useRef, useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CloudRain, CloudOff, Sparkles, Droplets, Snowflake, Cpu, Layers } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

export default function RainEffect() {
  const portfolio = usePortfolio();
  const showHeroBadges = portfolio?.showHeroBadges ?? false;
  const setShowHeroBadges = portfolio?.setShowHeroBadges || (() => {});
  const isDarkMode = portfolio?.isDarkMode ?? false;

  const canvasRef = useRef(null);
  const rainDropsRef = useRef([]);
  const splashParticlesRef = useRef([]);
  const snowFlakesRef = useRef([]);
  const animFrameRef = useRef(undefined);
  const isTabVisibleRef = useRef(true);
  const isDarkModeRef = useRef(isDarkMode);

  useEffect(() => {
    isDarkModeRef.current = isDarkMode;
  }, [isDarkMode]);

  const mousePosRef = useRef({
    x: -1000,
    y: -1000,
    vx: 0,
    lastX: -1000
  });

  const [fxActive, setFxActive] = useState(true);
  const [rainActive, setRainActive] = useState(false);
  const [rainDensity, setRainDensity] = useState("normal"); // light, normal, heavy
  const [snowActive, setSnowActive] = useState(true);
  const [snowDensity, setSnowDensity] = useState("normal"); // light, normal, heavy
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [techAtmosphereActive, setTechAtmosphereActive] = useState(true);

  const weatherRunning = fxActive && (rainActive || snowActive);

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
    if (!weatherRunning) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const rainMult = rainDensity === "heavy" ? 1.4 : rainDensity === "light" ? 0.6 : 1;
    const snowMult = snowDensity === "heavy" ? 1.55 : snowDensity === "light" ? 0.55 : 1;

    const initRain = () => {
      if (!rainActive) {
        rainDropsRef.current = [];
        splashParticlesRef.current = [];
        return;
      }
      const drops = [];
      const maxDrops = width < 640 ? 35 : 120;
      const count = Math.min(maxDrops, Math.floor(((width * height) / (width < 640 ? 22000 : 16000)) * rainMult));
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

    const initSnow = () => {
      if (!snowActive) {
        snowFlakesRef.current = [];
        return;
      }
      const flakes = [];
      const maxFlakes = width < 640 ? 40 : 115;
      const count = Math.min(maxFlakes, Math.floor(((width * height) / (width < 640 ? 18000 : 14000)) * snowMult));
      for (let i = 0; i < count; i++) {
        const rand = Math.random();
        const layer = rand < 0.48 ? 0 : rand < 0.85 ? 1 : 2;
        let radius, speed, swayAmp;
        if (layer === 0) {
          radius = 1.2 + Math.random() * 1.0;
          speed = 0.55 + Math.random() * 0.55;
          swayAmp = 0.25 + Math.random() * 0.25;
        } else if (layer === 1) {
          radius = 2.2 + Math.random() * 1.4;
          speed = 0.95 + Math.random() * 0.85;
          swayAmp = 0.4 + Math.random() * 0.35;
        } else {
          radius = 3.6 + Math.random() * 1.8;
          speed = 1.5 + Math.random() * 1.0;
          swayAmp = 0.55 + Math.random() * 0.4;
        }
        flakes.push({
          x: Math.random() * (width + 80) - 40,
          y: Math.random() * (height + 120) - 120,
          radius,
          speed,
          layer,
          phase: Math.random() * Math.PI * 2,
          swayFreq: 0.6 + Math.random() * 0.9,
          swayAmp,
          rotation: Math.random() * Math.PI,
          rotSpeed: (Math.random() - 0.5) * 0.025
        });
      }
      snowFlakesRef.current = flakes;
    };

    initRain();
    initSnow();

    const handleResize = () => {
      if (canvas) {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
        initRain();
        initSnow();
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
      const dark = isDarkModeRef.current;

      // 1. Render Rain (if active)
      if (rainActive) {
        const drops = rainDropsRef.current;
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

        if (layers[0].length > 0) {
          ctx.beginPath();
          for (let i = 0; i < layers[0].length; i += 4) {
            ctx.moveTo(layers[0][i], layers[0][i + 1]);
            ctx.lineTo(layers[0][i + 2], layers[0][i + 3]);
          }
          ctx.strokeStyle = dark ? "rgba(200, 225, 255, 0.25)" : "rgba(148, 195, 235, 0.32)";
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }

        if (layers[1].length > 0) {
          ctx.beginPath();
          for (let i = 0; i < layers[1].length; i += 4) {
            ctx.moveTo(layers[1][i], layers[1][i + 1]);
            ctx.lineTo(layers[1][i + 2], layers[1][i + 3]);
          }
          ctx.strokeStyle = dark ? "rgba(220, 235, 255, 0.45)" : "rgba(125, 185, 240, 0.52)";
          ctx.lineWidth = 0.9;
          ctx.stroke();
        }

        if (layers[2].length > 0) {
          ctx.beginPath();
          for (let i = 0; i < layers[2].length; i += 4) {
            ctx.moveTo(layers[2][i], layers[2][i + 1]);
            ctx.lineTo(layers[2][i + 2], layers[2][i + 3]);
          }
          ctx.strokeStyle = dark ? "rgba(240, 248, 255, 0.72)" : "rgba(100, 170, 235, 0.72)";
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }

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
          ctx.fillStyle = dark ? "rgba(225, 240, 255, 0.55)" : "rgba(125, 185, 240, 0.55)";
          ctx.fill();
        }
      }

      // 2. Render Snow (if active)
      if (snowActive) {
        const flakes = snowFlakesRef.current;
        const snowLayers = [[], [], []];

        for (let i = 0; i < flakes.length; i++) {
          const flake = flakes[i];
          const sway = Math.sin(sec * flake.swayFreq + flake.phase) * flake.swayAmp;
          let wind = 0.18 * Math.sin(0.35 * sec) + sway;

          if (m.x > 0 && m.y > 0) {
            const dx = flake.x - m.x;
            const dy = flake.y - m.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < 8100) {
              const dist = Math.sqrt(distSq);
              wind += m.vx * (1 - dist / 90) * 0.45;
            }
          }

          flake.y += flake.speed * delta;
          flake.x += wind * delta;
          flake.rotation += flake.rotSpeed * delta;

          if (flake.y - flake.radius > height + 10) {
            flake.y = -flake.radius - 12 * Math.random();
            flake.x = Math.random() * (width + 80) - 40;
          }
          if (flake.x > width + 50) flake.x = -35;
          else if (flake.x < -50) flake.x = width + 35;

          snowLayers[flake.layer].push(flake);
        }

        // Layer 0: Distant soft flakes
        if (snowLayers[0].length > 0) {
          ctx.beginPath();
          for (let i = 0; i < snowLayers[0].length; i++) {
            const f = snowLayers[0][i];
            ctx.moveTo(f.x + f.radius, f.y);
            ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
          }
          ctx.fillStyle = dark ? "rgba(226, 232, 240, 0.42)" : "rgba(125, 211, 252, 0.5)";
          ctx.fill();
        }

        // Layer 1: Midground soft glowing flakes
        if (snowLayers[1].length > 0) {
          ctx.beginPath();
          for (let i = 0; i < snowLayers[1].length; i++) {
            const f = snowLayers[1][i];
            ctx.moveTo(f.x + f.radius * 1.45, f.y);
            ctx.arc(f.x, f.y, f.radius * 1.45, 0, Math.PI * 2);
          }
          ctx.fillStyle = dark ? "rgba(186, 230, 253, 0.16)" : "rgba(186, 230, 253, 0.32)";
          ctx.fill();

          ctx.beginPath();
          for (let i = 0; i < snowLayers[1].length; i++) {
            const f = snowLayers[1][i];
            ctx.moveTo(f.x + f.radius, f.y);
            ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
          }
          ctx.fillStyle = dark ? "rgba(248, 250, 252, 0.78)" : "rgba(56, 189, 248, 0.58)";
          ctx.fill();
        }

        // Layer 2: Foreground crystalline 6-point snow stars
        if (snowLayers[2].length > 0) {
          ctx.beginPath();
          for (let i = 0; i < snowLayers[2].length; i++) {
            const f = snowLayers[2][i];
            ctx.moveTo(f.x + f.radius * 1.5, f.y);
            ctx.arc(f.x, f.y, f.radius * 1.5, 0, Math.PI * 2);
          }
          ctx.fillStyle = dark ? "rgba(186, 230, 253, 0.2)" : "rgba(186, 230, 253, 0.35)";
          ctx.fill();

          ctx.beginPath();
          for (let i = 0; i < snowLayers[2].length; i++) {
            const f = snowLayers[2][i];
            for (let a = 0; a < 3; a++) {
              const angle = f.rotation + (a * Math.PI) / 3;
              const dx = Math.cos(angle) * f.radius;
              const dy = Math.sin(angle) * f.radius;
              ctx.moveTo(f.x - dx, f.y - dy);
              ctx.lineTo(f.x + dx, f.y + dy);
            }
          }
          ctx.strokeStyle = dark ? "rgba(255, 255, 255, 0.88)" : "rgba(14, 165, 233, 0.65)";
          ctx.lineWidth = 1.25;
          ctx.lineCap = "round";
          ctx.stroke();

          ctx.beginPath();
          for (let i = 0; i < snowLayers[2].length; i++) {
            const f = snowLayers[2][i];
            ctx.moveTo(f.x + 1.4, f.y);
            ctx.arc(f.x, f.y, 1.4, 0, Math.PI * 2);
          }
          ctx.fillStyle = dark ? "rgba(255, 255, 255, 0.95)" : "rgba(255, 255, 255, 0.9)";
          ctx.fill();
        }
      }

      animFrameRef.current = requestAnimationFrame(render);
    };

    animFrameRef.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener("resize", handleResize);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [weatherRunning, rainActive, rainDensity, snowActive, snowDensity]);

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
      {/* Floating Tech Atmosphere Badges */}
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
          {/* Badge 1: <developer /> */}
          <motion.div
            className="absolute top-4 sm:top-7 select-none pointer-events-none will-change-transform"
            initial={{ x: "-20vw" }}
            animate={{ x: "105vw" }}
            transition={{ duration: 75, repeat: Infinity, ease: "linear" }}
          >
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/80 dark:bg-[#111420]/85 backdrop-blur-md border border-amber-300/40 dark:border-amber-500/30 text-amber-700/80 dark:text-amber-300 font-mono text-[11px] font-semibold shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>&lt;developer /&gt;</span>
            </div>
          </motion.div>

          {/* Badge 2: { AI / ML } */}
          <motion.div
            className="absolute top-10 sm:top-14 select-none pointer-events-none will-change-transform"
            initial={{ x: "105vw" }}
            animate={{ x: "-20vw" }}
            transition={{ duration: 85, repeat: Infinity, ease: "linear" }}
          >
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/80 dark:bg-[#111420]/85 backdrop-blur-md border border-yellow-300/40 dark:border-yellow-500/30 text-yellow-700/80 dark:text-yellow-300 font-mono text-[11px] font-semibold shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
              <span>{`{ AI / ML }`}</span>
            </div>
          </motion.div>

          {/* Badge 3: () => deploy() */}
          <motion.div
            className="absolute top-2 sm:top-4 select-none pointer-events-none will-change-transform"
            initial={{ x: "-20vw" }}
            animate={{ x: "105vw" }}
            transition={{ duration: 80, repeat: Infinity, ease: "linear", delay: 10 }}
          >
            <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/75 dark:bg-[#111420]/85 backdrop-blur-md border border-orange-300/30 dark:border-orange-500/30 text-orange-700/75 dark:text-orange-300 font-mono text-[10px] font-medium shadow-xs">
              <span>() =&gt; deploy()</span>
            </div>
          </motion.div>

          {/* Badge 4: React 19 */}
          <motion.div
            className="absolute top-16 sm:top-24 select-none pointer-events-none will-change-transform"
            initial={{ x: "105vw" }}
            animate={{ x: "-20vw" }}
            transition={{ duration: 95, repeat: Infinity, ease: "linear", delay: 8 }}
          >
            <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/75 dark:bg-[#111420]/85 backdrop-blur-md border border-cyan-300/35 dark:border-cyan-500/30 text-cyan-800/75 dark:text-cyan-300 font-mono text-[10px] font-medium shadow-xs">
              <span className="text-cyan-500">⚛</span>
              <span>React 19</span>
            </div>
          </motion.div>
        </div>
      )}

      {/* Atmospheric Weather Canvas (Rain + Snow) */}
      {weatherRunning && (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none block"
          style={{ willChange: "transform" }}
        />
      )}

      {/* Atmospheric FX Controller Pill (Top right control) */}
      <div className="fixed top-20 right-4 sm:right-6 pointer-events-auto z-40">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setSettingsOpen(!settingsOpen)}
          className={`w-11 h-11 rounded-full border transition-all duration-300 shadow-md flex items-center justify-center cursor-pointer ${
            weatherRunning
              ? snowActive && !rainActive
                ? "bg-sky-50/95 dark:bg-[#111420]/90 text-sky-600 dark:text-sky-400 border-sky-300 dark:border-sky-500/40 hover:bg-sky-100 dark:hover:bg-[#171b2b] shadow-sky-500/15"
                : "bg-amber-50/90 dark:bg-[#111420]/90 text-amber-600 dark:text-amber-400 border-amber-300 dark:border-amber-500/40 hover:bg-amber-100 dark:hover:bg-[#171b2b] shadow-amber-500/15"
              : "bg-white/90 dark:bg-[#111420]/90 text-gray-400 dark:text-zinc-500 border-gray-200 dark:border-white/10 hover:text-gray-600 dark:hover:text-zinc-300"
          }`}
          title="Atmospheric Weather Controls"
          aria-label="Toggle weather effects"
        >
          {!weatherRunning ? (
            <CloudOff className="w-5 h-5" />
          ) : snowActive && !rainActive ? (
            <Snowflake className="w-5 h-5 text-sky-500 dark:text-sky-400" />
          ) : (
            <CloudRain className="w-5 h-5 text-amber-500 dark:text-amber-400" />
          )}
        </motion.button>

        <AnimatePresence>
          {settingsOpen && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.94 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="absolute right-0 top-full mt-3 w-64 p-3.5 bg-white/95 dark:bg-[#111420]/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-amber-100 dark:border-white/10 text-gray-800 dark:text-zinc-200 space-y-3.5 z-50 select-none"
            >
              {/* Header: Atmospheric FX */}
              <div className="flex items-center justify-between pb-2.5 border-b border-gray-100 dark:border-white/10">
                <span className="text-xs sm:text-sm font-bold text-gray-800 dark:text-white flex items-center gap-1.5 font-display">
                  <Sparkles className="w-4 h-4 text-amber-500 fill-amber-500/20" />
                  Atmospheric FX
                </span>
                <button
                  onClick={() => setFxActive(!fxActive)}
                  className={`text-xs px-3 py-1 rounded-full font-bold transition-all cursor-pointer ${
                    fxActive
                      ? "bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 hover:bg-amber-200 dark:hover:bg-amber-500/30 shadow-xs"
                      : "bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-zinc-400 hover:bg-gray-200 dark:hover:bg-white/20"
                  }`}
                >
                  {fxActive ? "Disable" : "Enable"}
                </button>
              </div>

              {/* Rain Section */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="text-[11px] font-semibold text-gray-500 dark:text-zinc-400 flex items-center gap-1.5 font-sans">
                    <Droplets className="w-3.5 h-3.5 text-amber-500" />
                    Rain Density
                  </div>
                  <button
                    onClick={() => {
                      const next = !rainActive;
                      setRainActive(next);
                      if (next && !fxActive) setFxActive(true);
                    }}
                    className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold transition-all cursor-pointer ${
                      rainActive && fxActive
                        ? "bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300"
                        : "bg-gray-100 dark:bg-white/10 text-gray-500 dark:text-zinc-400 hover:bg-gray-200 dark:hover:bg-white/15"
                    }`}
                  >
                    {rainActive && fxActive ? "On" : "Off"}
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-1 bg-gray-100/90 dark:bg-white/[0.06] p-1 rounded-xl">
                  {["light", "normal", "heavy"].map((d) => (
                    <button
                      key={d}
                      onClick={() => {
                        setRainDensity(d);
                        setRainActive(true);
                        if (!fxActive) setFxActive(true);
                      }}
                      className={`text-xs py-1.5 rounded-lg font-bold capitalize transition-all cursor-pointer ${
                        rainDensity === d && rainActive && fxActive
                          ? "bg-white dark:bg-amber-500/20 text-amber-600 dark:text-amber-300 shadow-xs scale-[1.02]"
                          : "text-gray-500 dark:text-zinc-400 hover:text-gray-800 dark:hover:text-white"
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              {/* Snow Section (Winter FX) */}
              <div className="space-y-1.5 pt-2 border-t border-gray-100 dark:border-white/10">
                <div className="flex items-center justify-between">
                  <div className="text-[11px] font-semibold text-gray-500 dark:text-zinc-400 flex items-center gap-1.5 font-sans">
                    <Snowflake className="w-3.5 h-3.5 text-sky-500" />
                    Snow Density
                  </div>
                  <button
                    onClick={() => {
                      const next = !snowActive;
                      setSnowActive(next);
                      if (next && !fxActive) setFxActive(true);
                    }}
                    className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold transition-all cursor-pointer ${
                      snowActive && fxActive
                        ? "bg-sky-100 dark:bg-sky-500/20 text-sky-700 dark:text-sky-300"
                        : "bg-gray-100 dark:bg-white/10 text-gray-500 dark:text-zinc-400 hover:bg-gray-200 dark:hover:bg-white/15"
                    }`}
                  >
                    {snowActive && fxActive ? "On" : "Off"}
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-1 bg-gray-100/90 dark:bg-white/[0.06] p-1 rounded-xl">
                  {["light", "normal", "heavy"].map((d) => (
                    <button
                      key={d}
                      onClick={() => {
                        setSnowDensity(d);
                        setSnowActive(true);
                        if (!fxActive) setFxActive(true);
                      }}
                      className={`text-xs py-1.5 rounded-lg font-bold capitalize transition-all cursor-pointer ${
                        snowDensity === d && snowActive && fxActive
                          ? "bg-white dark:bg-sky-500/20 text-sky-600 dark:text-sky-300 shadow-xs scale-[1.02]"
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
                  onClick={() => setTechAtmosphereActive(!techAtmosphereActive)}
                  className={`text-xs px-3 py-1 rounded-full font-bold transition-all cursor-pointer ${
                    techAtmosphereActive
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
                  className={`text-xs px-3 py-1 rounded-full font-bold transition-all cursor-pointer ${
                    showHeroBadges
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
