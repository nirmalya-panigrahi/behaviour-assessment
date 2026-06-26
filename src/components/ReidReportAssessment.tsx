import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Activity,
  ShieldAlert,
  Eye,
  EyeOff,
  Sun,
  Moon,
  AlertTriangle,
  Clock,
  Zap,
  Check,
  X,
  Lock
} from "lucide-react";
import { REID_DIMENSIONS, REID_STATEMENTS, ReidDimension, ReidStatement } from "../data/reidData";
import BinaryTriage from "./BinaryTriage";
import { TestResult, ReidTestResult, ReidResponse } from "../types";

interface ReidReportAssessmentProps {
  onComplete: (result: TestResult) => void;
  onCancel: () => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
}

const DIMENSION_ICONS: Record<string, any> = {
  theft: ShieldAlert,
  compliance: Activity,
  honesty: CheckCircle,
};

export default function ReidReportAssessment({
  onComplete,
  onCancel,
  isDarkMode,
  toggleTheme
}: ReidReportAssessmentProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, { choice: "Agree" | "Disagree" | "Timed Out"; timeSpentMs: number }>>({});
  const [direction, setDirection] = useState<"next" | "prev">("next");
  const [validationError, setValidationError] = useState<string | null>(null);

  // Telemetry logs
  const [telemetryLogs, setTelemetryLogs] = useState<string[]>([]);
  const [showTelemetryConsole, setShowTelemetryConsole] = useState(true);

  const currentStatement = REID_STATEMENTS[currentIndex];
  const dimension = REID_DIMENSIONS.find(d => d.id === currentStatement.dimension);
  const DimensionIcon = dimension ? (DIMENSION_ICONS[dimension.id] || ShieldAlert) : ShieldAlert;

  // Log telemetry event
  const logTelemetryEvent = (message: string) => {
    const timestamp = new Date().toLocaleTimeString("en-US", { hour12: false });
    setTelemetryLogs(prev => [`[${timestamp}] ${message}`, ...prev]);
  };

  // Initial greeting
  useEffect(() => {
    logTelemetryEvent("🔒 Reid Triage engine initialized with 5000ms limit.");
    logTelemetryEvent("⚠️ Backtracking disabled: choice submissions are absolute.");
  }, []);

  const handleSelectChoice = (choice: "Agree" | "Disagree" | "Timed Out", elapsedMs: number) => {
    setValidationError(null);

    // Alert monitoring / Telemetry logic
    const isRapid = choice !== "Timed Out" && elapsedMs < 1500;
    const isHonest = choice !== "Timed Out" && choice === currentStatement.honestChoice;

    let logMessage = `Statement ${currentIndex + 1} rated: "${choice}" (${(elapsedMs / 1000).toFixed(2)}s)`;

    if (choice === "Timed Out") {
      logMessage = `🚨 TIMEOUT ALERT: Item ${currentIndex + 1} exceeded 5.00s threshold! Flagged as zero-integrity.`;
    } else {
      if (isRapid) {
        logMessage += ` ⚡ SPEED WARNING: Selection took <1.5s (potential robotic pattern detected)`;
      }
      if (!isHonest) {
        logMessage += ` ⚠️ SECURITY FLAG: Choice represents potential tolerance for workplace "${currentStatement.dimension}" risk.`;
      }
    }

    logTelemetryEvent(logMessage);

    // Save answer
    setAnswers(prev => ({
      ...prev,
      [currentStatement.id]: { choice, timeSpentMs: elapsedMs }
    }));

    // Go to next or auto-submit
    if (currentIndex < REID_STATEMENTS.length - 1) {
      setTimeout(() => {
        setDirection("next");
        setCurrentIndex(prev => prev + 1);
      }, 300);
    } else {
      // Auto-submit or show final step
      logTelemetryEvent("🏁 All 12 items evaluated. Click 'Submit Assessment' to lock in score report.");
    }
  };

  const totalAnswered = Object.keys(answers).length;
  const progressPercent = Math.round((totalAnswered / REID_STATEMENTS.length) * 100);

  const handleSubmit = () => {
    if (totalAnswered < REID_STATEMENTS.length) {
      const unansweredIdx = REID_STATEMENTS.findIndex(s => answers[s.id] === undefined);
      if (unansweredIdx !== -1) {
        setValidationError(`Please finish all statement triages. Timed out or missing response at Item ${unansweredIdx + 1}.`);
        setCurrentIndex(unansweredIdx);
        return;
      }
    }

    // Compute metrics
    const dimensionTotals: Record<string, number> = {};
    const dimensionCounts: Record<string, number> = {};
    let honestCount = 0;
    let timeoutCount = 0;

    REID_DIMENSIONS.forEach(d => {
      dimensionTotals[d.id] = 0;
      dimensionCounts[d.id] = 0;
    });

    const detailedResponses: ReidResponse[] = [];

    REID_STATEMENTS.forEach(stmt => {
      const ans = answers[stmt.id] || { choice: "Timed Out" as const, timeSpentMs: 5000 };
      const userChoice = ans.choice;
      const elapsedMs = ans.timeSpentMs;

      const isHonest = userChoice !== "Timed Out" && userChoice === stmt.honestChoice;

      dimensionCounts[stmt.dimension] += 1;
      if (isHonest) {
        honestCount += 1;
        dimensionTotals[stmt.dimension] += 1;
      }
      if (userChoice === "Timed Out") {
        timeoutCount += 1;
      }

      detailedResponses.push({
        statementId: stmt.id,
        statementText: stmt.text,
        dimension: stmt.dimension,
        userChoice,
        isHonestResponse: isHonest,
        timeSpentMs: elapsedMs
      });
    });

    // Dimension percentage scores
    const dimensionScores: Record<string, number> = {};
    REID_DIMENSIONS.forEach(d => {
      const count = dimensionCounts[d.id] || 1;
      const positive = dimensionTotals[d.id] || 0;
      dimensionScores[d.id] = Math.round((positive / count) * 100);
    });

    // Total Integrity Score: percentage of high-integrity responses
    const totalIntegrityScore = Math.round((honestCount / REID_STATEMENTS.length) * 100);

    const reidResult: ReidTestResult = {
      testId: "reid-report-attitudes-behave",
      testTitle: "Reid Report Integrity Attitudes / Behave",
      totalIntegrityScore,
      dimensionScores,
      responses: detailedResponses,
      timeoutCount,
      completedAt: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      })
    };

    const finalResult: TestResult = {
      testId: "reid-report-attitudes-behave",
      testTitle: "Reid Report Integrity Attitudes / Behave",
      totalScore: totalIntegrityScore,
      maxScore: 100,
      responses: [], // Handled inside dedicated result fields
      completedAt: reidResult.completedAt,
      reidResult
    };

    onComplete(finalResult);
  };

  const slideVariants = {
    enter: (dir: "next" | "prev") => ({
      x: dir === "next" ? 120 : -120,
      opacity: 0
    }),
    center: {
      x: 0,
      opacity: 1
    },
    exit: (dir: "next" | "prev") => ({
      x: dir === "next" ? -120 : 120,
      opacity: 0
    })
  };

  return (
    <div id="reid-assessment-container" className={`min-h-screen transition-colors duration-200 ${isDarkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"} flex flex-col font-sans`}>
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
            <h1 className="text-sm font-bold tracking-tight">Reid Report Integrity</h1>
            <p className={`text-[10px] font-mono ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
              RAPID BINARY TRIAGE SYSTEM // 12 COMPLIANCE STATEMENTS
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          {/* Progress Badge */}
          <div className={`px-2.5 py-1 rounded border text-[10px] font-mono font-bold ${
            isDarkMode ? "bg-slate-900 border-slate-800 text-slate-400" : "bg-slate-100 border-slate-200 text-slate-600"
          }`}>
            PROGRESS: {totalAnswered} / {REID_STATEMENTS.length}
          </div>

          {/* Toggle Telemetry Overlay */}
          <button
            onClick={() => setShowTelemetryConsole(prev => !prev)}
            className={`p-2 rounded-lg transition-colors cursor-pointer ${
              isDarkMode ? "bg-slate-900 hover:bg-slate-800 text-slate-400" : "bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-200"
            }`}
            title={showTelemetryConsole ? "Hide Telemetry Console" : "Show Telemetry Console"}
          >
            {showTelemetryConsole ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className={`p-2 rounded-lg transition-colors cursor-pointer ${
              isDarkMode ? "bg-slate-900 hover:bg-slate-800 text-yellow-400" : "bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-200"
            }`}
          >
            {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Workspace grid: Split assessment & Telemetry monitor */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Left Side: Assessment Taking Card Stage */}
        <main className="lg:col-span-3 space-y-6 w-full flex flex-col justify-center">

          {/* Progress bar ratio */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className={isDarkMode ? "text-slate-400" : "text-slate-600"}>
                Overall Evaluated Items
              </span>
              <span className="font-bold text-slate-500 dark:text-slate-400">
                {progressPercent}%
              </span>
            </div>
            <div className={`w-full h-1.5 rounded-full overflow-hidden ${isDarkMode ? "bg-slate-900" : "bg-slate-200"}`}>
              <div
                className="h-full bg-slate-800 dark:bg-slate-200 transition-all duration-300 rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Validation Alert */}
          {validationError && (
            <div className="p-4 rounded-xl border border-red-900/40 bg-red-950/15 text-red-400 text-xs flex items-center space-x-2 animate-bounce">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{validationError}</span>
            </div>
          )}

          {/* Main Statement Prompt & Triage Input Card */}
          <div className="relative min-h-[460px] flex flex-col justify-between">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={currentStatement.id}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.22, ease: "easeInOut" }}
                className={`w-full p-6 md:p-10 rounded-2xl border transition-all ${
                  isDarkMode
                    ? "bg-slate-900/60 border-slate-850 shadow-2xl shadow-black/40"
                    : "bg-white border-slate-200 shadow-xl shadow-slate-150/40"
                } flex flex-col justify-between space-y-6 flex-1`}
              >
                {/* Meta details */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Lock className="w-3.5 h-3.5 text-slate-400 dark:text-slate-600" />
                    <span className={`text-[10px] font-mono uppercase tracking-wider ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
                      Card {currentIndex + 1} of {REID_STATEMENTS.length}
                    </span>
                  </div>

                  {dimension && (
                    <div className={`flex items-center space-x-1.5 px-3 py-1 rounded-full border text-[10px] font-mono font-bold ${
                      isDarkMode
                        ? "bg-slate-950/80 border-slate-850 text-slate-300"
                        : "bg-slate-100 border-slate-250 text-slate-700 shadow-sm"
                    }`}>
                      <DimensionIcon className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
                      <span>{dimension.name}</span>
                    </div>
                  )}
                </div>

                {/* Question Block */}
                <div className="space-y-4 my-auto py-4">
                  <span className={`text-xs font-mono font-extrabold uppercase tracking-widest ${isDarkMode ? "text-rose-500/85" : "text-rose-600/85"}`}>
                    Point-Blank Integrity Statement
                  </span>
                  <div className="border-l-4 border-slate-800 dark:border-slate-200 pl-4 md:pl-6">
                    <h2 className={`text-xl md:text-2xl font-extrabold tracking-tight leading-relaxed font-sans ${
                      isDarkMode ? "text-white" : "text-slate-950"
                    }`}>
                      "{currentStatement.text}"
                    </h2>
                  </div>
                </div>

                {/* Nested <BinaryTriage/> with 5000ms timer */}
                <div className="pt-4 border-t border-dashed border-slate-800/15 dark:border-slate-100/10">
                  <BinaryTriage
                    statement={currentStatement}
                    itemTimeoutMs={5000}
                    backtrackingAllowed={false}
                    onSelect={handleSelectChoice}
                    isDarkMode={isDarkMode}
                  />
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Submit block if complete */}
          <div className="flex items-center justify-between pt-2">
            <span className={`text-[11px] font-mono italic ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
              *Choice inputs are automatically locked on select.
            </span>

            {totalAnswered === REID_STATEMENTS.length && (
              <button
                onClick={handleSubmit}
                className={`flex items-center space-x-2 px-6 py-3 rounded-xl text-xs font-mono font-bold cursor-pointer transition-all shadow-lg ${
                  isDarkMode
                    ? "bg-slate-100 hover:bg-white text-slate-950 shadow-white/5"
                    : "bg-slate-900 hover:bg-slate-800 text-white shadow-slate-900/15"
                }`}
              >
                <CheckCircle className="w-4 h-4" />
                <span>Submit Reid Report Assessment</span>
              </button>
            )}
          </div>

        </main>

        {/* Right Side: Telemetry Alarm & Compliance Warning Terminal */}
        {showTelemetryConsole && (
          <aside className={`lg:col-span-1 w-full rounded-2xl border p-4 transition-all h-[520px] lg:h-[630px] flex flex-col ${
            isDarkMode
              ? "bg-slate-900/40 border-slate-850 shadow-xl"
              : "bg-slate-100/50 border-slate-200 shadow-sm"
          }`}>
            <div className="flex items-center justify-between pb-3 border-b border-dashed border-slate-800/10 dark:border-slate-100/10">
              <div className="flex items-center space-x-2">
                <ShieldAlert className="w-4 h-4 text-rose-500 animate-pulse" />
                <span className="text-xs font-mono font-bold uppercase tracking-wider">
                  Reid Triage Logs
                </span>
              </div>
              <div className="flex items-center space-x-1">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                <span className="text-[9px] font-mono text-slate-400">MONITOR</span>
              </div>
            </div>

            <div className="p-3 my-3 rounded-lg border bg-slate-950 text-slate-350 border-slate-900 text-[11px] font-mono space-y-1.5 leading-normal">
              <p className="font-bold text-white flex items-center space-x-1">
                <Zap className="w-3 h-3 text-amber-400 shrink-0" />
                <span>INTEGRITY VERIFIER</span>
              </p>
              <p className="text-slate-400">
                Evaluating answer velocities and point-blank honesty choices in real-time.
              </p>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 font-mono text-[10px] leading-relaxed scrollbar-thin">
              {telemetryLogs.length === 0 ? (
                <p className="text-slate-500 italic text-center pt-8">
                  Waiting for selection signals...
                </p>
              ) : (
                telemetryLogs.map((log, index) => {
                  const isAlert = log.includes("ALERT") || log.includes("WARNING") || log.includes("FLAG");
                  return (
                    <div
                      key={index}
                      className={`p-2.5 rounded-lg border leading-relaxed transition-all ${
                        isAlert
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
                Reid Integrity Feed
              </span>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
