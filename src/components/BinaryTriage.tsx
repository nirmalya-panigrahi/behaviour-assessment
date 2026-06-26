import React, { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";
import { Clock, Check, X, AlertCircle } from "lucide-react";

interface BinaryTriageProps {
  statement: {
    id: string;
    text: string;
    dimension: string;
  };
  itemTimeoutMs: number;
  backtrackingAllowed: boolean;
  onSelect: (choice: "Agree" | "Disagree" | "Timed Out", elapsedMs: number) => void;
  isDarkMode: boolean;
}

export default function BinaryTriage({
  statement,
  itemTimeoutMs = 5000,
  backtrackingAllowed = false,
  onSelect,
  isDarkMode
}: BinaryTriageProps) {
  const [timeLeft, setTimeLeft] = useState<number>(itemTimeoutMs);
  const startTimeRef = useRef<number>(Date.now());
  const timerRef = useRef<any>(null);

  // Restart timer when statement changes
  useEffect(() => {
    setTimeLeft(itemTimeoutMs);
    startTimeRef.current = Date.now();

    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    const intervalStep = 50; // update every 50ms for smooth progress bar
    timerRef.current = setInterval(() => {
      const elapsed = Date.now() - startTimeRef.current;
      const remaining = Math.max(0, itemTimeoutMs - elapsed);
      setTimeLeft(remaining);

      if (remaining <= 0) {
        clearInterval(timerRef.current);
        // Timeout triggered!
        onSelect("Timed Out", itemTimeoutMs);
      }
    }, intervalStep);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [statement.id, itemTimeoutMs]);

  const handleChoice = (choice: "Agree" | "Disagree") => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    const elapsedMs = Date.now() - startTimeRef.current;
    onSelect(choice, elapsedMs);
  };

  const pctRemaining = (timeLeft / itemTimeoutMs) * 100;
  const isUrgent = timeLeft < 2000; // less than 2 seconds left

  return (
    <div className="space-y-6">
      {/* Dynamic Timer Progress Bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between font-mono text-xs">
          <div className="flex items-center space-x-1.5">
            <Clock className={`w-3.5 h-3.5 ${isUrgent ? "text-rose-500 animate-pulse" : "text-slate-400"}`} />
            <span className={isUrgent ? "text-rose-500 font-bold" : "text-slate-400"}>
              TIME REMAINING: {(timeLeft / 1000).toFixed(2)}s
            </span>
          </div>
          {isUrgent && (
            <span className="text-[10px] uppercase text-rose-500 font-extrabold tracking-widest animate-bounce">
              Hurry! Limit Approaching
            </span>
          )}
        </div>
        <div className={`w-full h-2 rounded-full overflow-hidden ${isDarkMode ? "bg-slate-950" : "bg-slate-200"}`}>
          <div
            className={`h-full transition-all duration-75 rounded-full ${
              isUrgent ? "bg-rose-500" : "bg-slate-800 dark:bg-slate-200"
            }`}
            style={{ width: `${pctRemaining}%` }}
          />
        </div>
      </div>

      {/* Binary Choice buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
        {/* AGREE Option */}
        <button
          onClick={() => handleChoice("Agree")}
          className={`group flex items-center justify-between p-5 rounded-2xl border text-left font-bold transition-all duration-200 cursor-pointer ${
            isDarkMode
              ? "bg-slate-900 border-slate-800 hover:border-emerald-500/50 hover:bg-emerald-950/10 text-emerald-400"
              : "bg-white border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/30 text-emerald-600 shadow-sm"
          }`}
        >
          <div className="space-y-1">
            <p className="text-base font-extrabold tracking-tight">AGREE</p>
            <p className={`text-xs ${isDarkMode ? "text-slate-500" : "text-slate-400"} font-mono`}>
              Indicates compliance with the statement
            </p>
          </div>
          <div className={`p-2.5 rounded-xl transition-all ${
            isDarkMode ? "bg-slate-950 group-hover:bg-emerald-500/10" : "bg-slate-100 group-hover:bg-emerald-100"
          }`}>
            <Check className="w-5 h-5" />
          </div>
        </button>

        {/* DISAGREE Option */}
        <button
          onClick={() => handleChoice("Disagree")}
          className={`group flex items-center justify-between p-5 rounded-2xl border text-left font-bold transition-all duration-200 cursor-pointer ${
            isDarkMode
              ? "bg-slate-900 border-slate-800 hover:border-rose-500/50 hover:bg-rose-950/10 text-rose-400"
              : "bg-white border-slate-200 hover:border-rose-500 hover:bg-rose-50/30 text-rose-600 shadow-sm"
          }`}
        >
          <div className="space-y-1">
            <p className="text-base font-extrabold tracking-tight">DISAGREE</p>
            <p className={`text-xs ${isDarkMode ? "text-slate-500" : "text-slate-400"} font-mono`}>
              Indicates rejection of the statement
            </p>
          </div>
          <div className={`p-2.5 rounded-xl transition-all ${
            isDarkMode ? "bg-slate-950 group-hover:bg-rose-500/10" : "bg-slate-100 group-hover:bg-rose-100"
          }`}>
            <X className="w-5 h-5" />
          </div>
        </button>
      </div>

      {/* Constraints Warning Block */}
      <div className={`p-3.5 rounded-xl border flex items-center space-x-2.5 text-[11px] font-mono leading-normal ${
        isDarkMode ? "bg-slate-950/80 border-slate-900 text-slate-500" : "bg-slate-50 border-slate-200 text-slate-500"
      }`}>
        <AlertCircle className="w-4 h-4 text-slate-400 shrink-0" />
        <span>
          Backtracking is {backtrackingAllowed ? "allowed" : "strictly disabled"}. Any timed-out card automatically registers as a "Timed Out" response with zero integrity score.
        </span>
      </div>
    </div>
  );
}
