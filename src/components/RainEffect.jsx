import React, { useRef, useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CloudRain, CloudOff, Sparkles, Droplets, Cpu, Layers } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

export default function RainEffect() {
  const portfolio = usePortfolio();
  const showHeroBadges = portfolio?.showHeroBadges ?? false;
  const setShowHeroBadges = portfolio?.setShowHeroBadges || (() => {});
  const canvasRef = useRef(null);
  const rainDropsRef = useRef([]);
  const splashParticlesRef = useRef([]);
  const rippleRingsRef = useRef([]);
  const animFrameRef = useRef(undefined);

  const mousePosRef = useRef({
    x: -1000,
    y: -1000,
    vx: 0,
    vy: 0,
    lastX: -1000,
    lastY: -1000
  });

  const [rainActive, setRainActive] = useState(true);
  const [rainDensity, setRainDensity] = useState("normal"); // light, normal, heavy
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [techAtmosphereActive, setTechAtmosphereActive] = useState(true);

  const handleMouseMove = useCallback((e) => {
    const m = mousePosRef.current;
    const dx = e.clientX - m.lastX;
    const dy = e.clientY - m.lastY;
    m.vx = 0.15 * dx;
    m.vy = 0.15 * dy;
    m.lastX = e.clientX;
    m.lastY = e.clientY;
    m.x = e.clientX;
    m.y = e.clientY;
  }, []);

  useEffect(() => {
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [handleMouseMove]);

  useEffect(() => {
    if (!rainActive) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (canvas) {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
        initRain();
      }
    };
    window.addEventListener("resize", handleResize);

    const mult = rainDensity === "heavy" ? 1.5 : rainDensity === "light" ? 0.6 : 1;

    const initRain = () => {
      const drops = [];
      const count = Math.floor(((width * height) / 9000) * mult);
      for (let i = 0; i < count; i++) {
        const rand = Math.random();
        const layer = rand < 0.5 ? 0 : rand < 0.85 ? 1 : 2;
        let len, spd, opac, w;
        if (layer === 0) {
          len = 10 + Math.random() * 10;
          spd = 5 + Math.random() * 10;
          opac = 0.12 + Math.random() * 0.2;
          w = 0.3 + Math.random() * 0.5;
        } else if (layer === 1) {
          len = 18 + Math.random() * 18;
          spd = 7 + Math.random() * 15;
          opac = 0.3 + Math.random() * 0.3;
          w = 0.5 + Math.random() * 0.7;
        } else {
          len = 22 + Math.random() * 28;
          spd = 8 + Math.random() * 20;
          opac = 0.25 + Math.random() * 0.45;
          w = 0.6 + Math.random() * 0.9;
        }
        drops.push({
          x: Math.random() * (width + 200) - 100,
          y: Math.random() * (height + 200) - 200,
          length: len,
          speed: spd,
          opacity: opac,
          width: w,
          layer,
          windOffset: 0.25 * (Math.random() - 0.5)
        });
      }
      rainDropsRef.current = drops;
    };
    initRain();

    const triggerSplash = (x, y, layer) => {
      if (layer === 0) return;
      const count = layer === 2 ? Math.floor(3 * Math.random()) + 2 : 1;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI + Math.PI;
        const speed = 2.2 * Math.random() + 1;
        splashParticlesRef.current.push({
          x: x + 4 * (Math.random() - 0.5),
          y: y - 2,
          vx: Math.cos(angle) * speed + 0.4,
          vy: Math.sin(angle) * speed,
          size: 1.2 * Math.random() + 0.5,
          opacity: 0.65,
          color: layer === 2 ? "rgba(215, 235, 255," : "rgba(180, 210, 245,"
        });
      }
      if (Math.random() > (layer === 2 ? 0.35 : 0.75) && rippleRingsRef.current.length < 25) {
        rippleRingsRef.current.push({
          x,
          y: y - 4 * Math.random(),
          radiusX: 1,
          radiusY: 0.38,
          maxRadius: 8 * Math.random() + 5,
          opacity: 0.45,
          lineWidth: 0.5 * Math.random() + 0.5
        });
      }
    };

    let lastTime = performance.now();
    const render = (time) => {
      const delta = Math.min((time - lastTime) / 16.67, 2);
      lastTime = time;
      ctx.clearRect(0, 0, width, height);

      const sec = 0.001 * time;
      const baseWind = 0.7 + (0.35 * Math.sin(1.2 * sec) + 0.25 * Math.sin(0.5 * sec));
      const m = mousePosRef.current;
      m.vx *= 0.92;
      m.vy *= 0.92;

      const drops = rainDropsRef.current;
      for (let i = 0; i < drops.length; i++) {
        const drop = drops[i];
        let wind = baseWind + drop.windOffset;
        if (m.x > 0 && m.y > 0) {
          const dist = Math.hypot(drop.x - m.x, drop.y - m.y);
          if (dist < 100) {
            const factor = (1 - dist / 100) * (drop.layer + 1) * 0.35;
            wind += m.vx * factor;
          }
        }
        const endX = drop.x + wind * (0.15 * drop.length);
        const endY = drop.y + drop.length;
        const grad = ctx.createLinearGradient(drop.x, drop.y, endX, endY);
        grad.addColorStop(0, "rgba(195, 220, 255, 0)");
        grad.addColorStop(0.3, `rgba(205, 225, 255, ${0.5 * drop.opacity})`);
        grad.addColorStop(0.8, `rgba(225, 240, 255, ${drop.opacity})`);
        grad.addColorStop(1, `rgba(255, 255, 255, ${Math.min(1, 1.15 * drop.opacity)})`);

        ctx.beginPath();
        ctx.strokeStyle = grad;
        ctx.lineWidth = drop.width;
        ctx.lineCap = "round";
        ctx.moveTo(drop.x, drop.y);
        ctx.lineTo(endX, endY);
        ctx.stroke();

        drop.y += drop.speed * delta;
        drop.x += wind * delta;

        if (drop.y + drop.length >= height - 8) {
          triggerSplash(endX, height - 4, drop.layer);
          drop.y = -drop.length - 30 * Math.random();
          drop.x = Math.random() * (width + 200) - 100;
        }
        if (drop.x > width + 100) drop.x = -50;
        else if (drop.x < -100) drop.x = width + 50;
      }

      // Splashes
      const splashes = splashParticlesRef.current;
      for (let i = splashes.length - 1; i >= 0; i--) {
        const sp = splashes[i];
        sp.vy += 0.25 * delta;
        sp.x += sp.vx * delta;
        sp.y += sp.vy * delta;
        sp.opacity -= 0.035 * delta;
        if (sp.opacity <= 0 || sp.y > height) {
          splashes.splice(i, 1);
        } else {
          ctx.beginPath();
          ctx.fillStyle = `${sp.color} ${sp.opacity})`;
          ctx.arc(sp.x, sp.y, sp.size, 0, 2 * Math.PI);
          ctx.fill();
        }
      }

      // Ripples
      const ripples = rippleRingsRef.current;
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.radiusX += 0.7 * delta;
        rp.radiusY = 0.38 * rp.radiusX;
        rp.opacity -= 0.025 * delta;
        if (rp.opacity <= 0 || rp.radiusX > rp.maxRadius) {
          ripples.splice(i, 1);
        } else {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(195, 225, 255, ${rp.opacity})`;
          ctx.lineWidth = rp.lineWidth;
          ctx.ellipse(rp.x, rp.y, rp.radiusX, rp.radiusY, 0, 0, 2 * Math.PI);
          ctx.stroke();
        }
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
            className="absolute top-4 sm:top-7 select-none pointer-events-none"
            initial={{ x: "-20vw" }}
            animate={{ x: "105vw" }}
            transition={{ duration: 65, repeat: Infinity, ease: "linear" }}
          >
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/75 backdrop-blur-md border border-amber-300/40 text-amber-700/80 font-mono text-[11px] font-semibold shadow-sm hover:shadow-md transition-shadow">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>&lt;developer /&gt;</span>
            </div>
          </motion.div>

          {/* Badge 2: { AI / ML } */}
          <motion.div
            className="absolute top-10 sm:top-14 select-none pointer-events-none"
            initial={{ x: "105vw" }}
            animate={{ x: "-20vw" }}
            transition={{ duration: 75, repeat: Infinity, ease: "linear" }}
          >
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/75 backdrop-blur-md border border-yellow-300/40 text-yellow-700/80 font-mono text-[11px] font-semibold shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
              <span>{`{ AI / ML }`}</span>
            </div>
          </motion.div>

          {/* Badge 3: () => deploy() */}
          <motion.div
            className="absolute top-2 sm:top-4 select-none pointer-events-none"
            initial={{ x: "-20vw" }}
            animate={{ x: "105vw" }}
            transition={{ duration: 80, repeat: Infinity, ease: "linear", delay: 10 }}
          >
            <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/70 backdrop-blur-md border border-orange-300/30 text-orange-700/75 font-mono text-[10px] font-medium shadow-xs">
              <span>() =&gt; deploy()</span>
            </div>
          </motion.div>

          {/* Badge 4: React 19 */}
          <motion.div
            className="absolute top-16 sm:top-24 select-none pointer-events-none"
            initial={{ x: "105vw" }}
            animate={{ x: "-20vw" }}
            transition={{ duration: 90, repeat: Infinity, ease: "linear", delay: 8 }}
          >
            <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/70 backdrop-blur-md border border-cyan-300/35 text-cyan-800/75 font-mono text-[10px] font-medium shadow-xs">
              <span className="text-cyan-500">⚛</span>
              <span>React 19</span>
            </div>
          </motion.div>

          {/* Badge 5: // 01001001 */}
          <motion.div
            className="absolute top-6 sm:top-10 select-none pointer-events-none"
            initial={{ x: "-20vw" }}
            animate={{ x: "105vw" }}
            transition={{ duration: 85, repeat: Infinity, ease: "linear", delay: 15 }}
          >
            <div className="px-2 py-0.5 rounded-md bg-amber-50/60 backdrop-blur-xs border border-amber-200/30 text-amber-600/60 font-mono text-[9px] tracking-wider">
              // 01001001
            </div>
          </motion.div>

          {/* Badge 6: λ full-stack */}
          <motion.div
            className="absolute top-8 sm:top-12 select-none pointer-events-none"
            initial={{ x: "105vw" }}
            animate={{ x: "-20vw" }}
            transition={{ duration: 88, repeat: Infinity, ease: "linear", delay: 3 }}
          >
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/70 backdrop-blur-md border border-amber-300/30 text-amber-700/70 font-mono text-[10px]">
              <span className="text-amber-500 font-bold">λ</span>
              <span>full-stack</span>
            </div>
          </motion.div>

          {/* Glowing particle dots */}
          <div className="absolute top-1/6 left-1/5 w-2 h-2 rounded-full bg-amber-400/40 blur-[1px] animate-pulse" />
          <div className="absolute top-1/4 right-1/4 w-1.5 h-1.5 rounded-full bg-yellow-400/50 blur-[1px] animate-ping" />
          <div className="absolute top-1/8 right-1/3 w-1 h-1 rounded-full bg-orange-400/45 blur-[0.5px] animate-pulse" />
        </div>
      )}

      {/* Rain canvas */}
      {rainActive && (
        <canvas
          ref={canvasRef}
          className="w-full h-full pointer-events-none"
          style={{ mixBlendMode: "normal" }}
        />
      )}

      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-blue-900/4 via-sky-800/2 to-transparent pointer-events-none" />

      {/* Floating Settings Button for Weather & Atmosphere (Pixel-perfect matching user screenshot) */}
      <div className="fixed bottom-20 left-4 sm:top-20 sm:right-6 sm:bottom-auto sm:left-auto pointer-events-auto z-40">
        <div className="relative">
          <motion.button
            onClick={() => setSettingsOpen(!settingsOpen)}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.94 }}
            className={`w-11 h-11 rounded-full backdrop-blur-md shadow-lg border-2 transition-all duration-300 flex items-center justify-center cursor-pointer ${
              rainActive
                ? "bg-white text-amber-500 border-amber-400 shadow-amber-500/15 hover:border-amber-500 hover:shadow-amber-500/30"
                : "bg-gray-900/90 text-gray-400 border-gray-700 hover:text-white hover:border-gray-500"
            }`}
            title={rainActive ? "Atmospheric FX Active - Click to customize" : "Atmospheric FX Disabled - Click to enable"}
            aria-label="Toggle atmospheric fx and weather settings"
          >
            {rainActive ? (
              <CloudRain className="w-5 h-5 text-amber-500" />
            ) : (
              <CloudOff className="w-5 h-5" />
            )}
          </motion.button>

          <AnimatePresence>
            {settingsOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.94 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="absolute left-0 sm:left-auto sm:right-0 bottom-full mb-3 sm:bottom-auto sm:top-full sm:mt-3 w-64 p-3.5 bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-amber-100 text-gray-800 space-y-3.5 z-50 select-none"
              >
                {/* Header: Atmospheric FX */}
                <div className="flex items-center justify-between pb-2.5 border-b border-gray-100">
                  <span className="text-xs sm:text-sm font-bold text-gray-800 flex items-center gap-1.5 font-display">
                    <Sparkles className="w-4 h-4 text-amber-500 fill-amber-500/20" />
                    Atmospheric FX
                  </span>
                  <button
                    onClick={() => setRainActive(!rainActive)}
                    className={`text-xs px-3 py-1 rounded-full font-bold transition-all cursor-pointer ${
                      rainActive
                        ? "bg-amber-100 text-amber-800 hover:bg-amber-200 shadow-xs"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {rainActive ? "Disable" : "Enable"}
                  </button>
                </div>

                {/* Rain Density */}
                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold text-gray-500 flex items-center gap-1.5 font-sans">
                    <Droplets className="w-3.5 h-3.5 text-sky-500" />
                    Rain Density
                  </div>
                  <div className="grid grid-cols-3 gap-1 bg-gray-100/90 p-1 rounded-xl">
                    {["light", "normal", "heavy"].map((d) => (
                      <button
                        key={d}
                        onClick={() => {
                          setRainDensity(d);
                          if (!rainActive) setRainActive(true);
                        }}
                        className={`text-xs py-1.5 rounded-lg font-bold capitalize transition-all cursor-pointer ${
                          rainDensity === d && rainActive
                            ? "bg-white text-amber-600 shadow-xs scale-[1.02]"
                            : "text-gray-500 hover:text-gray-800"
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tech Atmosphere Toggle */}
                <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                  <span className="text-xs font-semibold text-gray-600 flex items-center gap-1.5 font-sans">
                    <Cpu className="w-3.5 h-3.5 text-amber-500" />
                    Tech Atmosphere
                  </span>
                  <button
                    onClick={() => setTechAtmosphereActive(!techAtmosphereActive)}
                    className={`text-xs px-3 py-1 rounded-full font-bold transition-all cursor-pointer ${
                      techAtmosphereActive
                        ? "bg-amber-100 text-amber-800 hover:bg-amber-200 shadow-xs"
                        : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                    }`}
                  >
                    {techAtmosphereActive ? "Visible" : "Hidden"}
                  </button>
                </div>

                {/* Floating Badges Toggle */}
                <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                  <span className="text-xs font-semibold text-gray-600 flex items-center gap-1.5 font-sans">
                    <Layers className="w-3.5 h-3.5 text-amber-500" />
                    Floating Badges
                  </span>
                  <button
                    onClick={() => setShowHeroBadges(!showHeroBadges)}
                    className={`text-xs px-3 py-1 rounded-full font-bold transition-all cursor-pointer ${
                      showHeroBadges
                        ? "bg-amber-100 text-amber-800 hover:bg-amber-200 shadow-xs"
                        : "bg-gray-100 text-gray-500 hover:bg-gray-200"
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
    </div>
  );
}
