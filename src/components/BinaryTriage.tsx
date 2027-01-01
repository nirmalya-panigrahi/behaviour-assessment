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
      <div className="space-y-2">
        <div className="flex items-center justify-between font-mono text-xs tabular-nums">
          <div className="flex items-center space-x-1.5">
            <Clock className={`w-3.5 h-3.5 ${isUrgent ? "text-rose-500" : "text-slate-400"}`} />
            <span className={isUrgent ? "text-rose-500 font-medium" : "text-slate-400"}>
              {(timeLeft / 1000).toFixed(2)}s remaining
            </span>
          </div>
          {isUrgent && (
            <span className="text-xs text-rose-500 font-medium">
              Time limit near
            </span>
          )}
        </div>
        <div className={`w-full h-1.5 overflow-hidden ${isDarkMode ? "bg-slate-800" : "bg-slate-200"}`}>
          <div
            className={`h-full transition-all duration-75 ${
              isUrgent ? "bg-rose-500" : "bg-slate-800 dark:bg-slate-200"
            }`}
            style={{ width: `${pctRemaining}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
        <button
          onClick={() => handleChoice("Agree")}
          className={`group flex items-center justify-between p-4 rounded-lg border text-left transition-colors duration-150 cursor-pointer ${
            isDarkMode
              ? "bg-slate-900 border-slate-800 hover:border-emerald-500/60 hover:bg-emerald-950/20 text-emerald-400"
              : "bg-white border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/40 text-emerald-700"
          }`}
        >
          <div className="space-y-0.5">
            <p className="text-sm font-semibold">Agree</p>
            <p className={`text-xs ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
              Accept statement
            </p>
          </div>
          <Check className="w-4 h-4 shrink-0" />
        </button>

        <button
          onClick={() => handleChoice("Disagree")}
          className={`group flex items-center justify-between p-4 rounded-lg border text-left transition-colors duration-150 cursor-pointer ${
            isDarkMode
              ? "bg-slate-900 border-slate-800 hover:border-rose-500/60 hover:bg-rose-950/20 text-rose-400"
              : "bg-white border-slate-200 hover:border-rose-500 hover:bg-rose-50/40 text-rose-700"
          }`}
        >
          <div className="space-y-0.5">
            <p className="text-sm font-semibold">Disagree</p>
            <p className={`text-xs ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
              Reject statement
            </p>
          </div>
          <X className="w-4 h-4 shrink-0" />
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
