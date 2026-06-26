import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ArrowLeft, 
  ArrowRight, 
  CheckCircle, 
  Clock, 
  RotateCcw, 
  Sun, 
  Moon, 
  ShieldAlert,
  Sliders,
  Sparkles
} from "lucide-react";
import { MSCEIT_SCENARIOS } from "../data/msceitData";
import LinearScaler from "./LinearScaler";
import { TestResult, MSCEITTestResult, MSCEITScenarioResponse, MSCEITOptionResponse } from "../types";

interface MSCEITAssessmentProps {
  onComplete: (result: TestResult) => void;
  onCancel: () => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
}

export default function MSCEITAssessment({
  onComplete,
  onCancel,
  isDarkMode,
  toggleTheme
}: MSCEITAssessmentProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  // Store responses: key is "scenarioId_optionId", value is rating (1 to 5)
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [direction, setDirection] = useState<"next" | "prev">("next");

  const currentScenario = MSCEIT_SCENARIOS[currentIndex];

  const handleRatingChange = (optionId: string, value: number) => {
    setRatings(prev => ({
      ...prev,
      [`${currentScenario.id}_${optionId}`]: value
    }));
  };

  // Check if all 4 options for the current scenario are rated
  const currentScenarioRatings = currentScenario.options.map(
    opt => ratings[`${currentScenario.id}_${opt.id}`]
  );
  const isCurrentScenarioComplete = currentScenarioRatings.every(r => r !== undefined);

  const handlePrev = () => {
    if (currentIndex > 0) {
      setDirection("prev");
      setCurrentIndex(prev => prev - 1);
    }
  };

  const handleNext = () => {
    if (isCurrentScenarioComplete && currentIndex < MSCEIT_SCENARIOS.length - 1) {
      setDirection("next");
      setCurrentIndex(prev => prev + 1);
    }
  };

  const totalOptionsCount = MSCEIT_SCENARIOS.length * 4;
  const answeredCount = Object.keys(ratings).length;
  const progressPercent = Math.round((answeredCount / totalOptionsCount) * 100);

  const handleSubmit = () => {
    // Check if any scenario is incomplete
    for (let i = 0; i < MSCEIT_SCENARIOS.length; i++) {
      const scenario = MSCEIT_SCENARIOS[i];
      const allRated = scenario.options.every(opt => ratings[`${scenario.id}_${opt.id}`] !== undefined);
      if (!allRated) {
        setDirection("next");
        setCurrentIndex(i);
        return;
      }
    }

    // Calculate MSCEIT compound scores
    const scenarioResponses: MSCEITScenarioResponse[] = MSCEIT_SCENARIOS.map(sc => {
      const optionResponses: MSCEITOptionResponse[] = sc.options.map(opt => {
        const userRating = ratings[`${sc.id}_${opt.id}`] ?? 3; // Default to 3 if somehow missed
        const expertRating = opt.expertScore;
        const deviation = Math.abs(userRating - expertRating);
        const similarity = Math.round((1 - deviation / 4) * 100);

        return {
          optionId: opt.id,
          optionText: opt.text,
          userRating,
          expertRating,
          deviation,
          similarity
        };
      });

      return {
        scenarioId: sc.id,
        vignetteText: sc.vignette,
        optionResponses
      };
    });

    // Overall similarity score is the average of all individual option similarities
    let totalSimilaritySum = 0;
    let totalOptions = 0;

    scenarioResponses.forEach(sr => {
      sr.optionResponses.forEach(optRes => {
        totalSimilaritySum += optRes.similarity;
        totalOptions++;
      });
    });

    const overallSimilarity = Math.round(totalSimilaritySum / (totalOptions || 1));

    const msceitResult: MSCEITTestResult = {
      testId: "msceit-attitudes-behave",
      testTitle: "MSCEIT (EQ Ability)",
      overallSimilarity,
      scenarioResponses,
      completedAt: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      })
    };

    const finalResult: TestResult = {
      testId: "msceit-attitudes-behave",
      testTitle: "MSCEIT (EQ Ability)",
      totalScore: overallSimilarity, // Overall similarity consensus percentage
      maxScore: 100,
      responses: [], // Not using standard flat SJT responses
      completedAt: msceitResult.completedAt,
      msceitResult
    };

    onComplete(finalResult);
  };

  // Motion animation parameters
  const slideVariants = {
    enter: (dir: "next" | "prev") => ({
      x: dir === "next" ? 150 : -150,
      opacity: 0
    }),
    center: {
      x: 0,
      opacity: 1,
      transition: {
        x: { type: "spring", stiffness: 300, damping: 30 },
        opacity: { duration: 0.2 }
      }
    },
    exit: (dir: "next" | "prev") => ({
      x: dir === "next" ? -150 : 150,
      opacity: 0,
      transition: {
        x: { type: "spring", stiffness: 300, damping: 30 },
        opacity: { duration: 0.2 }
      }
    })
  };

  return (
    <div className={`min-h-screen ${isDarkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"} font-sans flex flex-col`}>
      {/* Top Header Navigation bar */}
      <header className={`px-4 py-4 border-b flex items-center justify-between sticky top-0 z-40 backdrop-blur-md ${
        isDarkMode ? "bg-slate-950/80 border-slate-900" : "bg-white/80 border-slate-200"
      }`}>
        <div className="flex items-center space-x-3">
          <button 
            onClick={onCancel}
            className={`p-2 rounded-lg transition-colors cursor-pointer ${
              isDarkMode ? "hover:bg-slate-900 text-slate-400 hover:text-slate-200" : "hover:bg-slate-100 text-slate-600 hover:text-slate-900"
            }`}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <span className={`text-[10px] font-mono uppercase tracking-wider block ${isDarkMode ? "text-indigo-400" : "text-indigo-600"}`}>
              Assessment Simulation
            </span>
            <h1 className="text-sm font-bold leading-none tracking-tight">MSCEIT (EQ Ability)</h1>
          </div>
        </div>

        {/* Global actions */}
        <div className="flex items-center space-x-2">
          <div className={`flex items-center space-x-1 px-2.5 py-1 rounded-full border text-[10px] font-mono uppercase tracking-wider ${
            isDarkMode ? "bg-slate-900 border-slate-800 text-slate-400" : "bg-slate-100 border-slate-200 text-slate-600"
          }`}>
            <Clock className="w-3 h-3" />
            <span>Consensus Core</span>
          </div>

          <button 
            onClick={toggleTheme}
            className={`p-2 rounded-lg transition-colors cursor-pointer ${
              isDarkMode ? "hover:bg-slate-900 text-slate-400" : "hover:bg-slate-100 text-slate-600"
            }`}
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Progress Track */}
      <div className={`h-1.5 w-full ${isDarkMode ? "bg-slate-900" : "bg-slate-200"}`}>
        <div 
          className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-500 transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Main Body Layout */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8 md:py-12 flex flex-col justify-center">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={currentIndex}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            className="space-y-6 md:space-y-8"
          >
            {/* Case Info and Vignette Card */}
            <div className={`p-6 rounded-2xl border ${
              isDarkMode ? "bg-slate-900/40 border-slate-850" : "bg-white border-slate-200 shadow-sm"
            }`}>
              <div className="flex items-center space-x-2 mb-3">
                <span className={`px-2 py-0.5 rounded text-[9px] font-mono uppercase tracking-wider font-bold ${
                  isDarkMode ? "bg-indigo-950/40 text-indigo-400 border border-indigo-900/30" : "bg-indigo-50 text-indigo-700 border border-indigo-200"
                }`}>
                  Scenario {currentIndex + 1} of {MSCEIT_SCENARIOS.length}
                </span>
                <span className={`text-[11px] font-mono ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
                  Workplace Tension Case
                </span>
              </div>

              <h2 className={`text-xl font-bold tracking-tight mb-4 ${isDarkMode ? "text-slate-100" : "text-slate-900"}`}>
                {currentScenario.title}
              </h2>

              {/* Vignette Text Block */}
              <div className={`p-4 rounded-xl border-l-4 font-serif leading-relaxed text-sm md:text-base ${
                isDarkMode 
                  ? "bg-slate-950/60 border-indigo-500 text-slate-300" 
                  : "bg-indigo-50/30 border-indigo-600 text-slate-800"
              }`}>
                "{currentScenario.vignette}"
              </div>
            </div>

            {/* Instruction Banner */}
            <div className="flex items-center space-x-2.5 px-1">
              <Sliders className="w-4 h-4 text-indigo-500 shrink-0" />
              <p className={`text-xs ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
                Rate each response option below independently from <strong className={isDarkMode ? "text-slate-200" : "text-slate-800"}>1 (Highly Ineffective)</strong> to <strong className={isDarkMode ? "text-slate-200" : "text-slate-800"}>5 (Highly Effective)</strong> based on how effectively it resolves this specific team tension.
              </p>
            </div>

            {/* Multi-Row Stacked Slider Matrix */}
            <div className="space-y-6">
              {currentScenario.options.map((opt, oIdx) => {
                const optValue = ratings[`${currentScenario.id}_${opt.id}`] ?? null;
                const alphabet = ["A", "B", "C", "D"];

                return (
                  <div 
                    key={opt.id}
                    className={`p-5 rounded-2xl border transition-all duration-300 ${
                      optValue !== null
                        ? isDarkMode 
                          ? "bg-slate-900/20 border-indigo-900/40" 
                          : "bg-indigo-50/10 border-indigo-200/50 shadow-sm"
                        : isDarkMode
                          ? "bg-slate-950 border-slate-900 hover:border-slate-800"
                          : "bg-white border-slate-200 hover:border-slate-300 shadow-sm"
                    }`}
                  >
                    {/* Option Text Column */}
                    <div className="flex items-start space-x-3 mb-4">
                      <span className={`w-6 h-6 rounded-lg font-mono text-xs font-bold flex items-center justify-center border shrink-0 mt-0.5 transition-colors ${
                        optValue !== null
                          ? "bg-indigo-600 border-indigo-500 text-white"
                          : isDarkMode 
                            ? "bg-slate-900 border-slate-800 text-slate-400" 
                            : "bg-slate-100 border-slate-250 text-slate-600"
                      }`}>
                        {alphabet[oIdx]}
                      </span>
                      <p className={`text-sm leading-relaxed ${
                        isDarkMode ? "text-slate-300" : "text-slate-700"
                      }`}>
                        {opt.text}
                      </p>
                    </div>

                    {/* Linear Scaler Deploy */}
                    <div className="pl-0 sm:pl-9">
                      <LinearScaler 
                        value={optValue}
                        onChange={(val) => handleRatingChange(opt.id, val)}
                        scaleSteps="msceit"
                        isDarkMode={isDarkMode}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Assessment Stepper Controls */}
            <div className="flex items-center justify-between pt-4 border-t border-dashed border-slate-200 dark:border-slate-900">
              <button
                type="button"
                onClick={handlePrev}
                disabled={currentIndex === 0}
                className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl border text-xs font-mono font-bold tracking-wider uppercase transition-all select-none ${
                  currentIndex === 0
                    ? "opacity-40 cursor-not-allowed text-slate-500 border-transparent"
                    : isDarkMode
                      ? "bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-850 cursor-pointer"
                      : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm cursor-pointer"
                }`}
              >
                <ArrowLeft className="w-4 h-4" />
                <span>PREVIOUS</span>
              </button>

              {currentIndex < MSCEIT_SCENARIOS.length - 1 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={!isCurrentScenarioComplete}
                  className={`flex items-center space-x-2 px-5 py-2.5 rounded-xl text-xs font-mono font-bold tracking-wider uppercase transition-all select-none border ${
                    isCurrentScenarioComplete
                      ? isDarkMode
                        ? "bg-indigo-600 border-indigo-500 text-white hover:bg-indigo-500 shadow-md shadow-indigo-950/40 cursor-pointer"
                        : "bg-indigo-600 border-indigo-600 text-white hover:bg-indigo-700 shadow-md shadow-indigo-100 cursor-pointer"
                      : isDarkMode
                        ? "bg-slate-950 border-slate-900 text-slate-600 cursor-not-allowed"
                        : "bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed"
                  }`}
                >
                  <span>NEXT CASE</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={!isCurrentScenarioComplete}
                  className={`flex items-center space-x-2 px-6 py-3 rounded-xl text-xs font-mono font-bold tracking-wider uppercase transition-all select-none border ${
                    isCurrentScenarioComplete
                      ? "bg-emerald-600 border-emerald-500 text-white hover:bg-emerald-500 shadow-lg shadow-emerald-950/20 cursor-pointer active:scale-[0.98]"
                      : isDarkMode
                        ? "bg-slate-950 border-slate-900 text-slate-600 cursor-not-allowed"
                        : "bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed"
                  }`}
                >
                  <span>SUBMIT RATING PROTOCOL</span>
                  <CheckCircle className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Incompletion prompt indicator */}
            {!isCurrentScenarioComplete && (
              <div className="flex items-center justify-center space-x-2 text-[10px] font-mono uppercase tracking-wider text-amber-500 py-1">
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>ALL 4 ACTION OPTIONS MUST BE RATED TO PROCEED</span>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
