import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ArrowLeft, 
  ArrowRight, 
  CheckCircle, 
  Plus, 
  Minus, 
  HelpCircle,
  Sun,
  Moon,
  AlertCircle,
  Sparkles,
  Award,
  ShieldCheck,
  Check
} from "lucide-react";
import { PPA_DIMENSIONS, PPA_QUARTETS, PPAQuartet, PPAAdjective } from "../data/ppaData";
import { TestResult, PPATestResult, PPAQuartetResponse } from "../types";

interface PPAAssessmentProps {
  onComplete: (result: TestResult) => void;
  onCancel: () => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
}

export default function PPAAssessment({
  onComplete,
  onCancel,
  isDarkMode,
  toggleTheme
}: PPAAssessmentProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  
  // Store answers for each quartet: quartetId -> { mostWord: string, leastWord: string }
  const [answers, setAnswers] = useState<Record<number, { mostWord: string; leastWord: string }>>({});
  const [direction, setDirection] = useState<"next" | "prev">("next");
  const [validationError, setValidationError] = useState<string | null>(null);

  const currentQuartet = PPA_QUARTETS[currentIndex];
  const currentAnswer = answers[currentQuartet.id] || { mostWord: "", leastWord: "" };

  const handleSelectMost = (word: string) => {
    setValidationError(null);
    setAnswers(prev => {
      const existing = prev[currentQuartet.id] || { mostWord: "", leastWord: "" };
      
      // If the word was selected as least, clear least
      const newLeast = existing.leastWord === word ? "" : existing.leastWord;
      
      return {
        ...prev,
        [currentQuartet.id]: {
          mostWord: word,
          leastWord: newLeast
        }
      };
    });
  };

  const handleSelectLeast = (word: string) => {
    setValidationError(null);
    setAnswers(prev => {
      const existing = prev[currentQuartet.id] || { mostWord: "", leastWord: "" };
      
      // If the word was selected as most, clear most
      const newMost = existing.mostWord === word ? "" : existing.mostWord;
      
      return {
        ...prev,
        [currentQuartet.id]: {
          mostWord: newMost,
          leastWord: word
        }
      };
    });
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
    const ans = answers[currentQuartet.id];
    if (!ans || !ans.mostWord || !ans.leastWord) {
      setValidationError("Please select exactly one 'Most Like Me' and one 'Least Like Me' adjective before advancing.");
      return;
    }
    if (currentIndex < PPA_QUARTETS.length - 1) {
      setDirection("next");
      setCurrentIndex(prev => prev + 1);
    }
  };

  const totalAnswered = Object.values(answers).filter((a: { mostWord: string; leastWord: string }) => a.mostWord && a.leastWord).length;
  const progressPercent = Math.round((totalAnswered / PPA_QUARTETS.length) * 100);

  const handleSubmit = () => {
    // Validate that all 24 quartets are completed
    for (let i = 0; i < PPA_QUARTETS.length; i++) {
      const quartet = PPA_QUARTETS[i];
      const ans = answers[quartet.id];
      if (!ans || !ans.mostWord || !ans.leastWord) {
        setValidationError(`Please complete all 24 quartets. Missing response on Quartet ${i + 1}.`);
        setCurrentIndex(i);
        return;
      }
    }

    // Initialize counts
    const dCounts = { most: 0, least: 0 };
    const iCounts = { most: 0, least: 0 };
    const sCounts = { most: 0, least: 0 };
    const cCounts = { most: 0, least: 0 };

    const detailedResponses: PPAQuartetResponse[] = [];

    // Score calculations
    PPA_QUARTETS.forEach(quartet => {
      const ans = answers[quartet.id];
      detailedResponses.push({
        quartetId: quartet.id,
        mostWord: ans.mostWord,
        leastWord: ans.leastWord
      });

      const mostAdjective = quartet.adjectives.find(adj => adj.word === ans.mostWord);
      const leastAdjective = quartet.adjectives.find(adj => adj.word === ans.leastWord);

      if (mostAdjective) {
        if (mostAdjective.dimension === "D") dCounts.most += 1;
        if (mostAdjective.dimension === "I") iCounts.most += 1;
        if (mostAdjective.dimension === "S") sCounts.most += 1;
        if (mostAdjective.dimension === "C") cCounts.most += 1;
      }

      if (leastAdjective) {
        if (leastAdjective.dimension === "D") dCounts.least += 1;
        if (leastAdjective.dimension === "I") iCounts.least += 1;
        if (leastAdjective.dimension === "S") sCounts.least += 1;
        if (leastAdjective.dimension === "C") cCounts.least += 1;
      }
    });

    const dimensionScores = {
      D: { most: dCounts.most, least: dCounts.least, difference: dCounts.most - dCounts.least },
      I: { most: iCounts.most, least: iCounts.least, difference: iCounts.most - iCounts.least },
      S: { most: sCounts.most, least: sCounts.least, difference: sCounts.most - sCounts.least },
      C: { most: cCounts.most, least: cCounts.least, difference: cCounts.most - cCounts.least }
    };

    const completedAt = new Date().toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });

    const ppaResult: PPATestResult = {
      testId: "ppa-attitudes-behave",
      testTitle: "Thomas International PPA Attitudes / Behave",
      dimensionScores,
      responses: detailedResponses,
      completedAt
    };

    // Prepare standard SJT TestResult structure
    // Compute total D + I + S + C differences or a baseline index score for standard dashboard logs
    const totalScore = Math.max(0, 50 + (dimensionScores.D.difference + dimensionScores.I.difference)); // Safe representation index

    const finalResult: TestResult = {
      testId: "ppa-attitudes-behave",
      testTitle: "Thomas International PPA Attitudes / Behave",
      totalScore,
      maxScore: 100,
      responses: [], // Handled via detailed sub-profile
      completedAt,
      ppaResult
    };

    onComplete(finalResult);
  };

  // Animation variants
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
    <div id="ppa-assessment-root" className={`min-h-screen flex flex-col transition-colors duration-200 ${isDarkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"} font-sans overflow-hidden`}>
      
      {/* Header Panel */}
      <header className={`px-6 py-4 border-b flex items-center justify-between transition-colors shrink-0 ${isDarkMode ? "bg-slate-950 border-slate-850" : "bg-white border-slate-200 shadow-sm"}`}>
        <div className="flex items-center space-x-3">
          <button
            onClick={onCancel}
            className={`p-2 rounded-lg border text-xs font-mono font-bold cursor-pointer transition-colors ${
              isDarkMode 
                ? "bg-slate-900 border-slate-800 text-slate-400 hover:text-white hover:bg-slate-850" 
                : "bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-950 hover:bg-slate-100"
            }`}
          >
            <ArrowLeft className="w-3.5 h-3.5 inline mr-1" />
            <span>Cancel</span>
          </button>
          <div className={`h-4 w-px ${isDarkMode ? "bg-slate-850" : "bg-slate-200"}`}></div>
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-slate-500 animate-pulse" />
            <span className={`text-xs font-mono font-bold uppercase tracking-wider ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
              Thomas International PPA (DISC Profile)
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <button
            onClick={toggleTheme}
            className={`p-2 rounded-lg transition-colors ${isDarkMode ? "bg-slate-900 hover:bg-slate-800 text-yellow-400" : "bg-slate-100 hover:bg-slate-200 text-slate-600"}`}
          >
            {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <span className={`text-[10px] font-mono px-2 py-1 rounded border uppercase ${
            isDarkMode ? "bg-slate-900 border-slate-850 text-slate-400" : "bg-slate-100 border-slate-200 text-slate-600"
          }`}>
            ALLOCATION: <strong className="text-slate-900 dark:text-white">ipsative_most_least</strong>
          </span>
        </div>
      </header>

      {/* Main Content Arena */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8 flex flex-col items-center justify-center">
        <div className="w-full max-w-2xl space-y-6 text-center">
          
          {/* Progress Indicator */}
          <div className="space-y-2 max-w-md mx-auto">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className={isDarkMode ? "text-slate-500" : "text-slate-400"}>
                QUARTET MODULE PROGRESS
              </span>
              <span className={`font-bold ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
                {currentIndex + 1} of {PPA_QUARTETS.length} ({progressPercent}%)
              </span>
            </div>
            <div className={`h-2 rounded-full overflow-hidden ${isDarkMode ? "bg-slate-900" : "bg-slate-100"}`}>
              <div 
                className="h-full bg-slate-800 dark:bg-slate-200 rounded-full transition-all duration-300"
                style={{ width: `${((currentIndex + 1) / PPA_QUARTETS.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Validation Alert */}
          <AnimatePresence mode="wait">
            {validationError && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className={`p-3 rounded-xl border flex items-center space-x-2 text-left max-w-lg mx-auto ${
                  isDarkMode ? "bg-rose-950/40 border-rose-900/40 text-rose-300" : "bg-rose-50 border-rose-200 text-rose-700"
                }`}
              >
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                <span className="text-xs leading-relaxed font-sans font-medium">{validationError}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Active Quartet Cards */}
          <div className="relative h-[420px] md:h-[380px] flex items-center justify-center">
            <AnimatePresence custom={direction} mode="wait">
              <motion.div
                key={currentQuartet.id}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.25 }}
                className={`absolute w-full p-6 md:p-8 rounded-2xl border text-left flex flex-col justify-between ${
                  isDarkMode 
                    ? "bg-slate-900/40 border-slate-850 shadow-xl shadow-black/30" 
                    : "bg-white border-slate-200 shadow-lg shadow-slate-150/25"
                }`}
              >
                {/* Instruction / Meta details */}
                <div className="flex items-center justify-between border-b pb-4 mb-4 transition-colors duration-200 dark:border-slate-850 border-slate-100">
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 dark:text-slate-500">
                      QUARTET BLOCK {currentQuartet.id} OF {PPA_QUARTETS.length}
                    </span>
                    <h2 className="text-sm font-bold tracking-tight">
                      Compare Attributes
                    </h2>
                  </div>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                    isDarkMode ? "bg-slate-950 text-slate-500" : "bg-slate-100 text-slate-400"
                  }`}>
                    CHOOSE EXACTLY ONE MOST (+) & ONE LEAST (-)
                  </span>
                </div>

                {/* Vertical Quartet Stack */}
                <div className="space-y-3 flex-1 flex flex-col justify-center">
                  {currentQuartet.adjectives.map((adj) => {
                    const isMost = currentAnswer.mostWord === adj.word;
                    const isLeast = currentAnswer.leastWord === adj.word;

                    return (
                      <div 
                        key={adj.word}
                        className={`p-3 rounded-xl border flex items-center justify-between transition-all ${
                          isMost 
                            ? isDarkMode ? "bg-emerald-950/20 border-emerald-500/50" : "bg-emerald-50 border-emerald-300"
                            : isLeast 
                              ? isDarkMode ? "bg-rose-950/20 border-rose-500/50" : "bg-rose-50 border-rose-300"
                              : isDarkMode ? "bg-slate-950/40 border-slate-850 hover:border-slate-800" : "bg-slate-50/50 border-slate-150 hover:border-slate-200"
                        }`}
                      >
                        <div className="space-y-0.5 flex-1 pr-4">
                          <span className="text-sm font-bold tracking-tight block">
                            {adj.word}
                          </span>
                          <span className={`text-[10px] block leading-normal ${isDarkMode ? "text-slate-500" : "text-slate-500"}`}>
                            {adj.desc}
                          </span>
                        </div>

                        {/* Ipsative Selectors */}
                        <div className="flex items-center space-x-2 shrink-0">
                          {/* "Most Like Me" (+) */}
                          <button
                            onClick={() => handleSelectMost(adj.word)}
                            title="Most Like Me"
                            className={`p-2 rounded-lg border flex items-center justify-center cursor-pointer transition-all ${
                              isMost
                                ? isDarkMode
                                  ? "bg-emerald-600 border-emerald-500 text-white shadow-lg shadow-emerald-950/50"
                                  : "bg-emerald-600 border-emerald-600 text-white shadow"
                                : isDarkMode
                                  ? "bg-slate-900 border-slate-800 text-slate-400 hover:text-emerald-400 hover:border-emerald-500/30"
                                  : "bg-white border-slate-200 text-slate-500 hover:text-emerald-600 hover:border-emerald-300 shadow-sm"
                            }`}
                          >
                            <Plus className="w-4 h-4" />
                          </button>

                          {/* "Least Like Me" (-) */}
                          <button
                            onClick={() => handleSelectLeast(adj.word)}
                            title="Least Like Me"
                            className={`p-2 rounded-lg border flex items-center justify-center cursor-pointer transition-all ${
                              isLeast
                                ? isDarkMode
                                  ? "bg-rose-600 border-rose-500 text-white shadow-lg shadow-rose-950/50"
                                  : "bg-rose-600 border-rose-600 text-white shadow"
                                : isDarkMode
                                  ? "bg-slate-900 border-slate-800 text-slate-400 hover:text-rose-400 hover:border-rose-500/30"
                                  : "bg-white border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-300 shadow-sm"
                            }`}
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

              </motion.div>
            </AnimatePresence>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between max-w-lg mx-auto pt-4">
            <button
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className={`px-4 py-2 text-xs font-mono font-bold rounded-lg border cursor-pointer transition-all flex items-center space-x-1.5 ${
                currentIndex === 0
                  ? "opacity-40 cursor-not-allowed border-slate-200 text-slate-400 dark:border-slate-900 dark:text-slate-600"
                  : isDarkMode
                    ? "bg-slate-900 border-slate-800 text-slate-300 hover:text-white hover:bg-slate-850"
                    : "bg-white border-slate-200 text-slate-600 hover:text-slate-950 hover:bg-slate-50 shadow-sm"
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Previous</span>
            </button>

            {currentIndex < PPA_QUARTETS.length - 1 ? (
              <button
                onClick={handleNext}
                className={`px-5 py-2 text-xs font-mono font-bold rounded-lg border cursor-pointer transition-all flex items-center space-x-1.5 ${
                  isDarkMode
                    ? "bg-slate-900 border-slate-800 text-indigo-400 hover:text-indigo-300 hover:bg-slate-850"
                    : "bg-white border-slate-200 text-indigo-600 hover:text-indigo-700 hover:bg-slate-50 shadow-sm"
                }`}
              >
                <span>Next Block</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                className={`px-5 py-2 text-xs font-mono font-bold rounded-lg cursor-pointer transition-all flex items-center space-x-1.5 ${
                  isDarkMode
                    ? "bg-emerald-600 hover:bg-emerald-500 border border-emerald-500 text-white shadow-lg shadow-emerald-950/40"
                    : "bg-emerald-600 hover:bg-emerald-500 border border-emerald-600 text-white shadow-md"
                }`}
              >
                <span>Submit Profile</span>
                <CheckCircle className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Quartet Quick-Navigator Grid */}
          <div className={`p-4 rounded-xl border text-left max-w-lg mx-auto ${
            isDarkMode ? "bg-slate-900/10 border-slate-850/60" : "bg-slate-50 border-slate-200"
          }`}>
            <span className="text-[9px] font-mono tracking-wider font-bold block uppercase text-slate-500 mb-2.5">
              QUARTET BLOCK SELECTOR
            </span>
            <div className="grid grid-cols-6 gap-1.5">
              {PPA_QUARTETS.map((q, idx) => {
                const ans = answers[q.id];
                const isAnswered = ans && ans.mostWord && ans.leastWord;
                const isCurrent = idx === currentIndex;

                return (
                  <button
                    key={q.id}
                    onClick={() => {
                      setValidationError(null);
                      setDirection(idx > currentIndex ? "next" : "prev");
                      setCurrentIndex(idx);
                    }}
                    className={`h-7 rounded text-[11px] font-mono font-bold transition-all border cursor-pointer flex items-center justify-center ${
                      isCurrent
                        ? isDarkMode
                          ? "bg-indigo-950 border-indigo-500 text-indigo-300 ring-1 ring-indigo-500"
                          : "bg-indigo-50 border-indigo-500 text-indigo-700 ring-1 ring-indigo-500 font-extrabold"
                        : isAnswered
                          ? isDarkMode
                            ? "bg-emerald-950/40 border-emerald-900/60 text-emerald-400 hover:bg-emerald-900/20"
                            : "bg-emerald-50/55 border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                          : isDarkMode
                            ? "bg-slate-950 border-slate-850 text-slate-500 hover:border-slate-700 hover:text-slate-300"
                            : "bg-white border-slate-200 text-slate-400 hover:border-slate-300 hover:text-slate-700"
                    }`}
                  >
                    {q.id}
                  </button>
                );
              })}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
