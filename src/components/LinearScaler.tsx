import React from "react";

interface ScaleStep {
  score: number;
  label: string;
  desc: string;
  colorClass: string;
}

interface LinearScalerProps {
  value: number | null;
  onChange: (val: number) => void;
  scaleSteps: "9" | "5" | "eq" | "msceit" | "pec" | "cwb";
  isDarkMode: boolean;
}

export const SVQ_SCALE_STEPS: ScaleStep[] = [
  { score: -1, label: "-1", desc: "Opposed to my values", colorClass: "hover:bg-rose-500/10 active:bg-rose-500/20 text-rose-500 border-rose-500/30" },
  { score: 0, label: "0", desc: "Not important", colorClass: "hover:bg-slate-500/10 active:bg-slate-500/20 text-slate-400 border-slate-500/20" },
  { score: 1, label: "1", desc: "Very unimportant", colorClass: "hover:bg-amber-500/10 active:bg-amber-500/20 text-amber-500/80 border-amber-500/20" },
  { score: 2, label: "2", desc: "Slightly important", colorClass: "hover:bg-amber-500/10 active:bg-amber-500/20 text-amber-500 border-amber-500/20" },
  { score: 3, label: "3", desc: "Moderately important", colorClass: "hover:bg-blue-500/10 active:bg-blue-500/20 text-blue-500/80 border-blue-500/20" },
  { score: 4, label: "4", desc: "Important", colorClass: "hover:bg-blue-500/10 active:bg-blue-500/20 text-blue-500 border-blue-500/30" },
  { score: 5, label: "5", desc: "Very important", colorClass: "hover:bg-emerald-500/10 active:bg-emerald-500/20 text-emerald-500/80 border-emerald-500/30" },
  { score: 6, label: "6", desc: "Highly important", colorClass: "hover:bg-emerald-500/10 active:bg-emerald-500/20 text-emerald-500 border-emerald-500/40" },
  { score: 7, label: "7", desc: "Of supreme importance", colorClass: "hover:bg-purple-500/15 active:bg-purple-500/25 text-purple-400 border-purple-500/50" },
];

export const MERCER_SCALE_STEPS: ScaleStep[] = [
  { score: 1, label: "A++", desc: "Strong preference for Left Option", colorClass: "hover:bg-indigo-500/10 active:bg-indigo-500/20 text-indigo-500 border-indigo-500/30" },
  { score: 2, label: "A+", desc: "Slight preference for Left Option", colorClass: "hover:bg-indigo-400/10 active:bg-indigo-400/20 text-indigo-400 border-indigo-400/20" },
  { score: 3, label: "Balanced", desc: "Neutral / Equally Balanced", colorClass: "hover:bg-slate-500/10 active:bg-slate-500/20 text-slate-400 border-slate-500/20" },
  { score: 4, label: "B+", desc: "Slight preference for Right Option", colorClass: "hover:bg-emerald-400/10 active:bg-emerald-400/20 text-emerald-400 border-emerald-400/20" },
  { score: 5, label: "B++", desc: "Strong preference for Right Option", colorClass: "hover:bg-emerald-500/10 active:bg-emerald-500/20 text-emerald-500 border-emerald-500/30" },
];

export const EQ_SCALE_STEPS: ScaleStep[] = [
  { score: 1, label: "", desc: "Never", colorClass: "text-rose-500 border-rose-500/20" },
  { score: 2, label: "", desc: "Rarely", colorClass: "text-amber-500 border-amber-500/20" },
  { score: 3, label: "", desc: "Sometimes", colorClass: "text-blue-500 border-blue-500/20" },
  { score: 4, label: "", desc: "Often", colorClass: "text-emerald-500 border-emerald-500/20" },
  { score: 5, label: "", desc: "Always", colorClass: "text-purple-500 border-purple-500/30" },
];

