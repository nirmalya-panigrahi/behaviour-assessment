import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ArrowLeft, 
  ArrowRight, 
  CheckCircle, 
  Activity, 
  Heart, 
  HelpCircle,
  Sun,
  Moon,
  AlertCircle
} from "lucide-react";
import { PEC_DIMENSIONS, PEC_STATEMENTS, PECDimension, PECStatement } from "../data/pecData";
import LinearScaler from "./LinearScaler";
import { TestResult, PECTestResult, PECResponse } from "../types";

interface PECAssessmentProps {
  onComplete: (result: TestResult) => void;
  onCancel: () => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
}

const DIMENSION_ICONS: Record<string, any> = {
  intrapersonal_regulation: Activity,
  interpersonal_empathy: Heart,
};

export default function PECAssessment({
  onComplete,
  onCancel,
  isDarkMode,
  toggleTheme
}: PECAssessmentProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  // Store responses: key is statementId, value is score (1 to 5)
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [direction, setDirection] = useState<"next" | "prev">("next");
  const [validationError, setValidationError] = useState<string | null>(null);

  const currentStatement = PEC_STATEMENTS[currentIndex];
  const dimension = PEC_DIMENSIONS.find(d => d.id === currentStatement.dimension);
  const DimensionIcon = dimension ? (DIMENSION_ICONS[dimension.id] || HelpCircle) : HelpCircle;

  const currentScore = answers[currentStatement.id] !== undefined ? answers[currentStatement.id] : null;

  const handleSelectScore = (score: number) => {
    setValidationError(null);
    // Save answer
    setAnswers(prev => ({
      ...prev,
      [currentStatement.id]: score
    }));

    // Auto-advance with slight delay for satisfying visual feedback
    if (currentIndex < PEC_STATEMENTS.length - 1) {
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
    if (currentIndex < PEC_STATEMENTS.length - 1) {
      setDirection("next");
      setCurrentIndex(prev => prev + 1);
    }
  };

  const totalAnswered = Object.keys(answers).length;
  const progressPercent = Math.round((totalAnswered / PEC_STATEMENTS.length) * 100);

  const handleSubmit = () => {
    if (totalAnswered < PEC_STATEMENTS.length) {
      const unansweredIdx = PEC_STATEMENTS.findIndex(s => answers[s.id] === undefined);
      if (unansweredIdx !== -1) {
        setValidationError(`Please complete all statements before submitting. Missing response on Statement ${unansweredIdx + 1}.`);
        setCurrentIndex(unansweredIdx);
        return;
      }
    }

    // All answered! Compute results
    const dimensionTotals: Record<string, number> = {};
    const dimensionCounts: Record<string, number> = {};

    PEC_DIMENSIONS.forEach(d => {
      dimensionTotals[d.id] = 0;
      dimensionCounts[d.id] = 0;
    });

    const detailedResponses: PECResponse[] = [];

    PEC_STATEMENTS.forEach(stmt => {
      const score = answers[stmt.id] ?? 3; // Default to 3 (Neutral) if unanswered
      dimensionTotals[stmt.dimension] += score;
      dimensionCounts[stmt.dimension] += 1;

      detailedResponses.push({
        statementId: stmt.id,
        statementText: stmt.text,
        dimension: stmt.dimension,
        score
      });
    });

    const dimensionScores: Record<string, number> = {};
    PEC_DIMENSIONS.forEach(d => {
      const count = dimensionCounts[d.id] || 1;
      dimensionScores[d.id] = Number((dimensionTotals[d.id] / count).toFixed(2));
    });

    const pecResult: PECTestResult = {
      testId: "pec-attitudes-behave",
      testTitle: "Profile of Emotion (PEC) Attitudes / Behave",
      dimensionScores,
      responses: detailedResponses,
      completedAt: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      })
    };

    const finalResult: TestResult = {
      testId: "pec-attitudes-behave",
      testTitle: "Profile of Emotion (PEC) Attitudes / Behave",
      totalScore: 0, // Profile tests do not use absolute right/wrong scores
      maxScore: 100,
      responses: [],
      completedAt: pecResult.completedAt,
      pecResult
    };

    onComplete(finalResult);
  };

  // Animation variants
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
    <div id="pec-assessment-container" className={`min-h-screen transition-colors duration-200 ${isDarkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"} flex flex-col font-sans`}>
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
            <h1 className="text-sm font-bold tracking-tight">Profile of Emotion (PEC)</h1>
            <p className={`text-[10px] font-mono ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
              INTRAPERSONAL & INTERPERSONAL EMOTIONAL PROFILE // 8 AGREEMENT ITEMS
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          {/* Progress Badge */}
          <div className={`px-2.5 py-1 rounded border text-[10px] font-mono font-bold ${
            isDarkMode ? "bg-slate-900 border-slate-800 text-slate-400" : "bg-slate-100 border-slate-200 text-slate-600"
          }`}>
            COMPLETED: {totalAnswered} / {PEC_STATEMENTS.length}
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
      <main className="flex-1 max-w-3xl w-full mx-auto p-4 md:p-8 flex flex-col justify-center space-y-6">
        
        {/* Progress Tracker Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className={isDarkMode ? "text-slate-400" : "text-slate-600"}>
              Progress Indicator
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
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        {/* The Card Stage (Validation Layout Container) */}
        <div className="relative min-h-[380px] md:min-h-[340px] flex flex-col justify-between">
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
                  <span className={`w-2.5 h-2.5 rounded-full bg-slate-400 dark:bg-slate-600`} />
                  <span className={`text-[10px] font-mono uppercase tracking-wider ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
                    Statement {currentIndex + 1} of {PEC_STATEMENTS.length}
                  </span>
                </div>

                {dimension && (
                  <div className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-full border text-[10px] font-mono ${
                    isDarkMode 
                      ? "bg-slate-950/60 border-slate-800 text-slate-300" 
                      : "bg-slate-50 border-slate-200 text-slate-700"
                  }`}>
                    <DimensionIcon className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                    <span>{dimension.name}</span>
                  </div>
                )}
              </div>

              {/* Main Statement Prompt */}
              <div className="space-y-4">
                <span className={`text-xs font-mono uppercase tracking-widest ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
                  Do you align with this behavior?
                </span>
                <blockquote className={`text-lg md:text-2xl font-bold tracking-tight leading-relaxed font-sans ${
                  isDarkMode ? "text-slate-100" : "text-slate-900"
                }`}>
                  "{currentStatement.text}"
                </blockquote>
              </div>

              {/* Slider Input Row - Active state change wrapper */}
              <div className="pt-4 border-t border-dashed border-slate-800/20 dark:border-slate-100/10">
                <LinearScaler
                  value={currentScore}
                  onChange={handleSelectScore}
                  scaleSteps="pec"
                  isDarkMode={isDarkMode}
                />
              </div>

            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom Nav Controls */}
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
            {totalAnswered === PEC_STATEMENTS.length ? (
              <button
                onClick={handleSubmit}
                className={`flex items-center space-x-2 px-5 py-2.5 rounded-xl text-xs font-mono font-bold cursor-pointer transition-all shadow-lg ${
                  isDarkMode 
                    ? "bg-slate-100 hover:bg-white text-slate-950 shadow-white/5" 
                    : "bg-slate-900 hover:bg-slate-800 text-white shadow-slate-900/15"
                }`}
              >
                <CheckCircle className="w-4 h-4" />
                <span>Submit Assessment</span>
              </button>
            ) : (
              <button
                onClick={handleNext}
                disabled={currentIndex === PEC_STATEMENTS.length - 1}
                className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-mono font-bold border transition-colors ${
                  currentIndex === PEC_STATEMENTS.length - 1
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
    </div>
  );
}
