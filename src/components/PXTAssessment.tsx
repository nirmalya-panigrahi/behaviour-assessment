import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ArrowLeft, 
  ArrowRight, 
  CheckCircle, 
  XCircle, 
  Activity, 
  Heart, 
  HelpCircle,
  Sun,
  Moon,
  AlertCircle,
  Clock,
  Brain,
  Sliders,
  Compass,
  Zap
} from "lucide-react";
import { PXT_DIMENSIONS, PXT_ITEMS, PXTItem, PXTDimension } from "../data/pxtData";
import LinearScaler from "./LinearScaler";
import { TestResult, PXTTestResult, PXTResponse } from "../types";

interface PXTAssessmentProps {
  onComplete: (result: TestResult) => void;
  onCancel: () => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
}

export default function PXTAssessment({
  onComplete,
  onCancel,
  isDarkMode,
  toggleTheme
}: PXTAssessmentProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  
  // State Preservation System: Store answers and remaining times
  // key is itemId, value is: number (for behavioral) or optionId string (for aptitude)
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [timeSpentRecord, setTimeSpentRecord] = useState<Record<string, number>>({});
  const [timeLeft, setTimeLeft] = useState<number>(30);
  const [direction, setDirection] = useState<"next" | "prev">("next");
  const [validationError, setValidationError] = useState<string | null>(null);

  const currentItem = PXT_ITEMS[currentIndex];
  
  // Time tracking for each individual statement
  const itemStartTimeRef = useRef<number>(Date.now());
  const timerRef = useRef<any>(null);

  // Restart timer when moving to a new item
  useEffect(() => {
    itemStartTimeRef.current = Date.now();
    setValidationError(null);

    // If it's an aptitude (cognitive) item, initialize and start the countdown timer
    if (currentItem.type === "aptitude") {
      const limit = currentItem.timeLimit || 30;
      setTimeLeft(limit);

      if (timerRef.current) {
        clearInterval(timerRef.current);
      }

      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            handleTimeout();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      // Clear timer for behavioral questions
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [currentIndex]);

  const handleTimeout = () => {
    // Record empty/timeout response
    const elapsed = Date.now() - itemStartTimeRef.current;
    
    setTimeSpentRecord(prev => ({
      ...prev,
      [currentItem.id]: elapsed
    }));

    setAnswers(prev => ({
      ...prev,
      [currentItem.id]: "timeout"
    }));

    setValidationError("Time expired! Moving to the next item.");

    setTimeout(() => {
      setValidationError(null);
      if (currentIndex < PXT_ITEMS.length - 1) {
        setDirection("next");
        setCurrentIndex(prev => prev + 1);
      } else {
        // Automatically trigger submit if it was the last item
        handleSubmitAnswers();
      }
    }, 1500);
  };

  const handleSelectScore = (score: number) => {
    setValidationError(null);
    const elapsed = Date.now() - itemStartTimeRef.current;

    setTimeSpentRecord(prev => ({
      ...prev,
      [currentItem.id]: elapsed
    }));

    setAnswers(prev => ({
      ...prev,
      [currentItem.id]: score
    }));

    // Auto-advance with slight delay for visual feedback
    if (currentIndex < PXT_ITEMS.length - 1) {
      setTimeout(() => {
        setDirection("next");
        setCurrentIndex(prev => prev + 1);
      }, 350);
    }
  };

  const handleSelectAptitudeOption = (optionId: string) => {
    if (answers[currentItem.id] !== undefined) return; // Answer already logged (locked)

    // Clear countdown timer immediately
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    const elapsed = Date.now() - itemStartTimeRef.current;

    setTimeSpentRecord(prev => ({
      ...prev,
      [currentItem.id]: elapsed
    }));

    setAnswers(prev => ({
      ...prev,
      [currentItem.id]: optionId
    }));

    // Auto-advance with slight delay for satisfying visual feedback
    if (currentIndex < PXT_ITEMS.length - 1) {
      setTimeout(() => {
        setDirection("next");
        setCurrentIndex(prev => prev + 1);
      }, 400);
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
    
    // Validate that current item is answered
    if (answers[currentItem.id] === undefined) {
      setValidationError("Please complete the current item before continuing.");
      return;
    }

    if (currentIndex < PXT_ITEMS.length - 1) {
      setDirection("next");
      setCurrentIndex(prev => prev + 1);
    }
  };

  const totalAnswered = Object.keys(answers).length;
  const progressPercent = Math.round((totalAnswered / PXT_ITEMS.length) * 100);

  const handleSubmitAnswers = () => {
    // Runtime Schema Transformation Layer: Converts hybrid raw logs to PXT test result schema
    const rawResponses = { ...answers };
    const rawTimeSpents = { ...timeSpentRecord };

    // Validate completeness
    const unansweredIdx = PXT_ITEMS.findIndex(item => rawResponses[item.id] === undefined);
    if (unansweredIdx !== -1) {
      setValidationError(`Please complete all items before submitting. Missing response on Item ${unansweredIdx + 1}.`);
      setCurrentIndex(unansweredIdx);
      return;
    }

    // Initialize dimensions scoring containers
    const dimensionTotals: Record<string, number> = {
      assertiveness: 0,
      sociability: 0,
      pace: 0,
      conformity: 0
    };
    const dimensionCounts: Record<string, number> = {
      assertiveness: 0,
      sociability: 0,
      pace: 0,
      conformity: 0
    };

    let aptitudeScore = 0;
    const aptitudeMaxScore = PXT_ITEMS.filter(item => item.type === "aptitude").length;

    const detailedResponses: PXTResponse[] = [];

    PXT_ITEMS.forEach(item => {
      const responseVal = rawResponses[item.id];
      const timeSpent = rawTimeSpents[item.id] || 0;

      if (item.type === "behavioral") {
        const score = typeof responseVal === "number" ? responseVal : 3; // default to neutral
        
        let processedScore = score;
        // Handle reversed scores if any:
        // pxt-11 is sociability reversed: defects independently in isolation
        if (item.id === "pxt-11") {
          processedScore = 6 - score;
        }

        if (item.dimension) {
          dimensionTotals[item.dimension] += processedScore;
          dimensionCounts[item.dimension] += 1;
        }

        detailedResponses.push({
          itemId: item.id,
          type: "behavioral",
          text: item.text,
          score: score, // original selected score
          timeSpent
        });
      } else {
        // Aptitude
        const isTimeout = responseVal === "timeout" || !responseVal;
        const selectedOpt = item.options?.find(opt => opt.id === responseVal);
        const isCorrect = selectedOpt ? selectedOpt.isCorrect : false;
        
        if (isCorrect) {
          aptitudeScore += 1;
        }

        detailedResponses.push({
          itemId: item.id,
          type: "aptitude",
          text: item.text,
          score: isCorrect ? 1 : 0,
          selectedOptionId: isTimeout ? "timeout" : responseVal,
          isCorrect: isCorrect,
          timeSpent
        });
      }
    });

    // Compute average behavioral scores
    const behavioralScores: Record<string, number> = {};
    Object.keys(dimensionTotals).forEach(dimId => {
      const count = dimensionCounts[dimId] || 1;
      behavioralScores[dimId] = Number((dimensionTotals[dimId] / count).toFixed(1));
    });

    const completedAt = new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });

    const pxtResult: PXTTestResult = {
      testId: "pxt-attitudes-behave",
      testTitle: "Profiles International PXT Attitudes / Behave",
      behavioralScores,
      aptitudeScore,
      aptitudeMaxScore,
      responses: detailedResponses,
      completedAt
    };

    const finalResult: TestResult = {
      testId: "pxt-attitudes-behave",
      testTitle: "Profiles International PXT Attitudes / Behave",
      totalScore: aptitudeScore,
      maxScore: aptitudeMaxScore,
      responses: [], // Not used for this custom profile type
      completedAt,
      pxtResult
    };

    onComplete(finalResult);
  };

  const progressTicks = Array.from({ length: PXT_ITEMS.length }).map((_, i) => i);

  return (
    <div 
      id="pxt-assessment-root" 
      className={`min-h-screen flex flex-col transition-colors duration-200 ${
        isDarkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"
      } font-sans overflow-y-auto p-4 md:p-8`}
    >
      <div className="max-w-3xl mx-auto w-full flex-1 flex flex-col justify-between py-4 space-y-6">
        
        {/* Core Header Navigation */}
        <header className="flex items-center justify-between">
          <button
            onClick={onCancel}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border text-xs font-mono font-bold transition-colors ${
              isDarkMode 
                ? "bg-slate-900 border-slate-800 text-slate-400 hover:text-white" 
                : "bg-white border-slate-200 text-slate-600 hover:text-slate-900 shadow-sm"
            }`}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Cancel Assessment</span>
          </button>

          <div className="flex items-center space-x-3">
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-lg border transition-colors ${
                isDarkMode 
                  ? "bg-slate-900 border-slate-800 text-yellow-400" 
                  : "bg-white border-slate-200 text-slate-600 shadow-sm"
              }`}
            >
              {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <div className={`h-4 w-px ${isDarkMode ? "bg-slate-800" : "bg-slate-200"}`}></div>
            <span className={`text-[10px] font-mono uppercase font-bold tracking-widest ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
              Profiles PXT
            </span>
          </div>
        </header>

        {/* Dynamic Layout Zone (Switches style depending on question type) */}
        <main className="flex-1 flex flex-col justify-center my-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, x: direction === "next" ? 25 : -25 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction === "next" ? -25 : 25 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="w-full"
            >
              {/* Main Prompt Card */}
              <div className={`p-6 md:p-8 rounded-2xl border transition-all duration-300 relative overflow-hidden ${
                isDarkMode 
                  ? "bg-slate-900/60 border-slate-800/80 shadow-2xl shadow-indigo-950/10" 
                  : "bg-white border-slate-200/80 shadow-xl shadow-slate-100/50"
              }`}>
                {/* Visual Accent Corner for Question Types */}
                <div className={`absolute top-0 right-0 w-24 h-24 -mr-12 -mt-12 rounded-full blur-2xl opacity-20 ${
                  currentItem.type === "aptitude" ? "bg-amber-500" : "bg-indigo-500"
                }`} />

                {/* Subheading Badge & Timer */}
                <div className="flex items-center justify-between border-b pb-4 mb-6 border-slate-100 dark:border-slate-850">
                  <div className="flex items-center space-x-2">
                    {currentItem.type === "behavioral" ? (
                      <>
                        <Sliders className="w-4 h-4 text-indigo-400" />
                        <span className={`text-xs font-mono font-bold uppercase tracking-wider ${isDarkMode ? "text-indigo-400" : "text-indigo-600"}`}>
                          Behavioral Metric: {PXT_DIMENSIONS.find(d => d.id === currentItem.dimension)?.name}
                        </span>
                      </>
                    ) : (
                      <>
                        <Brain className="w-4 h-4 text-amber-500 animate-pulse" />
                        <span className={`text-xs font-mono font-bold uppercase tracking-wider ${isDarkMode ? "text-amber-400" : "text-amber-600"}`}>
                          Cognitive Aptitude
                        </span>
                      </>
                    )}
                  </div>

                  {currentItem.type === "aptitude" && (
                    <div className="flex items-center space-x-2">
                      <Clock className={`w-3.5 h-3.5 ${timeLeft <= 10 ? "text-rose-500 animate-bounce" : "text-slate-400"}`} />
                      <span className={`text-xs font-mono font-bold ${
                        timeLeft <= 10 ? "text-rose-500 font-extrabold" : isDarkMode ? "text-slate-300" : "text-slate-700"
                      }`}>
                        {timeLeft}s remaining
                      </span>
                    </div>
                  )}
                </div>

                {/* Cognitive/Aptitude Progress Ticker */}
                {currentItem.type === "aptitude" && (
                  <div className="w-full bg-slate-100 dark:bg-slate-900 h-1.5 rounded-full mb-6 overflow-hidden">
                    <motion.div 
                      className={`h-full ${timeLeft <= 10 ? "bg-rose-500" : "bg-amber-500"}`}
                      initial={{ width: "100%" }}
                      animate={{ width: `${(timeLeft / (currentItem.timeLimit || 30)) * 100}%` }}
                      transition={{ duration: 1, ease: "linear" }}
                    />
                  </div>
                )}

                {/* The Question/Prompt text */}
                <div className="space-y-4 mb-8">
                  <p className={`text-lg md:text-xl font-sans leading-relaxed tracking-tight ${
                    isDarkMode ? "text-slate-150" : "text-slate-800"
                  }`}>
                    {currentItem.text}
                  </p>
                  
                  {currentItem.type === "behavioral" && (
                    <p className={`text-xs italic ${isDarkMode ? "text-slate-555" : "text-slate-400"}`}>
                      Respond to what extent you agree or disagree with the statement as it describes your natural work style.
                    </p>
                  )}
                </div>

                {/* Hybrid Input Zones */}
                <div className="mt-6">
                  {currentItem.type === "behavioral" ? (
                    /* Behavioral: Linear Scaler Instance */
                    <div className="space-y-4">
                      <LinearScaler
                        value={answers[currentItem.id] !== undefined ? answers[currentItem.id] : null}
                        onChange={handleSelectScore}
                        scaleSteps="pec"
                        isDarkMode={isDarkMode}
                      />
                    </div>
                  ) : (
                    /* Aptitude: Timed Paced Matrix Input Card Options Grid */
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3" id="paced-reply-blocks">
                      {currentItem.options?.map((opt, oIdx) => {
                        const isSelected = answers[currentItem.id] === opt.id;
                        const isAnswered = answers[currentItem.id] !== undefined;

                        return (
                          <button
                            key={opt.id}
                            id={`option-btn-${opt.id}`}
                            onClick={() => handleSelectAptitudeOption(opt.id)}
                            disabled={isAnswered}
                            className={`p-4 rounded-xl border text-left transition-all duration-200 cursor-pointer flex items-center space-x-3 group relative overflow-hidden ${
                              isSelected
                                ? isDarkMode
                                  ? "bg-amber-950/30 border-amber-500 text-amber-200 ring-1 ring-amber-500"
                                  : "bg-amber-50 border-amber-500 text-amber-950 ring-1 ring-amber-500 shadow-md"
                                : isAnswered
                                  ? "opacity-40 border-slate-100 dark:border-slate-850 cursor-default"
                                  : isDarkMode
                                    ? "bg-slate-900/50 border-slate-800 text-slate-300 hover:bg-slate-850 hover:border-slate-700 active:scale-[0.99]"
                                    : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-white hover:border-slate-300 active:scale-[0.99] shadow-sm"
                            }`}
                          >
                            <span className={`w-6 h-6 rounded-full border flex items-center justify-center font-mono text-xs font-bold transition-all ${
                              isSelected
                                ? "bg-amber-500 border-amber-400 text-slate-950 scale-105 font-extrabold"
                                : isDarkMode
                                  ? "border-slate-700 text-slate-500 group-hover:border-slate-500"
                                  : "border-slate-350 text-slate-400 group-hover:border-slate-400 shadow-inner"
                            }`}>
                              {String.fromCharCode(65 + oIdx)}
                            </span>
                            <span className="text-sm font-sans font-medium">{opt.text}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Validation/Feedback Banner inside Card */}
                {validationError && (
                  <motion.div 
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`mt-6 p-3.5 rounded-xl flex items-center space-x-2 text-xs border font-mono ${
                      answers[currentItem.id] === "timeout"
                        ? "bg-rose-950/20 border-rose-900/30 text-rose-400"
                        : "bg-amber-950/20 border-amber-900/30 text-amber-400"
                    }`}
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{validationError}</span>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Bottom Progress Tracker & Custom Navigation Controls */}
        <footer className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-center justify-between gap-4 transition-colors ${
          isDarkMode ? "bg-slate-900/40 border-slate-850" : "bg-white border-slate-250 shadow-sm"
        }`}>
          {/* Detailed Progress Bars */}
          <div className="flex flex-col space-y-2 w-full sm:w-auto">
            <div className="flex items-center justify-between sm:justify-start sm:space-x-3">
              <span className={`text-xs font-mono font-bold ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
                Item {currentIndex + 1} of {PXT_ITEMS.length}
              </span>
              <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border uppercase font-bold ${
                currentItem.type === "aptitude" 
                  ? "bg-amber-950/20 border-amber-900/30 text-amber-400" 
                  : "bg-indigo-950/20 border-indigo-900/30 text-indigo-400"
              }`}>
                {currentItem.type}
              </span>
            </div>

            {/* Segmented Grid Indicator */}
            <div className="flex items-center space-x-1 w-full max-w-xs select-none">
              {progressTicks.map((tick) => {
                const isCurrent = tick === currentIndex;
                const isAnswered = answers[PXT_ITEMS[tick].id] !== undefined;
                return (
                  <div 
                    key={tick}
                    className={`h-1.5 rounded-full flex-1 transition-all duration-300 ${
                      isCurrent 
                        ? currentItem.type === "aptitude" ? "bg-amber-500 scale-y-125" : "bg-indigo-500 scale-y-125"
                        : isAnswered 
                          ? isDarkMode ? "bg-indigo-600/50" : "bg-indigo-400" 
                          : isDarkMode ? "bg-slate-800" : "bg-slate-200"
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Action Navigation Controls */}
          <div className="flex items-center space-x-3 w-full sm:w-auto justify-end">
            <button
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className={`px-4 py-2 rounded-xl text-xs font-mono font-bold border transition-all flex items-center space-x-1.5 ${
                currentIndex === 0
                  ? "opacity-30 cursor-not-allowed border-transparent text-slate-500"
                  : isDarkMode
                    ? "bg-slate-900 border-slate-800 hover:bg-slate-850 text-slate-300 cursor-pointer"
                    : "bg-white border-slate-200 hover:bg-slate-50 text-slate-700 shadow-sm cursor-pointer"
              }`}
            >
              <span>Previous</span>
            </button>

            {currentIndex + 1 < PXT_ITEMS.length ? (
              <button
                onClick={handleNext}
                disabled={answers[currentItem.id] === undefined}
                className={`px-5 py-2.5 rounded-xl text-xs font-mono font-bold transition-all flex items-center space-x-1.5 ${
                  answers[currentItem.id] === undefined
                    ? isDarkMode
                      ? "bg-slate-900 border border-slate-850 text-slate-650 cursor-not-allowed"
                      : "bg-slate-200 text-slate-400 cursor-not-allowed border border-transparent"
                    : isDarkMode
                      ? "bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-950/30 cursor-pointer"
                      : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-950/10 cursor-pointer"
                }`}
              >
                <span>Next Item</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                onClick={handleSubmitAnswers}
                disabled={answers[currentItem.id] === undefined}
                className={`px-6 py-2.5 rounded-xl text-xs font-mono font-bold transition-all flex items-center space-x-1.5 ${
                  answers[currentItem.id] === undefined
                    ? isDarkMode
                      ? "bg-slate-900 border border-slate-850 text-slate-650 cursor-not-allowed"
                      : "bg-slate-200 text-slate-400 cursor-not-allowed"
                    : "bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-950/30 cursor-pointer"
                }`}
              >
                <span>Finalize & Submit</span>
                <CheckCircle className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </footer>

      </div>
    </div>
  );
}
