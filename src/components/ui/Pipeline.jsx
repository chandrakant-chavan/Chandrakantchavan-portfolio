import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Brain,
  Check,
  Code2,
  Cpu,
  Database,
  GitBranch,
  GraduationCap,
  Layers,
  Rocket,
  Sparkles,
  Terminal,
} from "lucide-react";

const ICON_MAP = {
  graduation: GraduationCap,
  code: Code2,
  database: Database,
  brain: Brain,
  rocket: Rocket,
  cpu: Cpu,
  terminal: Terminal,
  layers: Layers,
  sparkles: Sparkles,
  branch: GitBranch,
};

/**
 * Builds an orthogonal SVG path with rounded corners between two ports.
 */
function buildRoundedOrthogonalPath(x1, y1, x2, y2, isHorizontal, cornerRadius = 10) {
  if (isHorizontal) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    if (Math.abs(dy) < 1) {
      return `M ${x1} ${y1} L ${x2} ${y2}`;
    }
    const mx = x1 + dx / 2;
    const sy = dy > 0 ? 1 : -1;
    const sx = dx >= 0 ? 1 : -1;
    const r = Math.min(cornerRadius, Math.abs(dy) / 2, Math.abs(dx) / 2);

    return [
      `M ${x1} ${y1}`,
      `L ${mx - sx * r} ${y1}`,
      `Q ${mx} ${y1} ${mx} ${y1 + sy * r}`,
      `L ${mx} ${y2 - sy * r}`,
      `Q ${mx} ${y2} ${mx + sx * r} ${y2}`,
      `L ${x2} ${y2}`,
    ].join(" ");
  }

  const dx = x2 - x1;
  const dy = y2 - y1;
  if (Math.abs(dx) < 1) {
    return `M ${x1} ${y1} L ${x2} ${y2}`;
  }
  const my = y1 + dy / 2;
  const sx = dx > 0 ? 1 : -1;
  const sy = dy >= 0 ? 1 : -1;
  const r = Math.min(cornerRadius, Math.abs(dx) / 2, Math.abs(dy) / 2);

  return [
    `M ${x1} ${y1}`,
    `L ${x1} ${my - sy * r}`,
    `Q ${x1} ${my} ${x1 + sx * r} ${my}`,
    `L ${x2 - sx * r} ${my}`,
    `Q ${x2} ${my} ${x2} ${my + sy * r}`,
    `L ${x2} ${y2}`,
  ].join(" ");
}

/**
 * Computes topological layer index for each node in a DAG.
 */
function computeTopologicalLayers(nodes, edges) {
  const nodeMap = new Map();
  const parentsMap = new Map();
  const childrenMap = new Map();

  nodes.forEach((node) => {
    nodeMap.set(node.id, node);
    parentsMap.set(node.id, []);
    childrenMap.set(node.id, []);
  });

  edges.forEach(([fromId, toId]) => {
    if (nodeMap.has(fromId) && nodeMap.has(toId)) {
      childrenMap.get(fromId).push(toId);
      parentsMap.get(toId).push(fromId);
    }
  });

  const depthMap = new Map();
  const visiting = new Set();

  const getDepth = (id) => {
    if (depthMap.has(id)) return depthMap.get(id);
    if (visiting.has(id)) return 0;
    visiting.add(id);
    const parents = parentsMap.get(id) || [];
    const maxParentDepth =
      parents.length === 0
        ? -1
        : Math.max(...parents.map((pId) => getDepth(pId)));
    visiting.delete(id);
    const depth = maxParentDepth + 1;
    depthMap.set(id, depth);
    return depth;
  };

  nodes.forEach((node) => getDepth(node.id));

  const layerBuckets = [];
  nodes.forEach((node) => {
    const layerIdx = depthMap.get(node.id) ?? 0;
    if (!layerBuckets[layerIdx]) {
      layerBuckets[layerIdx] = [];
    }
    layerBuckets[layerIdx].push(node);
  });

  return {
    layerBuckets: layerBuckets.filter(Boolean),
    parentsMap,
    childrenMap,
  };
}

/**
 * Interactive animated DAG Pipeline visualization component.
 */
