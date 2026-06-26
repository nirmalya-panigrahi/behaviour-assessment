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
  Check
} from "lucide-react";
import { CWB_DIMENSIONS, CWB_STATEMENTS, CWBDimension, CWBStatement } from "../data/cwbData";
import LinearScaler from "./LinearScaler";
import { TestResult, CWBTestResult, CWBResponse } from "../types";

interface SACSAssessmentProps {
  onComplete: (result: TestResult) => void;
  onCancel: () => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
}

const DIMENSION_ICONS: Record<string, any> = {
  absenteeism: Clock,
  safety: ShieldAlert,
  compliance: Activity,
};

const FREQUENCY_LABELS = [
  { value: 1, text: "Never", colorClass: "text-emerald-500 hover:bg-emerald-500/10 border-emerald-500/20 active:bg-emerald-500/20" },
  { value: 2, text: "Rarely", colorClass: "text-blue-500 hover:bg-blue-500/10 border-blue-500/20 active:bg-blue-500/20" },
  { value: 3, text: "Sometimes", colorClass: "text-amber-500 hover:bg-amber-500/10 border-amber-500/20 active:bg-amber-500/20" },
  { value: 4, text: "Often", colorClass: "text-orange-500 hover:bg-orange-500/10 border-orange-500/20 active:bg-orange-500/20" },
  { value: 5, text: "Frequently", colorClass: "text-rose-500 hover:bg-rose-500/10 border-rose-500/20 active:bg-rose-500/20" },
];

