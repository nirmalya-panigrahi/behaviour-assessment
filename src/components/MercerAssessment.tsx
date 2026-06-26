import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ArrowLeft, 
  ArrowRight, 
  CheckCircle, 
  RotateCcw, 
  Sun, 
  Moon, 
  Compass, 
  Check, 
  Sparkles, 
  Gauge, 
  Cpu 
} from "lucide-react";
import { MERCER_DIMENSIONS, MERCER_PAIRS, MercerPair } from "../data/mercerData";
import LinearScaler from "./LinearScaler";
import { TestResult, MercerTestResult, MercerResponse } from "../types";

interface MercerAssessmentProps {
  onComplete: (result: TestResult) => void;
  onCancel: () => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
}

export default function MercerAssessment({
  onComplete,
  onCancel,
  isDarkMode,
  toggleTheme
}: MercerAssessmentProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  // Store responses: key is pairId, value is score (1 to 5)
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [direction, setDirection] = useState<"next" | "prev">("next");

  const currentPair = MERCER_PAIRS[currentIndex];
  const dimension = MERCER_DIMENSIONS.find(d => d.id === currentPair.dimension);

  const currentScore = answers[currentPair.id] !== undefined ? answers[currentPair.id] : null;

  const handleSelectScore = (score: number) => {
    // Save answer
    setAnswers(prev => ({
      ...prev,
      [currentPair.id]: score
    }));

    // Auto-advance with a slight delay for positive feedback
    if (currentIndex < MERCER_PAIRS.length - 1) {
      setTimeout(() => {
        setDirection("next");
        setCurrentIndex(prev => prev + 1);
      }, 350);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setDirection("prev");
      setCurrentIndex(prev => prev - 1);
    }
  };

  const handleNext = () => {
    if (currentIndex < MERCER_PAIRS.length - 1) {
      setDirection("next");
      setCurrentIndex(prev => prev + 1);
    }
  };

  const totalAnswered = Object.keys(answers).length;
  const progressPercent = Math.round((totalAnswered / MERCER_PAIRS.length) * 100);

  const handleSubmit = () => {
    if (totalAnswered < MERCER_PAIRS.length) {
      const unansweredIdx = MERCER_PAIRS.findIndex(p => answers[p.id] === undefined);
      if (unansweredIdx !== -1) {
        setCurrentIndex(unansweredIdx);
        return;
      }
    }

    // Process scores
    const dimensionScores: Record<string, number> = {};
    const detailedResponses: MercerResponse[] = [];

    MERCER_PAIRS.forEach(pair => {
      const score = answers[pair.id] ?? 3; // Default to neutral if somehow unanswered
      
      // Store the score (1 to 5) directly for each dimension
      dimensionScores[pair.dimension] = score;

      detailedResponses.push({
        pairId: pair.id,
        dimension: pair.dimension,
        targetA: pair.targetA,
        targetB: pair.targetB,
        score
      });
    });

    const completedAtStr = new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });

    const mercerResult: MercerTestResult = {
      testId: "mercer-attitudes-behave",
      testTitle: "Workplace Culture (Mercer)",
      dimensionScores,
      responses: detailedResponses,
      completedAt: completedAtStr
    };

    const finalResult: TestResult = {
      testId: "mercer-attitudes-behave",
      testTitle: "Workplace Culture (Mercer)",
      totalScore: 0, // Values and culture profiles don't use absolute score success values
      maxScore: 100,
      responses: [],
      completedAt: completedAtStr,
      mercerResult
    };

    onComplete(finalResult);
  };

  // Animation variants for transitions
  const slideVariants = {
    enter: (dir: "next" | "prev") => ({
      x: dir === "next" ? 80 : -80,
      opacity: 0
    }),
    center: {
      x: 0,
      opacity: 1
    },
    exit: (dir: "next" | "prev") => ({
      x: dir === "next" ? -80 : 80,
      opacity: 0
    })
  };

  return (
    <div id="mercer-assessment-container" className={`min-h-screen transition-colors duration-200 ${isDarkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"} flex flex-col font-sans`}>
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
            <h1 className="text-sm font-bold tracking-tight">Workplace Culture Profile (Mercer)</h1>
            <p className={`text-[10px] font-mono ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
              OPPOSING OPERATIONAL PREFERENCES // 10 DIMENSIONS
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          {/* Progress Badge */}
          <div className={`px-2.5 py-1 rounded border text-[10px] font-mono font-bold ${
            isDarkMode ? "bg-slate-900 border-slate-800 text-slate-400" : "bg-slate-100 border-slate-200 text-slate-600"
          }`}>
            COMPLETED: {totalAnswered} / {MERCER_PAIRS.length}
          </div>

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

      {/* Main Workspace */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-4 md:p-8 flex flex-col justify-center space-y-6">
        
        {/* Progress Tracker Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className={isDarkMode ? "text-slate-400" : "text-slate-600"}>
              Culture Match Progress
            </span>
            <span className="font-bold text-indigo-500">
              {progressPercent}%
            </span>
          </div>
          <div className={`w-full h-1.5 rounded-full overflow-hidden ${isDarkMode ? "bg-slate-900" : "bg-slate-200"}`}>
            <div 
              className="h-full bg-indigo-500 transition-all duration-300 rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* The Card Stage */}
        <div className="relative min-h-[460px] md:min-h-[400px] flex flex-col justify-between">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentPair.id}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.22, ease: "easeInOut" }}
              className={`w-full p-6 md:p-10 rounded-2xl border transition-all ${
                isDarkMode ? "bg-slate-900/60 border-slate-850 shadow-2xl shadow-black/40" : "bg-white border-slate-200 shadow-xl shadow-slate-150/40"
              } flex flex-col justify-between space-y-8 flex-1`}
            >
              {/* Card Meta Row */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className={`w-2.5 h-2.5 rounded-full animate-pulse bg-indigo-500`} />
                  <span className={`text-[10px] font-mono uppercase tracking-wider ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
                    Comparison {currentIndex + 1} of {MERCER_PAIRS.length}
                  </span>
                </div>

                {dimension && (
                  <div className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-full border text-[10px] font-mono ${
                    isDarkMode 
                      ? "bg-slate-950/60 border-slate-800 text-slate-300" 
                      : "bg-slate-50 border-slate-200 text-slate-700"
                  }`}>
                    <Compass className="w-3.5 h-3.5 text-indigo-500 animate-spin-slow" />
                    <span>{dimension.name}</span>
                  </div>
                )}
              </div>

              {/* Polar-boundary text container */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-12 relative pt-2">
                {/* Center Divider for Visual Rhythm on Desktop */}
                <div className={`absolute top-0 bottom-0 left-1/2 w-px border-l border-dashed hidden md:block transition-colors ${
                  isDarkMode ? "border-slate-800" : "border-slate-200"
                }`} />

                {/* Left Polar Option A */}
                <div className={`space-y-3 rounded-xl p-4 transition-all duration-300 ${
                  currentScore !== null && currentScore < 3 
                    ? (isDarkMode ? "bg-indigo-950/15 border border-indigo-900/30 shadow-inner" : "bg-indigo-50/50 border border-indigo-100 shadow-sm")
                    : (isDarkMode ? "bg-slate-950/20 border border-transparent" : "bg-slate-50/10 border border-transparent")
                }`}>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold text-indigo-500 bg-indigo-500/10 dark:bg-indigo-500/20 px-2 py-0.5 rounded">
                      OPTION A
                    </span>
                    <span className={`text-[10px] font-mono uppercase tracking-wider ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
                      {currentPair.dimensionA}
                    </span>
                  </div>
                  <p className={`text-sm md:text-base leading-relaxed font-sans font-medium ${
                    currentScore !== null && currentScore < 3 
                      ? (isDarkMode ? "text-indigo-200" : "text-indigo-900")
                      : (isDarkMode ? "text-slate-300" : "text-slate-700")
                  }`}>
                    {currentPair.targetA}
                  </p>
                </div>

                {/* Right Polar Option B */}
                <div className={`space-y-3 rounded-xl p-4 transition-all duration-300 ${
                  currentScore !== null && currentScore > 3 
                    ? (isDarkMode ? "bg-emerald-950/15 border border-emerald-900/30 shadow-inner" : "bg-emerald-50/50 border border-emerald-100 shadow-sm")
                    : (isDarkMode ? "bg-slate-950/20 border border-transparent" : "bg-slate-50/10 border border-transparent")
                }`}>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold text-emerald-500 bg-emerald-500/10 dark:bg-emerald-500/20 px-2 py-0.5 rounded">
                      OPTION B
                    </span>
                    <span className={`text-[10px] font-mono uppercase tracking-wider ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
                      {currentPair.dimensionB}
                    </span>
                  </div>
                  <p className={`text-sm md:text-base leading-relaxed font-sans font-medium ${
                    currentScore !== null && currentScore > 3 
                      ? (isDarkMode ? "text-emerald-200" : "text-emerald-900")
                      : (isDarkMode ? "text-slate-300" : "text-slate-700")
                  }`}>
                    {currentPair.targetB}
                  </p>
                </div>
              </div>

              {/* Center-anchored tracking slider & proximity indicator array */}
              <div className="space-y-5 pt-4 border-t border-dashed border-slate-800/20 dark:border-slate-100/10">
                <div className="flex items-center justify-between px-1">
                  <span className={`text-[10px] font-mono uppercase tracking-widest ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
                    ← Prefer A
                  </span>
                  
                  {/* Proximity Indicator Track */}
                  <div className="flex items-center space-x-1">
                    {[1, 2, 3, 4, 5].map((idx) => {
                      const isActive = currentScore === idx;
                      let indicatorColor = isDarkMode ? "bg-slate-800" : "bg-slate-200";
                      
                      if (isActive) {
                        if (idx < 3) indicatorColor = "bg-indigo-500 scale-125 shadow shadow-indigo-500/50";
                        else if (idx > 3) indicatorColor = "bg-emerald-500 scale-125 shadow shadow-emerald-500/50";
                        else indicatorColor = "bg-slate-500 scale-125 shadow shadow-slate-500/50";
                      }

                      return (
                        <div 
                          key={idx} 
                          className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${indicatorColor}`}
                        />
                      );
                    })}
                  </div>

                  <span className={`text-[10px] font-mono uppercase tracking-widest ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
                    Prefer B →
                  </span>
                </div>

                <LinearScaler
                  value={currentScore}
                  onChange={handleSelectScore}
                  scaleSteps="5"
                  isDarkMode={isDarkMode}
                />
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation Footers */}
        <div className="flex items-center justify-between pt-4">
          <button
            onClick={handlePrev}
            disabled={currentIndex === 0}
            className={`flex items-center space-x-2 text-xs font-mono transition-colors px-4 py-2.5 rounded-lg border cursor-pointer ${
              currentIndex === 0 
                ? "opacity-30 cursor-not-allowed" 
                : isDarkMode 
                  ? "bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-850 hover:text-slate-200" 
                  : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-950 shadow-sm"
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>PREV PAIR</span>
          </button>

          {currentIndex === MERCER_PAIRS.length - 1 ? (
            <button
              onClick={handleSubmit}
              disabled={totalAnswered < MERCER_PAIRS.length}
              className={`flex items-center space-x-2 text-xs font-mono transition-colors px-5 py-2.5 rounded-lg border cursor-pointer font-bold ${
                totalAnswered < MERCER_PAIRS.length
                  ? "opacity-50 bg-slate-800/40 border-slate-800 text-slate-500 cursor-not-allowed"
                  : "bg-indigo-600 border-indigo-700 text-white hover:bg-indigo-500 shadow-lg shadow-indigo-950/20"
              }`}
            >
              <span>SUBMIT EVALUATION</span>
              <CheckCircle className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleNext}
              className={`flex items-center space-x-2 text-xs font-mono transition-colors px-4 py-2.5 rounded-lg border cursor-pointer ${
                isDarkMode 
                  ? "bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-850 hover:text-slate-200" 
                  : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-950 shadow-sm"
              }`}
            >
              <span>NEXT PAIR</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Helpful context for the assessor */}
        <div className="text-center">
          <p className={`text-[10px] font-mono ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
            TIP: MERCER EVALUATIONS DETERMINE CULTURAL CONSONANCE BETWEEN YOUR WORKING HABITS AND YOUR TARGET EMPLOYER.
          </p>
        </div>

      </main>
    </div>
  );
}