const Pipeline = forwardRef(function Pipeline(
  {
    nodes = [],
    edges = [],
    direction = "auto",
    theme = "auto",
    accentColor = "#f59e0b",
    nodeColor,
    textColor,
    nodeWidth = 200,
    height,
    radius = 14,
    speed = 1,
    pace = 1,
    rest = 2200,
    autoplay = true,
    loop = true,
    beam = true,
    grid = true,
    interactive = true,
    selectedId = null,
    onNodeSelect,
    onNodeComplete,
    onReset,
    className = "",
    style,
  },
  ref
) {
  const containerRef = useRef(null);
  const timersRef = useRef([]);
  const isPlayingRef = useRef(autoplay);
  const [containerWidth, setContainerWidth] = useState(900);
  const [isInView, setIsInView] = useState(true);
  const [isPlaying, setIsPlaying] = useState(autoplay);
  const [hoveredId, setHoveredId] = useState(null);
  const [activeLayer, setActiveLayer] = useState(-1);
  const [nodeStatuses, setNodeStatuses] = useState(() => {
    const initial = {};
    nodes.forEach((n) => {
      initial[n.id] = n.status || "idle";
    });
    return initial;
  });

  // Track system/DOM dark mode when theme === 'auto'
  const [domDark, setDomDark] = useState(() =>
    typeof document !== "undefined"
      ? document.documentElement.classList.contains("dark")
      : false
  );

  useEffect(() => {
    if (theme !== "auto" || typeof document === "undefined") return;
    const root = document.documentElement;
    const sync = () => setDomDark(root.classList.contains("dark"));
    sync();

    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, [theme]);

  const isDark = theme === "dark" || (theme === "auto" && domDark);

  // Measure container width for responsive layout
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;

    const updateWidth = () => {
      if (el.clientWidth > 0) {
        setContainerWidth(el.clientWidth);
      }
    };
    updateWidth();

    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 0) {
          setContainerWidth(entry.contentRect.width);
        }
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Observe viewport visibility so execution pauses offscreen
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const io = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const { layerBuckets, parentsMap, childrenMap } = useMemo(
    () => computeTopologicalLayers(nodes, edges),
    [nodes, edges]
  );

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  }, []);

  const scheduleRunFromLayer = useCallback(
    (startLayer) => {
      clearAllTimers();
      if (!layerBuckets.length) return;

      const executeLayer = (layerIdx) => {
        if (!isPlayingRef.current) return;

        if (layerIdx >= layerBuckets.length) {
          setActiveLayer(-1);
          if (loop) {
            const restId = setTimeout(() => {
              if (!isPlayingRef.current) return;
              const resetMap = {};
              nodes.forEach((n) => {
                resetMap[n.id] = "idle";
              });
              setNodeStatuses(resetMap);
              if (onReset) onReset();
              executeLayer(0);
            }, rest);
            timersRef.current.push(restId);
          }
          return;
        }

        const currentNodes = layerBuckets[layerIdx] || [];
        setActiveLayer(layerIdx);

        setNodeStatuses((prev) => {
          const next = { ...prev };
          currentNodes.forEach((n) => {
            next[n.id] = "running";
          });
          return next;
        });

        const maxDuration = Math.max(
          ...currentNodes.map((n) => (n.duration ?? 1000) / Math.max(0.2, speed)),
          350
        );

        const completeId = setTimeout(() => {
          if (!isPlayingRef.current) return;

          setNodeStatuses((prev) => {
            const next = { ...prev };
            currentNodes.forEach((n) => {
              next[n.id] = "done";
            });
            return next;
          });

          currentNodes.forEach((n) => {
            if (onNodeComplete) onNodeComplete(n);
          });

          const gapId = setTimeout(() => {
            executeLayer(layerIdx + 1);
          }, Math.round(180 / Math.max(0.2, pace)));
          timersRef.current.push(gapId);
        }, maxDuration);

        timersRef.current.push(completeId);
      };

      executeLayer(startLayer);
    },
    [clearAllTimers, layerBuckets, loop, nodes, onNodeComplete, onReset, pace, rest, speed]
  );

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  // Auto-run when in view and playing
  useEffect(() => {
    if (!autoplay && !isPlaying) return;
    if (isPlaying && isInView) {
      const nextLayer = layerBuckets.findIndex((bucket) =>
        bucket.some((n) => nodeStatuses[n.id] !== "done")
      );
      scheduleRunFromLayer(nextLayer === -1 ? 0 : nextLayer);
    } else {
      clearAllTimers();
    }
    return () => clearAllTimers();
    // Intentionally triggered by play/visibility transitions
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, isInView]);

  useImperativeHandle(
    ref,
    () => ({
      run: () => {
        clearAllTimers();
        const resetMap = {};
        nodes.forEach((n) => {
          resetMap[n.id] = "idle";
        });
        setNodeStatuses(resetMap);
        setActiveLayer(0);
        if (onReset) onReset();
        isPlayingRef.current = true;
        setIsPlaying(true);
        const id = setTimeout(() => {
          scheduleRunFromLayer(0);
        }, 30);
        timersRef.current.push(id);
      },
      play: () => {
        isPlayingRef.current = true;
        setIsPlaying(true);
      },
      pause: () => {
        isPlayingRef.current = false;
        setIsPlaying(false);
        clearAllTimers();
      },
    }),
    [clearAllTimers, nodes, onReset, scheduleRunFromLayer]
  );

  // Determine orientation
  const isHorizontal =
    direction === "horizontal" ||
    (direction === "auto" && containerWidth >= 680);

  // Compute node positions for SVG + absolute HTML cards
  const layout = useMemo(() => {
    const padX = isHorizontal ? 28 : 16;
    const padY = isHorizontal ? 28 : 20;
    const numLayers = Math.max(1, layerBuckets.length);
    const maxBranches = Math.max(1, ...layerBuckets.map((b) => b.length));

    if (isHorizontal) {
      const nodeH = 68;
      const gapY = 22;
      const availableW = Math.max(containerWidth - padX * 2, 640);
      const minGapX = 44;
      const rawNodeW = nodeWidth;
      const neededW = numLayers * rawNodeW + (numLayers - 1) * minGapX;
      const effNodeW =
        neededW <= availableW
          ? rawNodeW
          : Math.max(150, Math.floor((availableW - (numLayers - 1) * 28) / numLayers));
      const gapX =
        numLayers > 1
          ? Math.min(84, Math.max(28, Math.floor((availableW - numLayers * effNodeW) / (numLayers - 1))))
          : 0;

      const totalGraphW = numLayers * effNodeW + (numLayers - 1) * gapX;
      const startX = Math.max(padX, Math.round((containerWidth - totalGraphW) / 2));

      const graphH = maxBranches * nodeH + (maxBranches - 1) * gapY;
      const canvasH = height || Math.max(236, graphH + padY * 2);

      const positions = new Map();
      layerBuckets.forEach((bucket, layerIdx) => {
        const layerH = bucket.length * nodeH + (bucket.length - 1) * gapY;
        const startY = Math.round((canvasH - layerH) / 2);
        const x = startX + layerIdx * (effNodeW + gapX);

        bucket.forEach((node, idx) => {
          const y = startY + idx * (nodeH + gapY);
          positions.set(node.id, { x, y, w: effNodeW, h: nodeH });
        });
      });

      return {
        positions,
        width: Math.max(containerWidth, totalGraphW + padX * 2),
        height: canvasH,
        isHorizontal: true,
      };
    }

    // Vertical compact layout for mobile viewports
    const nodeH = 66;
    const gapY = 34;
    const gapX = 12;
    const availableW = Math.max(280, containerWidth - padX * 2);
    const singleW = Math.min(280, availableW);
    const pairW = Math.max(132, Math.floor((availableW - gapX) / 2));

    const positions = new Map();
    let currentY = padY;

    layerBuckets.forEach((bucket) => {
      if (bucket.length === 2 && availableW >= 300) {
        const totalRowW = pairW * 2 + gapX;
        const rowStartX = Math.round((containerWidth - totalRowW) / 2);
        bucket.forEach((node, idx) => {
          positions.set(node.id, {
            x: rowStartX + idx * (pairW + gapX),
            y: currentY,
            w: pairW,
            h: nodeH,
          });
        });
        currentY += nodeH + gapY;
      } else {
        bucket.forEach((node) => {
          const w = singleW;
          const x = Math.round((containerWidth - w) / 2);
          positions.set(node.id, { x, y: currentY, w, h: nodeH });
          currentY += nodeH + 18;
        });
        currentY += gapY - 18;
      }
    });

    const canvasH = Math.max(240, currentY - gapY + padY);
    return {
      positions,
      width: containerWidth,
      height: canvasH,
      isHorizontal: false,
    };
  }, [containerWidth, height, isHorizontal, layerBuckets, nodeWidth]);

  // Compute upstream + downstream lineage of hovered node
  const highlightedIds = useMemo(() => {
    if (!interactive || !hoveredId) return null;
    const set = new Set([hoveredId]);

    const walkUp = (id) => {
      (parentsMap.get(id) || []).forEach((p) => {
        if (!set.has(p)) {
          set.add(p);
          walkUp(p);
        }
      });
    };
    const walkDown = (id) => {
      (childrenMap.get(id) || []).forEach((c) => {
        if (!set.has(c)) {
          set.add(c);
          walkDown(c);
        }
      });
    };

    walkUp(hoveredId);
    walkDown(hoveredId);
    return set;
  }, [childrenMap, hoveredId, interactive, parentsMap]);

  const resolvedNodeBg = nodeColor || (isDark ? "#131726" : "#ffffff");
  const resolvedTextColor = textColor || (isDark ? "#f4f4f5" : "#111827");
  const resolvedSubTextColor = isDark ? "#a1a1aa" : "#64748b";
  const idleBorderColor = isDark ? "rgba(255,255,255,0.10)" : "#e2e8f0";
  const idleEdgeColor = isDark ? "rgba(255,255,255,0.12)" : "#e2e8f0";

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-x-auto overflow-y-hidden select-none ${className}`}
      style={{
        backgroundColor: isDark ? "#0b0d14" : "#fcfcfd",
        backgroundImage: grid
          ? `radial-gradient(${
              isDark ? "rgba(255,255,255,0.07)" : "rgba(15,23,42,0.07)"
            } 1px, transparent 1px)`
          : undefined,
        backgroundSize: grid ? "20px 20px" : undefined,
        ...style,
      }}
    >
      <style>{`
        @keyframes pipeline-svg-beam {
          0% {
            stroke-dashoffset: 100;
          }
          100% {
            stroke-dashoffset: 0;
          }
        }
        @keyframes pipeline-edge-flow {
          0% {
            stroke-dashoffset: 16;
          }
          100% {
            stroke-dashoffset: 0;
          }
        }
      `}</style>

      <div
        className="relative mx-auto"
        style={{
          width: layout.width,
          height: layout.height,
        }}
      >
        {/* SVG Edges Layer */}
        <svg
          width={layout.width}
          height={layout.height}
          className="absolute inset-0 pointer-events-none"
          aria-hidden="true"
        >
          {edges.map(([fromId, toId]) => {
            const fromPos = layout.positions.get(fromId);
            const toPos = layout.positions.get(toId);
            if (!fromPos || !toPos) return null;

            const x1 = layout.isHorizontal
              ? fromPos.x + fromPos.w
              : fromPos.x + fromPos.w / 2;
            const y1 = layout.isHorizontal
              ? fromPos.y + fromPos.h / 2
              : fromPos.y + fromPos.h;
            const x2 = layout.isHorizontal ? toPos.x : toPos.x + toPos.w / 2;
            const y2 = layout.isHorizontal ? toPos.y + toPos.h / 2 : toPos.y;

            const d = buildRoundedOrthogonalPath(
              x1,
              y1,
              x2,
              y2,
              layout.isHorizontal,
              10
            );

            const fromStatus = nodeStatuses[fromId] || "idle";
            const toStatus = nodeStatuses[toId] || "idle";
            const isFlowing =
              fromStatus === "done" &&
              (toStatus === "running" || toStatus === "done");
            const isActiveEdge = fromStatus === "done" && toStatus === "running";
            const inLineage =
              !highlightedIds ||
              (highlightedIds.has(fromId) && highlightedIds.has(toId));

            const edgeOpacity = highlightedIds ? (inLineage ? 1 : 0.2) : 1;

            return (
              <g key={`${fromId}->${toId}`} style={{ opacity: edgeOpacity, transition: "opacity 220ms ease" }}>
                {/* Base structural path */}
                <path
                  d={d}
                  fill="none"
                  stroke={idleEdgeColor}
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Completed / Active amber path */}
                {isFlowing && (
                  <path
                    d={d}
                    fill="none"
                    stroke={accentColor}
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{
                      opacity: toStatus === "done" ? 0.72 : 0.95,
                      transition: "opacity 300ms ease",
                    }}
                  />
                )}

                {/* Animated signal dashes while flowing */}
                {(isActiveEdge || (highlightedIds && inLineage)) && (
                  <path
                    d={d}
                    fill="none"
                    stroke={accentColor}
                    strokeWidth={2.5}
                    strokeLinecap="round"
                    strokeDasharray="6 10"
                    style={{
                      animation: "pipeline-edge-flow 0.7s linear infinite",
                    }}
                  />
                )}
              </g>
            );
          })}
        </svg>

        {/* Nodes Layer */}
        {nodes.map((node) => {
          const pos = layout.positions.get(node.id);
          if (!pos) return null;

          const status = nodeStatuses[node.id] || "idle";
          const isRunning = status === "running";
          const isDone = status === "done";
          const isSelected = selectedId === node.id;
          const isHovered = hoveredId === node.id;
          const isDimmed =
            highlightedIds && !highlightedIds.has(node.id);

          const IconComponent = ICON_MAP[node.icon] || GitBranch;

          const borderColor = isRunning || isSelected || isHovered
            ? accentColor
            : isDone
            ? isDark
              ? "rgba(245, 158, 11, 0.45)"
              : "rgba(245, 158, 11, 0.55)"
            : idleBorderColor;

          const cardShadow = isSelected
            ? `0 10px 26px -6px ${
                isDark ? "rgba(245, 158, 11, 0.25)" : "rgba(245, 158, 11, 0.22)"
              }`
            : isRunning
            ? `0 8px 22px -6px ${
                isDark ? "rgba(245, 158, 11, 0.28)" : "rgba(245, 158, 11, 0.20)"
              }`
            : isDark
            ? "0 4px 14px rgba(0,0,0,0.32)"
            : "0 2px 10px rgba(15,23,42,0.05)";

          return (
            <button
              key={node.id}
              type="button"
              onClick={() => {
                if (interactive && onNodeSelect) {
                  onNodeSelect(node);
                }
              }}
              onMouseEnter={() => {
                if (interactive) setHoveredId(node.id);
              }}
              onMouseLeave={() => {
                if (interactive) setHoveredId(null);
              }}
              onFocus={() => {
                if (interactive) setHoveredId(node.id);
              }}
              onBlur={() => {
                if (interactive) setHoveredId(null);
              }}
              aria-pressed={isSelected}
              className="group absolute text-left focus:outline-none"
              style={{
                left: pos.x,
                top: pos.y,
                width: pos.w,
                height: pos.h,
                borderRadius: radius,
                backgroundColor: resolvedNodeBg,
                border: `1.5px solid ${borderColor}`,
                boxShadow: cardShadow,
                opacity: isDimmed ? 0.35 : 1,
                transform: isSelected
                  ? "translateY(-1px)"
                  : isHovered
                  ? "translateY(-1px)"
                  : "translateY(0)",
                transition:
                  "border-color 240ms ease, box-shadow 240ms ease, opacity 220ms ease, transform 200ms ease",
                cursor: interactive ? "pointer" : "default",
              }}
            >
              {/* Animated SVG perimeter border beam on active running node */}
              {beam && isRunning && (
                <svg
                  className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
                  viewBox={`0 0 ${pos.w} ${pos.h}`}
                  aria-hidden="true"
                >
                  <rect
                    x={1}
                    y={1}
                    width={pos.w - 2}
                    height={pos.h - 2}
                    rx={Math.max(2, radius - 1)}
                    ry={Math.max(2, radius - 1)}
                    fill="none"
                    stroke={accentColor}
                    strokeWidth={2.2}
                    pathLength={100}
                    strokeDasharray="24 76"
                    strokeLinecap="round"
                    style={{
                      animation: "pipeline-svg-beam 1.2s linear infinite",
                    }}
                  />
                </svg>
              )}

              <div className="relative z-10 flex items-center gap-2.5 h-full px-3">
                {/* Node Icon + Completion Badge */}
                <div className="relative shrink-0">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center transition-colors duration-200"
                    style={{
                      backgroundColor:
                        isRunning || isSelected
                          ? "rgba(245, 158, 11, 0.16)"
                          : isDone
                          ? "rgba(245, 158, 11, 0.10)"
                          : isDark
                          ? "rgba(255,255,255,0.05)"
                          : "#f8fafc",
                      border: `1px solid ${
                        isRunning || isSelected || isDone
                          ? "rgba(245, 158, 11, 0.28)"
                          : isDark
                          ? "rgba(255,255,255,0.08)"
                          : "#e2e8f0"
                      }`,
                      color:
                        isRunning || isSelected || isDone
                          ? accentColor
                          : isDark
                          ? "#94a3b8"
                          : "#64748b",
                    }}
                  >
                    <IconComponent className="w-4 h-4" />
                  </div>

                  {isDone && (
                    <span
                      className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center ring-2"
                      style={{
                        boxShadow: "0 1px 4px rgba(16,185,129,0.35)",
                        ["--tw-ring-color"]: resolvedNodeBg,
                      }}
                    >
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                  )}
                </div>

                {/* Title & Description */}
                <div className="min-w-0 flex-1">
                  <div
                    className="text-[12.5px] font-bold leading-tight truncate"
                    style={{ color: resolvedTextColor }}
                  >
                    {node.title}
                  </div>
                  <div
                    className="text-[10.5px] leading-tight truncate mt-0.5 font-medium"
                    style={{ color: resolvedSubTextColor }}
                  >
                    {node.description}
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
});

export default Pipeline;