export const MSCEIT_SCALE_STEPS: ScaleStep[] = [
  { score: 1, label: "1", desc: "Highly Ineffective", colorClass: "hover:bg-rose-500/10 active:bg-rose-500/20 text-rose-500 border-rose-500/30" },
  { score: 2, label: "2", desc: "Slightly Ineffective", colorClass: "hover:bg-amber-500/10 active:bg-amber-500/20 text-amber-500 border-amber-500/20" },
  { score: 3, label: "3", desc: "Neutral / Fair", colorClass: "hover:bg-slate-500/10 active:bg-slate-500/20 text-slate-400 border-slate-500/20" },
  { score: 4, label: "4", desc: "Slightly Effective", colorClass: "hover:bg-emerald-400/10 active:bg-emerald-400/20 text-emerald-400 border-emerald-400/20" },
  { score: 5, label: "5", desc: "Highly Effective", colorClass: "hover:bg-emerald-500/10 active:bg-emerald-500/20 text-emerald-500 border-emerald-500/30" },
];

export const PEC_SCALE_STEPS: ScaleStep[] = [
  { score: 1, label: "Strongly Disagree", desc: "Strongly Disagree", colorClass: "hover:bg-slate-500/5 active:bg-slate-500/10 text-slate-400 dark:text-slate-500 border-slate-500/20" },
  { score: 2, label: "Disagree", desc: "Disagree", colorClass: "hover:bg-slate-500/5 active:bg-slate-500/10 text-slate-400 dark:text-slate-500 border-slate-500/20" },
  { score: 3, label: "Neutral", desc: "Neutral", colorClass: "hover:bg-slate-500/5 active:bg-slate-500/10 text-slate-400 dark:text-slate-500 border-slate-500/20" },
  { score: 4, label: "Agree", desc: "Agree", colorClass: "hover:bg-slate-500/5 active:bg-slate-500/10 text-slate-400 dark:text-slate-500 border-slate-500/20" },
  { score: 5, label: "Strongly Agree", desc: "Strongly Agree", colorClass: "hover:bg-slate-500/5 active:bg-slate-500/10 text-slate-400 dark:text-slate-500 border-slate-500/20" },
];

export const CWB_SCALE_STEPS: ScaleStep[] = [
  { score: 1, label: "Never", desc: "Never", colorClass: "hover:bg-emerald-500/10 active:bg-emerald-500/20 text-emerald-500 border-emerald-500/30" },
  { score: 2, label: "Rarely", desc: "Rarely", colorClass: "hover:bg-blue-500/10 active:bg-blue-500/20 text-blue-500 border-blue-500/25" },
  { score: 3, label: "Sometimes", desc: "Sometimes", colorClass: "hover:bg-amber-500/10 active:bg-amber-500/20 text-amber-500 border-amber-500/20" },
  { score: 4, label: "Often", desc: "Often", colorClass: "hover:bg-orange-500/10 active:bg-orange-500/20 text-orange-500 border-orange-500/25" },
  { score: 5, label: "Frequently", desc: "Frequently", colorClass: "hover:bg-rose-500/10 active:bg-rose-500/20 text-rose-500 border-rose-500/30" },
];

