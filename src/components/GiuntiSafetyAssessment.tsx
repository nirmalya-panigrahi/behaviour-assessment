import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowLeft,
  Sun,
  Moon,
  ShieldCheck,
  Zap,
  Activity,
  Award,
  Clock,
  AlertOctagon,
  Eye,
  EyeOff,
  Crosshair
} from "lucide-react";
import InteractionSandbox from "./InteractionSandbox";
import { TestResult, GiuntiTestResult, GiuntiEventLog } from "../types";

interface GiuntiSafetyAssessmentProps {
  onComplete: (result: TestResult) => void;
  onCancel: () => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
}

export default function GiuntiSafetyAssessment({
  onComplete,
  onCancel,
  isDarkMode,
  toggleTheme
}: GiuntiSafetyAssessmentProps) {
  const [telemetryLogs, setTelemetryLogs] = useState<string[]>([]);
  const [showTelemetryConsole, setShowTelemetryConsole] = useState(true);
  const [eventLogs, setEventLogs] = useState<GiuntiEventLog[]>([]);

  // Log telemetry event helper
  const logTelemetryEvent = (message: string) => {
    const timestamp = new Date().toLocaleTimeString("en-US", { hour12: false });
    setTelemetryLogs(prev => [`[${timestamp}] ${message}`, ...prev]);
  };

  // Initial logs
  useEffect(() => {
    logTelemetryEvent("🛡️ Giunti safety reactor initialized on host container.");
    logTelemetryEvent("🔄 Listening for pixel coords & quadrant touch gestures.");
  }, []);

  const handleSandboxEvent = (event: {
    quadrant: number;
    x: number;
    y: number;
    targetX?: number;
    targetY?: number;
    eventType: "hit" | "miss" | "distractor_hit";
    latencyMs?: number;
  }) => {
    const logId = `log_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    const newLog: GiuntiEventLog = {
      id: logId,
      quadrant: event.quadrant,
      x: event.x,
      y: event.y,
      targetX: event.targetX,
      targetY: event.targetY,
      eventType: event.eventType,
      latencyMs: event.latencyMs,
      timestamp: new Date().toLocaleTimeString("en-US", { hour12: false })
    };

    setEventLogs(prev => [...prev, newLog]);

    // Format telemetry messages for active monitor
    if (event.eventType === "hit") {
      logTelemetryEvent(
        `🎯 HIT: Zone Q0${event.quadrant} tapped successfully. Coordinate: [X:${event.x}, Y:${event.y}]. Response latency: ${event.latencyMs}ms.`
      );
    } else if (event.eventType === "distractor_hit") {
      logTelemetryEvent(
        `⚠️ DISTRACTOR ALARM: Collided with protective shield! Incorrect tap in Zone Q0${event.quadrant} at [X:${event.x}, Y:${event.y}]. Selective attention breached.`
      );
    } else {
      logTelemetryEvent(
        `❌ MISS: Area in Zone Q0${event.quadrant} tapped with no target match. Coordinates: [X:${event.x}, Y:${event.y}]. Accuracy decay detected.`
      );
    }
  };

  const handleSandboxFinish = (stats: {
    spawned: number;
    tapped: number;
    missed: number;
    distractorsTapped: number;
    avgLatency: number;
  }) => {
    logTelemetryEvent("🏁 Sandbox sequence finished. Compiling latency logs & coordinate reports...");

    // Compute Safety Rating
    // Base 100. Penalize misses, distractors, and slow latencies
    let score = 100;
    score -= stats.missed * 6;
    score -= stats.distractorsTapped * 8;
    
    const missesInGrid = eventLogs.filter(e => e.eventType === "miss").length;
    score -= missesInGrid * 2;

    // Latency adjustment
    if (stats.avgLatency > 1200) {
      score -= Math.min(25, Math.round((stats.avgLatency - 1200) / 40));
    } else if (stats.avgLatency < 550 && stats.tapped > 5) {
      score += 5; // Reward extreme reflex
    }

    const finalSafetyScore = Math.max(10, Math.min(100, score));

    // Calculate dimensions:
    // 1. Selective Attention: Based on avoiding distractors (max 100)
    const selectiveAttention = Math.max(10, Math.min(100, 100 - (stats.distractorsTapped * 12)));
    
    // 2. Reaction Velocity: Based on avg latency
    // 400ms is 100 score, 1600ms is 20 score
    const reactionVelocity = Math.max(10, Math.min(100, Math.round(100 - Math.max(0, (stats.avgLatency - 400) / 12))));

    // 3. Spatial Coordination: Based on target hits vs misses
    const totalTargets = stats.spawned || 1;
    const hitPercent = Math.round((stats.tapped / totalTargets) * 100);
    const spatialCoordination = Math.max(10, Math.min(100, hitPercent));

    const giuntiResult: GiuntiTestResult = {
      testId: "giunti-safety-test",
      testTitle: "Giunti Safety Test Attitudes / Behave",
      safetyScore: finalSafetyScore,
      completedAt: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      }),
      averageLatencyMs: stats.avgLatency,
      targetsSpawned: stats.spawned,
      targetsTapped: stats.tapped,
      targetsMissed: stats.missed,
      distractorsTapped: stats.distractorsTapped,
      logs: eventLogs
    };

    const finalResult: TestResult = {
      testId: "giunti-safety-test",
      testTitle: "Giunti Safety Test Attitudes / Behave",
      totalScore: finalSafetyScore,
      maxScore: 100,
      responses: [], // Handled inside dedicated result structures
      completedAt: giuntiResult.completedAt,
      giuntiResult
    };

    onComplete(finalResult);
  };

  return (
    <div id="giunti-assessment-container" className={`min-h-screen transition-colors duration-200 ${isDarkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"} flex flex-col font-sans`}>
      {/* Header Bar */}
      <header className={`px-4 py-4 md:px-8 border-b flex items-center justify-between transition-colors duration-200 ${
        isDarkMode ? "bg-slate-950 border-slate-900" : "bg-white border-slate-200 shadow-sm"
      }`}>
        <div className="flex items-center space-x-3">
          <button
            onClick={onCancel}
            className={`p-2 rounded-lg transition-colors cursor-pointer ${
              isDarkMode ? "hover:bg-slate-900 text-slate-400 hover:text-slate-200" : "hover:bg-slate-100 text-slate-600 hover:text-slate-900"
            }`}
            title="Cancel test and return to dashboard"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-sm font-bold tracking-tight">Giunti Safety Monitoring</h1>
            <p className={`text-[10px] font-mono ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
              COGNITIVE REACTION LATENCY AND SHIELD AUDIT SYSTEM
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          {/* Toggle Telemetry Console */}
          <button
            onClick={() => setShowTelemetryConsole(prev => !prev)}
            className={`p-2 rounded-lg transition-colors cursor-pointer ${
              isDarkMode ? "bg-slate-900 hover:bg-slate-800 text-slate-400" : "bg-slate-100 hover:bg-slate-250 text-slate-600 border border-slate-200"
            }`}
            title={showTelemetryConsole ? "Hide Telemetry Console" : "Show Telemetry Console"}
          >
            {showTelemetryConsole ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className={`p-2 rounded-lg transition-colors cursor-pointer ${
              isDarkMode ? "bg-slate-900 hover:bg-slate-800 text-yellow-400" : "bg-slate-100 hover:bg-slate-250 text-slate-600 border border-slate-200"
            }`}
          >
            {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Sandbox Grid */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Left Side: Game Stage */}
        <main className="lg:col-span-3 space-y-6 w-full flex flex-col justify-center">
          <div className="space-y-2 text-left">
            <h2 className="text-xl font-extrabold tracking-tight">Giunti Interactive Reflex Simulator</h2>
            <p className={`text-xs ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
              Only touch target circles. Avoid distractor squares. The test automatically finishes once the full sequence of 16 targets completes.
            </p>
          </div>

          <InteractionSandbox
            sandboxType="canvas_physics"
            onEvent={handleSandboxEvent}
            onFinish={handleSandboxFinish}
            isDarkMode={isDarkMode}
          />
        </main>

        {/* Right Side: Telemetry Terminal Console */}
        {showTelemetryConsole && (
          <aside className={`lg:col-span-1 w-full rounded-2xl border p-4 transition-all h-[500px] lg:h-[630px] flex flex-col ${
            isDarkMode
              ? "bg-slate-900/40 border-slate-850 shadow-xl"
              : "bg-slate-100/50 border-slate-200 shadow-sm"
          }`}>
            <div className="flex items-center justify-between pb-3 border-b border-dashed border-slate-800/10 dark:border-slate-100/10">
              <div className="flex items-center space-x-2">
                <Crosshair className="w-4 h-4 text-emerald-500 animate-pulse" />
                <span className="text-xs font-mono font-bold uppercase tracking-wider">
                  Hazard Streams
                </span>
              </div>
              <div className="flex items-center space-x-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[9px] font-mono text-slate-400">LIVE_GPS</span>
              </div>
            </div>

            <div className="p-3 my-3 rounded-lg border bg-slate-950 text-slate-350 border-slate-900 text-[11px] font-mono space-y-1.5 leading-normal">
              <p className="font-bold text-white flex items-center space-x-1">
                <Zap className="w-3 h-3 text-amber-400 shrink-0" />
                <span>REFLEX INTEGRITY</span>
              </p>
              <p className="text-slate-400">
                Tracking exact pointer touch coords [X,Y] and millisecond latency clock delays.
              </p>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 font-mono text-[10px] leading-relaxed scrollbar-thin">
              {telemetryLogs.length === 0 ? (
                <p className="text-slate-500 italic text-center pt-8">
                  Awaiting pointer taps...
                </p>
              ) : (
                telemetryLogs.map((log, index) => {
                  const isAlarm = log.includes("ALARM") || log.includes("MISS") || log.includes("decay");
                  return (
                    <div
                      key={index}
                      className={`p-2.5 rounded-lg border leading-relaxed transition-all ${
                        isAlarm
                          ? "bg-rose-950/15 border-rose-900/30 text-rose-400"
                          : isDarkMode
                            ? "bg-slate-950/40 border-slate-900 text-slate-400"
                            : "bg-white border-slate-200 text-slate-600"
                      }`}
                    >
                      {log}
                    </div>
                  );
                })
              )}
            </div>

            <div className="pt-3 border-t border-dashed border-slate-800/10 dark:border-slate-100/10 text-center">
              <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest">
                Giunti Latency Feed
              </span>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
