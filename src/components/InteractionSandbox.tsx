import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { AlertTriangle, ShieldCheck, Crosshair, Zap, Award, BarChart2 } from "lucide-react";

interface InteractionSandboxProps {
  sandboxType: "canvas_physics";
  onEvent: (event: {
    quadrant: number;
    x: number;
    y: number;
    targetX?: number;
    targetY?: number;
    eventType: "hit" | "miss" | "distractor_hit";
    latencyMs?: number;
  }) => void;
  onFinish: (stats: {
    spawned: number;
    tapped: number;
    missed: number;
    distractorsTapped: number;
    avgLatency: number;
  }) => void;
  isDarkMode: boolean;
}

interface TargetItem {
  id: string;
  type: "target" | "distractor";
  quadrant: number; // 1 to 4
  xPercent: number; // 5 to 95%
  yPercent: number; // 5 to 95%
  spawnTime: number;
  size: number; // in pixels
}

export default function InteractionSandbox({
  sandboxType = "canvas_physics",
  onEvent,
  onFinish,
  isDarkMode
}: InteractionSandboxProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [items, setItems] = useState<TargetItem[]>([]);
  const [stats, setStats] = useState({
    spawned: 0,
    tapped: 0,
    missed: 0,
    distractorsTapped: 0,
  });
  
  // Latencies array for averaging
  const latenciesRef = useRef<number[]>([]);
  const totalSpawnCountRef = useRef<number>(0);
  const maxTargets = 16; // Finish simulation after 16 targets
  const activeTimersRef = useRef<Record<string, any>>({});
  const containerRef = useRef<HTMLDivElement>(null);

  // Spawns a target circle or a distractor square
  const spawnItem = (forceType?: "target" | "distractor") => {
    if (totalSpawnCountRef.current >= maxTargets) {
      handleGameOver();
      return;
    }

    const type = forceType || (Math.random() < 0.7 ? "target" : "distractor");
    const quadrant = Math.floor(Math.random() * 4) + 1; // 1, 2, 3, 4
    
    // Spacing constraints to keep inside quadrant borders nicely
    const xPercent = 15 + Math.random() * 70; 
    const yPercent = 15 + Math.random() * 70;
    const size = type === "target" ? 40 + Math.random() * 20 : 35 + Math.random() * 15;
    const id = `item_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;

    const newItem: TargetItem = {
      id,
      type,
      quadrant,
      xPercent,
      yPercent,
      spawnTime: Date.now(),
      size
    };

    if (type === "target") {
      totalSpawnCountRef.current += 1;
      setStats(prev => ({ ...prev, spawned: prev.spawned + 1 }));
    }

    setItems(prev => [...prev, newItem]);

    // Set auto-disappear timer for target circles
    const lifetime = type === "target" ? 2800 : 3500; // time limit to tap
    activeTimersRef.current[id] = setTimeout(() => {
      // Disappear handler
      setItems(prev => {
        const item = prev.find(i => i.id === id);
        if (item && item.type === "target") {
          // If it was a target and was missed
          setStats(s => ({ ...s, missed: s.missed + 1 }));
          onEvent({
            quadrant: item.quadrant,
            x: 0,
            y: 0,
            eventType: "miss"
          });
        }
        return prev.filter(i => i.id !== id);
      });
      delete activeTimersRef.current[id];
    }, lifetime);
  };

  // Start the assessment sequence
  const startSequence = () => {
    setIsPlaying(true);
    setItems([]);
    latenciesRef.current = [];
    totalSpawnCountRef.current = 0;
    setStats({
      spawned: 0,
      tapped: 0,
      missed: 0,
      distractorsTapped: 0,
    });

    // Spawn first two items immediately
    setTimeout(() => spawnItem("target"), 300);
    setTimeout(() => spawnItem("distractor"), 1000);
  };

  // Periodic spawner
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      // randomly spawn items
      const roll = Math.random();
      if (roll < 0.65) {
        spawnItem("target");
      } else {
        spawnItem("distractor");
      }
    }, 1800);

    return () => {
      clearInterval(interval);
    };
  }, [isPlaying]);

  const handleGameOver = () => {
    setIsPlaying(false);
    // Clear all existing active timers
    Object.values(activeTimersRef.current).forEach(clearTimeout);
    activeTimersRef.current = {};
    
    // Average Latency
    const sum = latenciesRef.current.reduce((a, b) => a + b, 0);
    const avgLatency = latenciesRef.current.length > 0 ? Math.round(sum / latenciesRef.current.length) : 0;

    onFinish({
      spawned: stats.spawned,
      tapped: stats.tapped,
      missed: stats.missed,
      distractorsTapped: stats.distractorsTapped,
      avgLatency
    });
  };

  // Tap handler on a specific quadrant zone or item
  const handleZoneTap = (e: React.MouseEvent<HTMLDivElement>, quadrant: number) => {
    if (!isPlaying) return;

    // Get touch coordinates relative to the quadrant bounding box
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(e.clientX - rect.left);
    const y = Math.round(e.clientY - rect.top);

    // Let's check if they tapped an active target or distractor in this quadrant
    const quadrantItems = items.filter(i => i.quadrant === quadrant);
    let tappedItem: TargetItem | null = null;

    for (const item of quadrantItems) {
      // Calculate item's center absolute pixel positions
      const itemX = (item.xPercent / 100) * rect.width;
      const itemY = (item.yPercent / 100) * rect.height;
      const distance = Math.sqrt((x - itemX) ** 2 + (y - itemY) ** 2);

      // Tap falls within its bounds
      if (distance <= item.size + 15) {
        tappedItem = item;
        break;
      }
    }

    if (tappedItem) {
      // Clear timers and remove item
      if (activeTimersRef.current[tappedItem.id]) {
        clearTimeout(activeTimersRef.current[tappedItem.id]);
        delete activeTimersRef.current[tappedItem.id];
      }
      setItems(prev => prev.filter(i => i.id !== tappedItem!.id));

      if (tappedItem.type === "target") {
        const latency = Date.now() - tappedItem.spawnTime;
        latenciesRef.current.push(latency);
        setStats(prev => ({ ...prev, tapped: prev.tapped + 1 }));

        onEvent({
          quadrant,
          x,
          y,
          targetX: Math.round(tappedItem.xPercent),
          targetY: Math.round(tappedItem.yPercent),
          eventType: "hit",
          latencyMs: latency
        });
      } else {
        // Distractor hit!
        setStats(prev => ({ ...prev, distractorsTapped: prev.distractorsTapped + 1 }));
        onEvent({
          quadrant,
          x,
          y,
          eventType: "distractor_hit"
        });
      }
    } else {
      // Tapped blank area -> Miss
      onEvent({
        quadrant,
        x,
        y,
        eventType: "miss"
      });
    }
  };

  // Trigger game over when spawned target limit is hit in stats
  useEffect(() => {
    if (isPlaying && stats.spawned >= maxTargets && stats.tapped + stats.missed >= stats.spawned) {
      // Add brief delay to let last tap register beautifully
      const timeout = setTimeout(handleGameOver, 800);
      return () => clearTimeout(timeout);
    }
  }, [stats, isPlaying]);

  return (
    <div ref={containerRef} className="space-y-6 w-full">
      {/* Simulation status controller */}
      {!isPlaying ? (
        <div className={`p-8 rounded-2xl border text-center space-y-5 ${
          isDarkMode ? "bg-slate-900/60 border-slate-800" : "bg-white border-slate-200 shadow-sm"
        }`}>
          <div className="mx-auto w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 mb-2">
            <Crosshair className="w-6 h-6 text-emerald-500 animate-pulse" />
          </div>
          <div className="space-y-2 max-w-lg mx-auto">
            <h3 className="text-lg font-bold">Giunti Multi-Quadrant Hazard Monitor</h3>
            <p className={`text-xs leading-relaxed ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
              Test your reactive latency under selective distraction. Target circles <span className="text-emerald-500 font-bold">(○)</span> will spawn at random rates in the four tracking quadrants. You must tap them as fast as possible while completely ignoring the distracting square blocks <span className="text-rose-500 font-bold">(□)</span>.
            </p>
          </div>
          <button
            onClick={startSequence}
            className={`px-8 py-3.5 rounded-xl font-mono text-xs font-bold uppercase tracking-wider transition-all duration-200 shadow-lg hover:scale-[1.02] cursor-pointer ${
              isDarkMode
                ? "bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-500/10"
                : "bg-slate-900 hover:bg-slate-800 text-white shadow-slate-900/20"
            }`}
          >
            Launch Hazard Sandbox Sequence
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Active stats panel */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className={`p-3.5 rounded-xl border flex items-center justify-between font-mono text-xs ${
              isDarkMode ? "bg-slate-900/80 border-slate-850" : "bg-white border-slate-200"
            }`}>
              <span className="text-slate-400">TARGETS:</span>
              <span className="font-bold">{stats.tapped} / {stats.spawned}</span>
            </div>
            <div className={`p-3.5 rounded-xl border flex items-center justify-between font-mono text-xs ${
              isDarkMode ? "bg-slate-900/80 border-slate-850" : "bg-white border-slate-200"
            }`}>
              <span className="text-slate-400">MISSED:</span>
              <span className="font-bold text-rose-400">{stats.missed}</span>
            </div>
            <div className={`p-3.5 rounded-xl border flex items-center justify-between font-mono text-xs ${
              isDarkMode ? "bg-slate-900/80 border-slate-850" : "bg-white border-slate-200"
            }`}>
              <span className="text-slate-400">DISTRACTORS:</span>
              <span className="font-bold text-amber-500">{stats.distractorsTapped}</span>
            </div>
            <div className={`p-3.5 rounded-xl border flex items-center justify-between font-mono text-xs ${
              isDarkMode ? "bg-slate-900/80 border-slate-850" : "bg-white border-slate-200"
            }`}>
              <span className="text-slate-400">LATENCY:</span>
              <span className="font-bold text-emerald-400">
                {latenciesRef.current.length > 0
                  ? `${Math.round(latenciesRef.current[latenciesRef.current.length - 1])}ms`
                  : "0ms"}
              </span>
            </div>
          </div>

          {/* Core 4-Quadrant Responsive Overlay Layout */}
          <div id="giunti-canvas-grid" className="grid grid-cols-2 gap-3 h-[420px] md:h-[500px] w-full relative">
            {[1, 2, 3, 4].map(quadIndex => {
              const zoneItems = items.filter(i => i.quadrant === quadIndex);
              
              return (
                <div
                  key={quadIndex}
                  onClick={(e) => handleZoneTap(e, quadIndex)}
                  className={`relative overflow-hidden rounded-2xl border-2 transition-all duration-200 cursor-crosshair select-none flex flex-col justify-between p-4 ${
                    isDarkMode
                      ? "bg-slate-900/30 border-slate-800 hover:border-slate-700 hover:bg-slate-900/50"
                      : "bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50 shadow-inner"
                  }`}
                >
                  {/* Quadrant Metadata Overlay */}
                  <div className="flex items-center justify-between pointer-events-none opacity-50 text-[9px] font-mono select-none">
                    <span>TRACKING ZONE 0{quadIndex}</span>
                    <span className="text-slate-500">Q{quadIndex}_ACTIVE</span>
                  </div>

                  {/* Render Spawned Items within Quadrant */}
                  <AnimatePresence>
                    {zoneItems.map(item => {
                      const isTarget = item.type === "target";
                      return (
                        <motion.div
                          key={item.id}
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0, opacity: 0 }}
                          transition={{ type: "spring", stiffness: 350, damping: 20 }}
                          style={{
                            position: "absolute",
                            left: `${item.xPercent}%`,
                            top: `${item.yPercent}%`,
                            width: `${item.size}px`,
                            height: `${item.size}px`,
                            marginLeft: `-${item.size / 2}px`,
                            marginTop: `-${item.size / 2}px`,
                          }}
                          className={`flex items-center justify-center shadow-lg cursor-pointer ${
                            isTarget
                              ? "rounded-full border-2 border-emerald-500 bg-emerald-500/10 text-emerald-400 animate-pulse"
                              : "border-2 border-rose-500/80 bg-rose-500/10 text-rose-400"
                          }`}
                        >
                          {isTarget ? (
                            <Crosshair className="w-4 h-4 text-emerald-400 pointer-events-none" />
                          ) : (
                            <AlertTriangle className="w-3.5 h-3.5 text-rose-400 pointer-events-none" />
                          )}
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>

                  {/* Bounding box alignment guides */}
                  <div className="flex items-end justify-between pointer-events-none opacity-20 text-[8px] font-mono select-none">
                    <span>[ ZONE_LATENCY_CLOCK ]</span>
                    <span>1024_COORD_MAP</span>
                  </div>
                </div>
              );
            })}
          </div>

          <p className={`text-[10px] font-mono text-center ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
            TAP TARGET CIRCLES (GREEN Crosshairs) IMMEDIATELY. AVOID TOUCHING THE RED DISTRACTOR SQUARES.
          </p>
        </div>
      )}
    </div>
  );
}