export default function LinearScaler({ value, onChange, scaleSteps, isDarkMode }: LinearScalerProps) {
  const steps = scaleSteps === "9" 
    ? SVQ_SCALE_STEPS 
    : scaleSteps === "5" 
      ? MERCER_SCALE_STEPS 
      : scaleSteps === "msceit"
        ? MSCEIT_SCALE_STEPS
        : scaleSteps === "pec"
          ? PEC_SCALE_STEPS
          : scaleSteps === "cwb"
            ? CWB_SCALE_STEPS
            : EQ_SCALE_STEPS;

  return (
    <div className="w-full space-y-4">
      {scaleSteps === "eq" ? (
        <div className="space-y-6 select-none py-2" id="eq-slider-container">
          {/* Fluid Slider Track */}
          <div className="relative pt-6 pb-2">
            {/* Background Track Line */}
            <div className={`h-2.5 rounded-full w-full relative ${isDarkMode ? "bg-slate-900 border border-slate-800" : "bg-slate-200"}`}>
              {/* Fill Track */}
              {value !== null && (
                <div 
                  className="h-full rounded-full bg-gradient-to-r from-rose-500 via-blue-500 to-purple-500 transition-all duration-300" 
                  style={{ width: `${((value - 1) / 4) * 100}%` }}
                />
              )}
            </div>

            {/* Slider Track Snapping points */}
            <div className="absolute top-[30px] -translate-y-1/2 left-0 right-0 flex justify-between px-1 pointer-events-none">
              {[1, 2, 3, 4, 5].map((s) => (
                <div
                  key={s}
                  className={`w-3.5 h-3.5 rounded-full border-2 transition-all ${
                    value === s
                      ? isDarkMode ? "bg-indigo-400 border-white scale-125" : "bg-indigo-600 border-white scale-125"
                      : isDarkMode
                        ? "bg-slate-950 border-slate-800"
                        : "bg-white border-slate-300"
                  }`}
                />
              ))}
            </div>

            {/* Invisible native range input on top for precise fluid dragging & clicking */}
            <input
              type="range"
              min="1"
              max="5"
              step="1"
              value={value || 3}
              onChange={(e) => onChange(parseInt(e.target.value, 10))}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
            />
          </div>

          {/* Text Frequency Label Positioning Widget */}
          <div className="relative h-12 border-t border-dashed border-slate-200 dark:border-slate-800/80 pt-3">
            <div className="absolute inset-x-0 flex justify-between text-[11px] font-mono uppercase tracking-wider text-slate-400 dark:text-slate-500 px-0.5">
              <span className={value === 1 ? "text-rose-500 font-extrabold" : ""}>Never</span>
              <span className={value === 2 ? "text-amber-500 font-extrabold" : ""}>Rarely</span>
              <span className={value === 3 ? "text-blue-500 font-extrabold" : ""}>Sometimes</span>
              <span className={value === 4 ? "text-emerald-500 font-extrabold" : ""}>Often</span>
              <span className={value === 5 ? "text-purple-500 font-extrabold" : ""}>Always</span>
            </div>

            {/* Moving text anchor widget */}
            {value !== null && (
              <div 
                className="absolute top-8 -translate-x-1/2 transition-all duration-300 ease-out font-mono font-bold text-xs"
                style={{ left: `${((value - 1) / 4) * 100}%` }}
              >
                <div className={`px-2 py-0.5 rounded shadow border text-[9px] uppercase tracking-wider ${
                  value === 1 ? "bg-rose-950/20 border-rose-900/30 text-rose-400" :
                  value === 2 ? "bg-amber-950/20 border-amber-900/30 text-amber-400" :
                  value === 3 ? "bg-blue-950/20 border-blue-900/30 text-blue-400" :
                  value === 4 ? "bg-emerald-950/20 border-emerald-900/30 text-emerald-400" :
                  "bg-purple-950/20 border-purple-900/30 text-purple-400"
                }`}>
                  Selected: {EQ_SCALE_STEPS[value - 1].desc}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Original label / segment container of buttons */
        <div className={`grid gap-1.5 md:gap-3 ${scaleSteps === "9" ? "grid-cols-9" : "grid-cols-5"}`}>
          {steps.map((step) => {
            const isSelected = value === step.score;
            
            let activeStyles = "";
            if (isSelected) {
              if (scaleSteps === "9") {
                if (step.score === -1) {
                  activeStyles = "bg-rose-500 text-white border-rose-600 shadow-lg shadow-rose-950/20";
                } else if (step.score === 0) {
                  activeStyles = "bg-slate-500 text-white border-slate-600 shadow-lg shadow-slate-950/20";
                } else if (step.score >= 1 && step.score <= 2) {
                  activeStyles = "bg-amber-500 text-slate-950 border-amber-600 shadow-lg shadow-amber-950/20 font-bold";
                } else if (step.score >= 3 && step.score <= 4) {
                  activeStyles = "bg-blue-500 text-white border-blue-600 shadow-lg shadow-blue-950/20";
                } else if (step.score >= 5 && step.score <= 6) {
                  activeStyles = "bg-emerald-500 text-slate-950 border-emerald-600 shadow-lg shadow-emerald-950/20 font-bold";
                } else {
                  activeStyles = "bg-purple-500 text-white border-purple-600 shadow-lg shadow-purple-950/20 font-bold scale-105";
                }
              } else if (scaleSteps === "msceit") {
                if (step.score === 1) {
                  activeStyles = "bg-rose-500 text-white border-rose-600 shadow-lg shadow-rose-950/20 font-bold";
                } else if (step.score === 2) {
                  activeStyles = "bg-amber-500 text-slate-950 border-amber-600 shadow-lg shadow-amber-950/20 font-bold";
                } else if (step.score === 3) {
                  activeStyles = "bg-slate-500 text-white border-slate-600 shadow-md shadow-slate-950/15";
                } else if (step.score === 4) {
                  activeStyles = "bg-indigo-500 text-white border-indigo-600 shadow-md shadow-indigo-950/15";
                } else {
                  activeStyles = "bg-emerald-500 text-slate-950 border-emerald-600 shadow-lg shadow-emerald-950/20 font-bold scale-105";
                }
              } else if (scaleSteps === "pec") {
                // Pure black & white/neutral non-colored active state
                activeStyles = isDarkMode
                  ? "bg-slate-100 text-slate-950 border-white shadow-lg font-sans font-bold scale-102"
                  : "bg-slate-900 text-white border-slate-950 shadow-lg font-sans font-bold scale-102";
              } else {
                // Mercer 5-step specific colors
                if (step.score === 1) {
                  activeStyles = "bg-indigo-600 text-white border-indigo-700 shadow-lg shadow-indigo-950/25 font-bold scale-105";
                } else if (step.score === 2) {
                  activeStyles = "bg-indigo-400 text-white border-indigo-500 shadow-md shadow-indigo-950/15";
                } else if (step.score === 3) {
                  activeStyles = "bg-slate-500 text-white border-slate-600 shadow-md shadow-slate-950/15";
                } else if (step.score === 4) {
                  activeStyles = "bg-emerald-400 text-slate-950 border-emerald-500 shadow-md shadow-emerald-950/15 font-bold";
                } else {
                  activeStyles = "bg-emerald-600 text-white border-emerald-700 shadow-lg shadow-emerald-950/25 font-bold scale-105";
                }
              }
            } else {
              activeStyles = isDarkMode 
                ? "bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700" 
                : "bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-350 shadow-sm";
            }

            return (
              <button
                key={step.score}
                id={`scale-btn-${step.score}`}
                type="button"
                onClick={() => onChange(step.score)}
                className={`flex flex-col items-center justify-center py-3.5 md:py-4.5 rounded-xl border text-center transition-all cursor-pointer select-none group relative ${activeStyles}`}
              >
                <span className={`font-sans font-bold leading-tight text-center ${
                  scaleSteps === "pec" 
                    ? "text-[10px] sm:text-xs tracking-tight px-1" 
                    : "text-sm md:text-base leading-none"
                }`}>
                  {scaleSteps === "pec" ? (
                    <>
                      <span className="hidden sm:inline">{step.label}</span>
                      <span className="inline sm:hidden">
                        {step.score === 1 ? "SD" :
                         step.score === 2 ? "D" :
                         step.score === 3 ? "N" :
                         step.score === 4 ? "A" : "SA"}
                      </span>
                    </>
                  ) : step.label}
                </span>
                
                {/* Micro visual indicator inside each segment button */}
                <div className={`w-1.5 h-1.5 rounded-full mt-2 transition-all ${
                  isSelected 
                    ? "bg-white/80 scale-125" 
                    : isDarkMode ? "bg-slate-800 group-hover:bg-slate-700" : "bg-slate-200 group-hover:bg-slate-300"
                }`} />

                {/* Hover description tooltip for desktop */}
                <span className="absolute bottom-full mb-2 hidden group-hover:block z-30 bg-slate-950 text-white text-[10px] py-1 px-2.5 rounded shadow-xl whitespace-nowrap border border-slate-800 font-mono">
                  {step.desc}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Dynamic explicit helper display for currently selected or hovered rating */}
      <div className={`p-3.5 rounded-xl border flex items-center justify-between transition-colors ${
        isDarkMode ? "bg-slate-900/40 border-slate-850" : "bg-slate-100/50 border-slate-200"
      }`}>
        <span className={`text-[10px] font-mono uppercase tracking-wider ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
          Active Scale Helper
        </span>
        <div className="flex items-center space-x-2">
          {value !== null ? (
            <>
              <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                scaleSteps === "9" ? (
                  value === -1 ? "bg-rose-950/40 text-rose-400 border border-rose-900/30" :
                  value === 0 ? "bg-slate-950/40 text-slate-400 border border-slate-900/30" :
                  value <= 2 ? "bg-amber-950/40 text-amber-400 border border-amber-900/30" :
                  value <= 4 ? "bg-blue-950/40 text-blue-400 border border-blue-900/30" :
                  value <= 6 ? "bg-emerald-950/40 text-emerald-400 border border-emerald-900/30" :
                  "bg-purple-950/40 text-purple-400 border border-purple-900/30"
                ) : scaleSteps === "5" ? (
                  value === 1 ? "bg-indigo-950/40 text-indigo-400 border border-indigo-900/30" :
                  value === 2 ? "bg-indigo-950/20 text-indigo-300 border border-indigo-900/20" :
                  value === 3 ? "bg-slate-950/40 text-slate-400 border border-slate-900/30" :
                  value === 4 ? "bg-emerald-950/20 text-emerald-300 border border-emerald-900/20" :
                  "bg-emerald-950/40 text-emerald-400 border border-emerald-900/30"
                ) : scaleSteps === "cwb" ? (
                  value === 1 ? "bg-emerald-950/40 text-emerald-400 border border-emerald-900/30 font-bold" :
                  value === 2 ? "bg-blue-950/40 text-blue-400 border border-blue-900/30" :
                  value === 3 ? "bg-amber-950/40 text-amber-400 border border-amber-900/30" :
                  value === 4 ? "bg-orange-950/40 text-orange-400 border border-orange-900/30" :
                  "bg-rose-950/40 text-rose-400 border border-rose-900/30 font-bold"
                ) : scaleSteps === "msceit" ? (
                  value === 1 ? "bg-rose-950/40 text-rose-400 border border-rose-900/30" :
                  value === 2 ? "bg-amber-950/40 text-amber-400 border border-amber-900/30" :
                  value === 3 ? "bg-slate-950/40 text-slate-400 border border-slate-900/30" :
                  value === 4 ? "bg-indigo-950/20 text-indigo-400 border border-indigo-900/20" :
                  "bg-emerald-950/40 text-emerald-400 border border-emerald-900/30"
                ) : scaleSteps === "pec" ? (
                  "bg-slate-950/40 text-slate-400 border border-slate-900/30"
                ) : (
                  value === 1 ? "bg-rose-950/40 text-rose-400 border border-rose-900/30" :
                  value === 2 ? "bg-amber-950/40 text-amber-400 border border-amber-900/30" :
                  value === 3 ? "bg-blue-950/40 text-blue-400 border border-blue-900/30" :
                  value === 4 ? "bg-emerald-950/40 text-emerald-400 border border-emerald-900/30" :
                  "bg-purple-950/40 text-purple-400 border border-purple-900/30"
                )
              }`}>
                {scaleSteps === "9" ? `Score: ${value}` : scaleSteps === "5" ? `Weight: ${value === 3 ? "Balanced" : value < 3 ? `Leaning Left` : `Leaning Right`}` : scaleSteps === "msceit" ? `Effectiveness: ${value}` : scaleSteps === "pec" ? `Agreement` : scaleSteps === "cwb" ? `Frequency` : `Rating: ${value}`}
              </span>
              <span className={`text-xs font-medium ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
                {steps.find(s => s.score === value)?.desc}
              </span>
            </>
          ) : (
            <span className={`text-xs italic ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
              Select a preference level above to continue
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
