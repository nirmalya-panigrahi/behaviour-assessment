import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ArrowLeft, 
  ArrowRight, 
  CheckCircle, 
  Clock, 
  RotateCcw, 
  Sliders, 
  Sun, 
  Moon, 
  Lightbulb, 
  Compass, 
  Shield, 
  Zap, 
  Award, 
  Heart, 
  Layers, 
  HelpCircle 
} from "lucide-react";
import { SVQ_DIMENSIONS, SVQ_STATEMENTS, SVQDimension, SVQStatement } from "../data/svqData";
import LinearScaler, { SVQ_SCALE_STEPS } from "./LinearScaler";
import { TestResult, SVQTestResult, SVQResponse } from "../types";

interface SVQAssessmentProps {
  onComplete: (result: TestResult) => void;
  onCancel: () => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
}

const DIMENSION_ICONS: Record<string, any> = {
  self_direction: Lightbulb,
  stimulation: Zap,
  hedonism: Heart,
  achievement: Award,
  power: Sliders,
  security: Shield,
  conformity: Layers,
  tradition: Compass,
  benevolence: Heart,
  universalism: Compass,
};

export default function SVQAssessment({
  onComplete,
  onCancel,
  isDarkMode,
  toggleTheme
}: SVQAssessmentProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  // Store responses: key is statementId, value is score (-1 to 7)
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [direction, setDirection] = useState<"next" | "prev">("next");

  const currentStatement = SVQ_STATEMENTS[currentIndex];
  const dimension = SVQ_DIMENSIONS.find(d => d.id === currentStatement.dimension);
  const DimensionIcon = dimension ? (DIMENSION_ICONS[dimension.id] || HelpCircle) : HelpCircle;

  const currentScore = answers[currentStatement.id] !== undefined ? answers[currentStatement.id] : null;

  const handleSelectScore = (score: number) => {
    // Save answer
    setAnswers(prev => ({
      ...prev,
      [currentStatement.id]: score
    }));

    // Auto-advance with slight delay for satisfying visual feedback
    if (currentIndex < SVQ_STATEMENTS.length - 1) {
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
    if (currentIndex < SVQ_STATEMENTS.length - 1) {
      setDirection("next");
      setCurrentIndex(prev => prev + 1);
    }
  };

  const totalAnswered = Object.keys(answers).length;
  const progressPercent = Math.round((totalAnswered / SVQ_STATEMENTS.length) * 100);

  const handleSubmit = () => {
    if (totalAnswered < SVQ_STATEMENTS.length) {
      // Find first unanswered index
      const unansweredIdx = SVQ_STATEMENTS.findIndex(s => answers[s.id] === undefined);
      if (unansweredIdx !== -1) {
        setCurrentIndex(unansweredIdx);
        return;
      }
    }

    // All answered! Compute results
    const dimensionTotals: Record<string, number> = {};
    const dimensionCounts: Record<string, number> = {};

    SVQ_DIMENSIONS.forEach(d => {
      dimensionTotals[d.id] = 0;
      dimensionCounts[d.id] = 0;
    });

    const detailedResponses: SVQResponse[] = [];

    SVQ_STATEMENTS.forEach(stmt => {
      const score = answers[stmt.id] ?? 0;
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
    SVQ_DIMENSIONS.forEach(d => {
      const count = dimensionCounts[d.id] || 1;
      // Normalizing score to range -1 to 7 (average of ratings)
      dimensionScores[d.id] = Number((dimensionTotals[d.id] / count).toFixed(2));
    });

    const svqResult: SVQTestResult = {
      testId: "svq-attitudes-behave",
      testTitle: "Schwartz Values (SVQ): Attitudes & Behaviors",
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
      testId: "svq-attitudes-behave",
      testTitle: "Schwartz Values (SVQ): Attitudes & Behaviors",
      totalScore: 0, // values profiles don't use absolute success scores
      maxScore: 100,
      responses: [], // standard SJT log matches
      completedAt: svqResult.completedAt,
      svqResult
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
    <div id="svq-assessment-container" className={`min-h-screen transition-colors duration-200 ${isDarkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"} flex flex-col font-sans`}>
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
            <h1 className="text-sm font-bold tracking-tight">Schwartz Values Survey (SVQ)</h1>
            <p className={`text-[10px] font-mono ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
              ATTITUDES & MOTIVATIONAL PREFERENCES // 57 STATEMENTS
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          {/* Progress Badge */}
          <div className={`px-2.5 py-1 rounded border text-[10px] font-mono font-bold ${
            isDarkMode ? "bg-slate-900 border-slate-800 text-slate-400" : "bg-slate-100 border-slate-200 text-slate-600"
          }`}>
            COMPLETED: {totalAnswered} / {SVQ_STATEMENTS.length}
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

      {/* Main Workspace Grid */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-4 md:p-8 flex flex-col justify-center space-y-6">
        
        {/* Progress Tracker Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className={isDarkMode ? "text-slate-400" : "text-slate-600"}>
              Progress Indicator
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
                isDarkMode ? "bg-slate-900/60 border-slate-850 shadow-2xl shadow-black/40" : "bg-white border-slate-200 shadow-xl shadow-slate-150/40"
              } flex flex-col justify-between space-y-8 flex-1`}
            >
              {/* Card Meta Row */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className={`w-2.5 h-2.5 rounded-full animate-pulse bg-indigo-500`} />
                  <span className={`text-[10px] font-mono uppercase tracking-wider ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
                    Statement {currentIndex + 1} of {SVQ_STATEMENTS.length}
                  </span>
                </div>

                {dimension && (
                  <div className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-full border text-[10px] font-mono ${
                    isDarkMode 
                      ? "bg-slate-950/60 border-slate-800 text-slate-300" 
                      : "bg-slate-50 border-slate-200 text-slate-700"
                  }`}>
                    <DimensionIcon className="w-3.5 h-3.5 text-indigo-500" />
                    <span>{dimension.name}</span>
                  </div>
                )}
              </div>

              {/* Main Statement Prompt */}
              <div className="space-y-4">
                <span className={`text-xs font-mono uppercase tracking-widest ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
                  Do you align with this value?
                </span>
                <blockquote className={`text-lg md:text-2xl font-bold tracking-tight leading-relaxed font-sans ${
                  isDarkMode ? "text-slate-100" : "text-slate-900"
                }`}>
                  "{currentStatement.text}"
                </blockquote>
              </div>

              {/* Slider Input Row */}
              <div className="pt-4 border-t border-dashed border-slate-800/20 dark:border-slate-100/10">
                <LinearScaler
                  value={currentScore}
                  onChange={handleSelectScore}
                  scaleSteps="9"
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
            <span>PREV STATEMENT</span>
          </button>

          {currentIndex === SVQ_STATEMENTS.length - 1 ? (
            <button
              onClick={handleSubmit}
              disabled={totalAnswered < SVQ_STATEMENTS.length}
              className={`flex items-center space-x-2 text-xs font-mono transition-colors px-5 py-2.5 rounded-lg border cursor-pointer font-bold ${
                totalAnswered < SVQ_STATEMENTS.length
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
              <span>NEXT STATEMENT</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Helpful context for the assessor */}
        <div className="text-center">
          <p className={`text-[10px] font-mono ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
            TIP: ALL RESPONSES ARE DETERMINISTIC AND DEPLOY AN ASYMMETRIC VALUE-SCALE PREFERENCE FRAMEWORK.
          </p>
        </div>

      </main>
    </div>
  );
}
