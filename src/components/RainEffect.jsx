import React, { useRef, useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CloudRain, CloudOff, Droplets } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

export default function RainEffect() {
  const portfolio = usePortfolio();
  const showHeroBadges = portfolio?.showHeroBadges ?? false;
  const setShowHeroBadges = portfolio?.setShowHeroBadges || (() => {});
  const canvasRef = useRef(null);
  const rainDropsRef = useRef([]);
  const splashParticlesRef = useRef([]);
  const animFrameRef = useRef(undefined);
  const isTabVisibleRef = useRef(true);

  const mousePosRef = useRef({
    x: -1000,
    y: -1000,
    vx: 0,
    lastX: -1000
  });

  const [rainActive, setRainActive] = useState(true);
  const [rainDensity, setRainDensity] = useState("normal"); // light, normal, heavy
  const [settingsOpen, setSettingsOpen] = useState(false);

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
      // Optimized count for silky 60-120fps
      const count = Math.min(130, Math.floor(((width * height) / 16000) * mult));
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
      {/* Floating Tech Atmosphere Badges */}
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
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/80 backdrop-blur-md border border-amber-300/40 text-amber-700/80 font-mono text-[11px] font-semibold shadow-xs">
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
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/80 backdrop-blur-md border border-yellow-300/40 text-yellow-700/80 font-mono text-[11px] font-semibold shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
            <span>{`{ AI / ML }`}</span>
          </div>
        </motion.div>

        {/* Badge 3: React 19 */}
        <motion.div
          className="absolute top-16 sm:top-24 select-none pointer-events-none will-change-transform"
          initial={{ x: "105vw" }}
          animate={{ x: "-20vw" }}
          transition={{ duration: 95, repeat: Infinity, ease: "linear", delay: 8 }}
        >
          <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/75 backdrop-blur-md border border-cyan-300/35 text-cyan-800/75 font-mono text-[10px] font-medium shadow-xs">
            <span className="text-cyan-500">⚛</span>
            <span>React 19</span>
          </div>
        </motion.div>
      </div>

      {/* Atmospheric Rain Canvas */}
      {rainActive && (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none block"
          style={{ willChange: "transform" }}
        />
      )}

      {/* Weather FX Controller Pill (Top right desktop control) */}
      <div className="fixed top-20 right-4 sm:right-6 pointer-events-auto z-40">
        <button
          onClick={() => setSettingsOpen(!settingsOpen)}
          className={`p-2 rounded-full border transition-all duration-300 shadow-sm cursor-pointer ${
            rainActive
              ? "bg-amber-500/10 text-amber-600 border-amber-300 hover:bg-amber-500/20 shadow-amber-500/10"
              : "bg-white/80 text-gray-400 border-gray-200 hover:text-gray-600"
          }`}
          title="Atmospheric Weather Controls"
          aria-label="Toggle weather effects"
        >
          {rainActive ? <CloudRain size={16} /> : <CloudOff size={16} />}
        </button>

        <AnimatePresence>
          {settingsOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -10 }}
              className="absolute right-0 mt-2 p-3 bg-white/95 backdrop-blur-md rounded-2xl shadow-xl border border-amber-100 flex flex-col gap-2.5 min-w-[170px]"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-gray-700">
                <span>Rain Effect</span>
                <button
                  onClick={() => setRainActive(!rainActive)}
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    rainActive ? "bg-amber-500 text-white" : "bg-gray-200 text-gray-600"
                  }`}
                >
                  {rainActive ? "ON" : "OFF"}
                </button>
              </div>

              {rainActive && (
                <div className="flex gap-1 bg-gray-100/80 p-0.5 rounded-xl text-[10px] font-medium text-gray-600">
                  {["light", "normal", "heavy"].map((d) => (
                    <button
                      key={d}
                      onClick={() => setRainDensity(d)}
                      className={`flex-1 py-1 rounded-lg capitalize transition-colors ${
                        rainDensity === d ? "bg-white text-amber-700 shadow-xs font-bold" : "hover:text-gray-900"
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