export default function SACSAssessment({
  onComplete,
  onCancel,
  isDarkMode,
  toggleTheme
}: SACSAssessmentProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [direction, setDirection] = useState<"next" | "prev">("next");
  const [validationError, setValidationError] = useState<string | null>(null);
  
  // Telemetry logs
  const [telemetryLogs, setTelemetryLogs] = useState<string[]>([]);
  const [showTelemetryConsole, setShowTelemetryConsole] = useState(true);

  // Time tracking for each question
  const questionStartTimeRef = useRef<number>(Date.now());
  const [questionTimes, setQuestionTimes] = useState<Record<string, number>>({});

  const currentStatement = CWB_STATEMENTS[currentIndex];
  const dimension = CWB_DIMENSIONS.find(d => d.id === currentStatement.dimension);
  const DimensionIcon = dimension ? (DIMENSION_ICONS[dimension.id] || ShieldAlert) : ShieldAlert;

  const currentScore = answers[currentStatement.id] !== undefined ? answers[currentStatement.id] : null;

  // Track start time on question slide mount or change
  useEffect(() => {
    questionStartTimeRef.current = Date.now();
  }, [currentIndex]);

  // Alert monitoring telemetry hook
  const logTelemetryEvent = (message: string) => {
    const timestamp = new Date().toLocaleTimeString("en-US", { hour12: false });
    setTelemetryLogs(prev => [`[${timestamp}] ${message}`, ...prev]);
  };

  const handleSelectScore = (score: number) => {
    setValidationError(null);
    const elapsedMs = Date.now() - questionStartTimeRef.current;
    
    // Save response time
    setQuestionTimes(prev => ({
      ...prev,
      [currentStatement.id]: elapsedMs
    }));

    // Alert monitoring logic: Check for rapid answers or elevated risks
    const wasAnsweringRapidly = elapsedMs < 1500;
    const isElevatedRisk = score >= 4; // "Often" or "Frequently" indicates higher counterproductive behavior tendency

    let telemetryMsg = `Statement ${currentIndex + 1} rated: "${FREQUENCY_LABELS[score - 1].text}" (${elapsedMs / 1000}s)`;
    if (wasAnsweringRapidly) {
      telemetryMsg += ` ⚠️ WARNING: RAPID SELECTION DETECTED (<1.5s)`;
    }
    if (isElevatedRisk) {
      telemetryMsg += ` 🚨 ELEVATED CWB COMPLIANCE ALERT: Potential tendency towards "${currentStatement.dimension}" non-compliance!`;
    }

    logTelemetryEvent(telemetryMsg);

    // Save answer
    setAnswers(prev => ({
      ...prev,
      [currentStatement.id]: score
    }));

    // Auto-advance with visual buffer
    if (currentIndex < CWB_STATEMENTS.length - 1) {
      setTimeout(() => {
        setDirection("next");
        setCurrentIndex(prev => prev + 1);
      }, 350);
    }
  };

  const handlePrev = () => {
    setValidationError(null);
    if (currentIndex > 0) {
      setDirection("prev");
      setCurrentIndex(prev => prev - 1);
    }
  };

  const handleNext = () => {
    setValidationError(null);
    if (currentIndex < CWB_STATEMENTS.length - 1) {
      setDirection("next");
      setCurrentIndex(prev => prev + 1);
    }
  };

  const totalAnswered = Object.keys(answers).length;
  const progressPercent = Math.round((totalAnswered / CWB_STATEMENTS.length) * 100);

  const handleSubmit = () => {
    if (totalAnswered < CWB_STATEMENTS.length) {
      const unansweredIdx = CWB_STATEMENTS.findIndex(s => answers[s.id] === undefined);
      if (unansweredIdx !== -1) {
        setValidationError(`Please complete all statements before submitting. Missing response on Statement ${unansweredIdx + 1}.`);
        setCurrentIndex(unansweredIdx);
        return;
      }
    }

    // Compute metrics
    const dimensionTotals: Record<string, number> = {};
    const dimensionCounts: Record<string, number> = {};

    CWB_DIMENSIONS.forEach(d => {
      dimensionTotals[d.id] = 0;
      dimensionCounts[d.id] = 0;
    });

    const detailedResponses: CWBResponse[] = [];

    CWB_STATEMENTS.forEach(stmt => {
      const score = answers[stmt.id] ?? 3;
      const elapsedMs = questionTimes[stmt.id] ?? 2000;
      dimensionTotals[stmt.dimension] += score;
      dimensionCounts[stmt.dimension] += 1;

      detailedResponses.push({
        statementId: stmt.id,
        statementText: stmt.text,
        dimension: stmt.dimension,
        score,
        timeSpentMs: elapsedMs
      });
    });

    const dimensionScores: Record<string, number> = {};
    CWB_DIMENSIONS.forEach(d => {
      const count = dimensionCounts[d.id] || 1;
      // Invert score or present raw 1-5 frequency average? 
      // Raw frequency is 1-5 where high score = higher risk of counterproductive behavior. We'll present the raw 1-5 scale directly.
      dimensionScores[d.id] = Number((dimensionTotals[d.id] / count).toFixed(2));
    });

    const cwbResult: CWBTestResult = {
      testId: "sacs-cwb-attitudes-behave",
      testTitle: "SACS Behavior (CWB) Attitudes / Behave",
      dimensionScores,
      responses: detailedResponses,
      alertLogs: telemetryLogs,
      completedAt: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      })
    };

    // Calculate aggregated compliance score (100 is perfect, i.e., all Never (1). Subtracting frequency deviations)
    // 12 statements * 5 max = 60 worst score. 12 statements * 1 min = 12 best score.
    // Total compliance percentage: (60 - sumOfScores) / (60 - 12) * 100
    const sumOfScores = Object.keys(answers).reduce((a, key) => a + (answers[key] ?? 0), 0);
    const compliancePct = Math.round(((60 - sumOfScores) / 48) * 100);

    const finalResult: TestResult = {
      testId: "sacs-cwb-attitudes-behave",
      testTitle: "SACS Behavior (CWB) Attitudes / Behave",
      totalScore: compliancePct,
      maxScore: 100,
      responses: [], // Not using default standard SJT responses
      completedAt: cwbResult.completedAt,
      cwbResult
    };

    onComplete(finalResult);
  };

  const slideVariants = {
    enter: (dir: "next" | "prev") => ({
      x: dir === "next" ? 100 : -100,
      opacity: 0
    }),
    center: {
      x: 0,
      opacity: 1
    },
    exit: (dir: "next" | "prev") => ({
      x: dir === "next" ? -100 : 100,
      opacity: 0
    })
  };

  return (
    <div id="cwb-assessment-container" className={`min-h-screen transition-colors duration-200 ${isDarkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"} flex flex-col font-sans`}>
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
            <h1 className="text-sm font-bold tracking-tight">SACS Behavior (CWB)</h1>
            <p className={`text-[10px] font-mono ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
              COUNTERPRODUCTIVE WORK BEHAVIOR ASSESSMENT // 12 FREQUENCY STATEMENT ITEMS
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          {/* Progress Badge */}
          <div className={`px-2.5 py-1 rounded border text-[10px] font-mono font-bold ${
            isDarkMode ? "bg-slate-900 border-slate-800 text-slate-400" : "bg-slate-100 border-slate-200 text-slate-600"
          }`}>
            PROGRESS: {totalAnswered} / {CWB_STATEMENTS.length}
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

      {/* Main Workspace split: Questions and live Telemetry monitor */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Left Side: Assessment Taking Card Stage (takes 3 cols on large screen, or full width) */}
        <main className={`lg:col-span-3 space-y-6 w-full flex flex-col justify-center`}>
          
          {/* Progress Tracker Bar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className={isDarkMode ? "text-slate-400" : "text-slate-600"}>
                Completion Ratio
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

          {/* Validation Error Alert Banner */}
          {validationError && (
            <div id="validation-error-banner" className="p-4 rounded-xl border border-red-900/40 bg-red-950/15 text-red-400 text-xs flex items-center space-x-2 animate-bounce">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{validationError}</span>
            </div>
          )}

          {/* High-Contrast Typography Block / Main Statement Prompt */}
          <div className="relative min-h-[440px] md:min-h-[400px] flex flex-col justify-between">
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
                } flex flex-col justify-between space-y-8 flex-1`}
              >
                {/* Card Meta Row */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-400 dark:bg-slate-600" />
                    <span className={`text-[10px] font-mono uppercase tracking-wider ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
                      Item {currentIndex + 1} of {CWB_STATEMENTS.length}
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

                {/* High-Contrast Typography Block */}
                <div className="space-y-4 my-auto py-6">
                  <span className={`text-xs font-mono font-extrabold uppercase tracking-widest ${isDarkMode ? "text-rose-500/80" : "text-rose-600/80"}`}>
                    Assessment Tendency Statement
                  </span>
                  <div className="border-l-4 border-slate-800 dark:border-slate-200 pl-4 md:pl-6">
                    <h2 className={`text-xl md:text-3xl font-extrabold tracking-tight leading-relaxed font-sans ${
                      isDarkMode ? "text-white" : "text-slate-950"
                    }`}>
                      "{currentStatement.text}"
                    </h2>
                  </div>
                  <p className={`text-xs ${isDarkMode ? "text-slate-400" : "text-slate-500"} font-mono mt-2`}>
                    Please rate honestly how often you exhibit this workplace behavior under busy or challenging conditions.
                  </p>
                </div>

                {/* Frequency Button Controller */}
                <div className="space-y-4 pt-6 border-t border-dashed border-slate-800/20 dark:border-slate-100/10">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center justify-between">
                    <span>Frequency Button Controller (Quick Click)</span>
                    <span className="font-bold">5-Step Scale</span>
                  </div>
                  
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 md:gap-3">
                    {FREQUENCY_LABELS.map((opt) => {
                      const isSelected = currentScore === opt.value;
                      return (
                        <button
                          key={opt.value}
                          onClick={() => handleSelectScore(opt.value)}
                          className={`group p-3 md:p-4 rounded-xl border text-center font-sans font-bold text-xs sm:text-sm tracking-tight transition-all duration-200 cursor-pointer flex flex-col items-center justify-center space-y-1 relative ${
                            isSelected
                              ? isDarkMode
                                ? "bg-slate-100 border-white text-slate-950 shadow-lg scale-102"
                                : "bg-slate-900 border-slate-950 text-white shadow-lg scale-102"
                              : isDarkMode
                                ? "bg-slate-950/50 border-slate-850 hover:border-slate-700 hover:bg-slate-900 text-slate-300"
                                : "bg-white border-slate-200 hover:border-slate-350 hover:bg-slate-50 text-slate-700 shadow-sm"
                          }`}
                        >
                          <span className={isSelected ? "" : opt.text === "Never" ? "text-emerald-500" : opt.text === "Rarely" ? "text-blue-500" : opt.text === "Sometimes" ? "text-amber-500" : opt.text === "Often" ? "text-orange-500" : "text-rose-500"}>
                            {opt.text}
                          </span>
                          <div className={`w-1.5 h-1.5 rounded-full mt-1.5 transition-all ${
                            isSelected 
                              ? "bg-slate-500 dark:bg-slate-400 scale-125" 
                              : isDarkMode ? "bg-slate-800 group-hover:bg-slate-700" : "bg-slate-200 group-hover:bg-slate-300"
                          }`} />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Sub-block using LinearScaler */}
                <div className="pt-4 border-t border-dashed border-slate-800/10 dark:border-slate-100/5">
                  <LinearScaler
                    value={currentScore}
                    onChange={handleSelectScore}
                    scaleSteps="cwb"
                    isDarkMode={isDarkMode}
                  />
                </div>

              </motion.div>
            </AnimatePresence>
          </div>

          {/* Bottom Navigation */}
          <div className="flex items-center justify-between pt-2">
            <button
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-mono font-bold border transition-colors ${
                currentIndex === 0
                  ? "opacity-40 cursor-not-allowed text-slate-400 border-slate-200 dark:border-slate-800"
                  : isDarkMode 
                    ? "border-slate-800 text-slate-300 hover:bg-slate-900 hover:text-white" 
                    : "border-slate-200 text-slate-700 hover:bg-slate-100 hover:text-slate-900 shadow-sm"
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Previous Item</span>
            </button>

            <div className="flex items-center space-x-3">
              {totalAnswered === CWB_STATEMENTS.length ? (
                <button
                  onClick={handleSubmit}
                  className={`flex items-center space-x-2 px-5 py-2.5 rounded-xl text-xs font-mono font-bold cursor-pointer transition-all shadow-lg ${
                    isDarkMode 
                      ? "bg-slate-100 hover:bg-white text-slate-950 shadow-white/5" 
                      : "bg-slate-900 hover:bg-slate-800 text-white shadow-slate-900/15"
                  }`}
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>Submit SACS Assessment</span>
                </button>
              ) : (
                <button
                  onClick={handleNext}
                  disabled={currentIndex === CWB_STATEMENTS.length - 1}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-mono font-bold border transition-colors ${
                    currentIndex === CWB_STATEMENTS.length - 1
                      ? "opacity-40 cursor-not-allowed text-slate-400 border-slate-200 dark:border-slate-800"
                      : isDarkMode 
                        ? "border-slate-800 text-slate-300 hover:bg-slate-900 hover:text-white" 
                        : "border-slate-200 text-slate-700 hover:bg-slate-100 hover:text-slate-900 shadow-sm"
                  }`}
                >
                  <span>Next Item</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </main>

        {/* Right Side: Live Alert Monitoring Telemetry Console */}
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
                  Telemetry Console
                </span>
              </div>
              <div className="flex items-center space-x-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[9px] font-mono text-slate-400">ACTIVE</span>
              </div>
            </div>

            <div className="p-3 my-3 rounded-lg border bg-slate-950 text-slate-300 border-slate-900 text-[11px] font-mono space-y-1.5 leading-normal">
              <p className="font-bold text-white flex items-center space-x-1">
                <Zap className="w-3 h-3 text-amber-400 shrink-0" />
                <span>CWB ALERTS INITIATED</span>
              </p>
              <p className="text-slate-400">
                Evaluating safety adherence, break times, and operational documentation omissions in real-time.
              </p>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 font-mono text-[10px] leading-relaxed scrollbar-thin">
              {telemetryLogs.length === 0 ? (
                <p className="text-slate-500 italic text-center pt-8">
                  No active telemetry signals. Select an answer to start logging.
                </p>
              ) : (
                telemetryLogs.map((log, index) => {
                  const isAlert = log.includes("ALERT") || log.includes("WARNING");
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
                SACS CWB Live Stream
              </span>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
