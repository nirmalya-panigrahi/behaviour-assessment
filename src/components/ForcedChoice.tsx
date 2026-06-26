import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { BVAValue, BVATestResult, TestResult } from "../types";
import { BVA_VALUES_DICTIONARY } from "../data/bvaValues";
import { 
  ArrowLeft, 
  Search, 
  Filter, 
  HelpCircle, 
  CheckCircle, 
  AlertTriangle, 
  TrendingUp,
  Sliders,
  Layers,
  Heart,
  Briefcase,
  Star,
  Plus,
  Trash2,
  ChevronRight,
  Sparkles,
  Award,
  Sun,
  Moon
} from "lucide-react";

interface ForcedChoiceProps {
  onComplete: (result: TestResult) => void;
  onCancel: () => void;
  allocationMode: "kanban_card_sort";
  isDarkMode: boolean;
  toggleTheme: () => void;
}

export default function ForcedChoice({ onComplete, onCancel, allocationMode, isDarkMode, toggleTheme }: ForcedChoiceProps) {
  // Columns state
  const [unsorted, setUnsorted] = useState<BVAValue[]>(BVA_VALUES_DICTIONARY);
  const [coreToMe, setCoreToMe] = useState<BVAValue[]>([]);
  const [desirable, setDesirable] = useState<BVAValue[]>([]);
  const [irrelevant, setIrrelevant] = useState<BVAValue[]>([]);

  // Search & filter state
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  // Warnings / Constraint overlay state
  const [showLimitWarning, setShowLimitWarning] = useState(false);
  const [draggedItem, setDraggedItem] = useState<BVAValue | null>(null);

  // Time tracking
  const [startTime] = useState<number>(Date.now());

  // Handle Drag Events
  const handleDragStart = (e: React.DragEvent, item: BVAValue) => {
    setDraggedItem(item);
    e.dataTransfer.setData("text/plain", item.id);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const moveItemToColumn = (item: BVAValue, targetCol: "core" | "desirable" | "irrelevant" | "unsorted") => {
    // 1. Check max-limit validation constraint: "Core to Me" max 5 items
    if (targetCol === "core" && coreToMe.length >= 5) {
      setShowLimitWarning(true);
      setTimeout(() => setShowLimitWarning(false), 2800);
      return;
    }

    // 2. Remove from all sources
    setUnsorted(prev => prev.filter(i => i.id !== item.id));
    setCoreToMe(prev => prev.filter(i => i.id !== item.id));
    setDesirable(prev => prev.filter(i => i.id !== item.id));
    setIrrelevant(prev => prev.filter(i => i.id !== item.id));

    // 3. Add to target
    if (targetCol === "unsorted") setUnsorted(prev => [...prev, item]);
    if (targetCol === "core") setCoreToMe(prev => [...prev, item]);
    if (targetCol === "desirable") setDesirable(prev => [...prev, item]);
    if (targetCol === "irrelevant") setIrrelevant(prev => [...prev, item]);
  };

  const handleDrop = (e: React.DragEvent, targetCol: "core" | "desirable" | "irrelevant" | "unsorted") => {
    e.preventDefault();
    if (!draggedItem) return;
    moveItemToColumn(draggedItem, targetCol);
    setDraggedItem(null);
  };

  // Quick Action Buttons (IFrame-friendly alternative to drag-and-drop)
  const quickMove = (item: BVAValue, targetCol: "core" | "desirable" | "irrelevant" | "unsorted") => {
    moveItemToColumn(item, targetCol);
  };

  // Filter items in unsorted pool
  const filteredUnsorted = unsorted.filter(item => {
    const matchesSearch = item.word.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.definition.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "All" || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = ["All", "Relational", "Achievement", "Evolution", "Survival", "Alignment", "Purpose"];

  // Completion calculation
  const isReadyToSubmit = coreToMe.length === 5;

  const handleSubmit = () => {
    if (!isReadyToSubmit) return;

    const timeSpent = Date.now() - startTime;
    const bvaResult: BVATestResult = {
      testId: "bva-attitudes-behave",
      testTitle: "Barrett Values (BVA): Attitudes & Behaviors",
      coreValues: coreToMe.map(v => v.id),
      desirableValues: desirable.map(v => v.id),
      irrelevantValues: irrelevant.map(v => v.id),
      completedAt: new Date().toLocaleString()
    };

    // Calculate a mock score percentage for standard dashboard integration
    // Highly aligned values in Purpose, Alignment & Evolution get higher weightings
    const scoreMap: Record<string, number> = { Purpose: 10, Alignment: 9, Evolution: 9, Achievement: 8, Relational: 8, Survival: 6 };
    const coreScores = coreToMe.map(v => scoreMap[v.category] || 8);
    const totalScore = coreScores.reduce((a, b) => a + b, 0);

    // Transform BVA logs into pseudo SJT Logs for statistics consistency
    const pseudoLogs = coreToMe.map((v, index) => ({
      scenarioId: `bva-core-val-${index}`,
      optionId: v.id,
      score: scoreMap[v.category] || 8,
      trait: v.category === "Relational" 
        ? "Collaborative Consensus" 
        : v.category === "Achievement" 
          ? "Operational Optimization" 
          : v.category === "Evolution" 
            ? "Decisive Action" 
            : v.category === "Purpose" 
              ? "Ethical Compliance" 
              : "Diplomatic Negotiation",
      timestamp: Math.round(timeSpent / 5)
    }));

    onComplete({
      testId: "bva-attitudes-behave",
      testTitle: "Barrett Values (BVA): Attitudes & Behaviors",
      totalScore,
      maxScore: 50, // 5 core values * max 10 score
      responses: pseudoLogs,
      completedAt: new Date().toLocaleString(),
      bvaResult
    });
  };

  return (
    <div id="bva-root" className={`flex flex-col h-screen transition-colors duration-200 ${isDarkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"} font-sans overflow-hidden relative`}>
      
      {/* Constraints Warning Overlay (Modal style) */}
      <AnimatePresence>
        {showLimitWarning && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`absolute inset-0 ${isDarkMode ? "bg-slate-950/80" : "bg-slate-900/60"} backdrop-blur-sm z-50 flex items-center justify-center p-4`}
          >
            <motion.div 
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className={`${isDarkMode ? "bg-slate-900 border-rose-500/50 shadow-rose-950/30" : "bg-white border-rose-500 shadow-2xl text-slate-900"} p-6 rounded-xl max-w-md w-full border text-center space-y-4`}
            >
              <div className={`mx-auto w-12 h-12 ${isDarkMode ? "bg-rose-950/50 border-rose-500/50 text-rose-400" : "bg-rose-50 border-rose-300 text-rose-600"} rounded-full flex items-center justify-center`}>
                <AlertTriangle className="w-6 h-6 animate-pulse" />
              </div>
              <h3 className={`text-base font-bold ${isDarkMode ? "text-rose-400" : "text-rose-600"} font-mono`}>CONSTRAINT BREACH</h3>
              <p className={`text-xs ${isDarkMode ? "text-slate-300" : "text-slate-700"} leading-relaxed`}>
                The <strong className="text-indigo-600 dark:text-indigo-400">Core to Me</strong> column is strictly restricted to a maximum of <strong>5 primary core values</strong>.
              </p>
              <p className={`text-xs ${isDarkMode ? "text-slate-500" : "text-slate-500"} leading-normal`}>
                To add this value, please drag or move an existing item back to "Unsorted" or another category.
              </p>
              <button 
                onClick={() => setShowLimitWarning(false)}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded font-mono text-xs font-bold w-full transition-colors cursor-pointer"
              >
                ACKNOWLEDGE & RE-EVALUATE
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header bar */}
      <header className={`flex items-center justify-between px-6 py-3 transition-colors duration-200 ${isDarkMode ? "bg-slate-950 border-b border-slate-850" : "bg-white border-b border-slate-200"} shrink-0`}>
        <div className="flex items-center space-x-3">
          <button 
            onClick={onCancel}
            className={`p-1.5 rounded transition-colors ${isDarkMode ? "bg-slate-900 hover:bg-slate-800 text-slate-300" : "bg-slate-100 hover:bg-slate-200 text-slate-700"}`}
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className={`h-4 w-px ${isDarkMode ? "bg-slate-800" : "bg-slate-200"}`}></div>
          <div className="flex items-center space-x-2">
            <Award className="w-4 h-4 text-indigo-500 animate-pulse" />
            <span className={`font-mono text-xs ${isDarkMode ? "text-slate-400" : "text-slate-600"} font-semibold uppercase tracking-wider`}>
              Core Values Profile Evaluation (BVA)
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <button
            onClick={toggleTheme}
            className={`p-1.5 rounded transition-colors ${isDarkMode ? "bg-slate-900 hover:bg-slate-800 text-yellow-400" : "bg-slate-100 hover:bg-slate-200 text-slate-600"}`}
            title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {isDarkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>
          <div className={`h-4 w-px ${isDarkMode ? "bg-slate-800" : "bg-slate-200"}`}></div>
          <div className={`text-xs font-mono hidden sm:block ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
            ALLOCATION MODE: <strong className="text-indigo-600 dark:text-indigo-400">kanban_card_sort</strong>
          </div>
          <div className={`h-4 w-px hidden sm:block ${isDarkMode ? "bg-slate-800" : "bg-slate-200"}`}></div>
          {isReadyToSubmit ? (
            <button
              onClick={handleSubmit}
              className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs font-bold rounded flex items-center space-x-1.5 tracking-wider uppercase transition-all shadow-md shadow-emerald-950/40 active:scale-95 animate-bounce"
            >
              <span>SUBMIT EVALUATION</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <div className={`text-xs px-3 py-1.5 rounded font-mono ${isDarkMode ? "bg-slate-900 border border-slate-800 text-slate-400" : "bg-slate-100 border border-slate-200 text-slate-600"}`}>
              Select exactly <strong className="text-indigo-600 dark:text-indigo-400">{coreToMe.length}/5</strong> Core Values
            </div>
          )}
        </div>
      </header>

      {/* Board Layout */}
      <div id="bva-board" className="flex-1 flex flex-col md:flex-row overflow-hidden">
        
        {/* LEFT COMPARTMENT: The Values pool (unsorted) */}
        <section id="bva-source-pool" className={`w-full md:w-80 border-r flex flex-col overflow-hidden transition-colors duration-200 ${isDarkMode ? "bg-slate-950 border-slate-850" : "bg-slate-100 border-slate-200"}`}>
          {/* Header & Search */}
          <div className={`p-4 border-b space-y-3 shrink-0 transition-colors duration-200 ${isDarkMode ? "border-slate-900" : "border-slate-200"}`}>
            <div className="space-y-1">
              <h2 className={`text-xs font-mono font-bold ${isDarkMode ? "text-slate-300" : "text-slate-700"} uppercase tracking-wider`}>
                Value Repository
              </h2>
              <p className={`text-[11px] ${isDarkMode ? "text-slate-500" : "text-slate-500"}`}>
                100 professional attributes. Sort into columns below.
              </p>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className={`absolute left-2.5 top-2.5 h-3.5 w-3.5 ${isDarkMode ? "text-slate-500" : "text-slate-400"}`} />
              <input
                type="text"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="Search values..."
                className={`w-full transition-colors duration-200 ${isDarkMode ? "bg-slate-900 border-slate-800 text-slate-200 placeholder-slate-600 focus:border-indigo-500" : "bg-white border-slate-300 text-slate-800 placeholder-slate-400 focus:border-indigo-500"} border rounded pl-8 pr-3 py-1.5 text-xs font-sans focus:outline-none`}
              />
            </div>

            {/* Category horizontal filters */}
            <div className="flex items-center space-x-1 overflow-x-auto pb-1 scrollbar-none">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`text-[10px] font-mono px-2 py-0.5 rounded shrink-0 border transition-all cursor-pointer ${
                    selectedCategory === cat 
                      ? isDarkMode 
                        ? "bg-indigo-950/80 border-indigo-500 text-indigo-300" 
                        : "bg-indigo-50 border-indigo-500 text-indigo-700 font-bold"
                      : isDarkMode 
                        ? "bg-slate-900 border-slate-850 text-slate-500 hover:text-slate-300 hover:border-slate-800" 
                        : "bg-white border-slate-200 text-slate-500 hover:text-slate-700 hover:border-slate-300"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Value card list */}
          <div className={`flex-1 overflow-y-auto p-3 space-y-2 transition-colors duration-200 ${isDarkMode ? "bg-slate-950" : "bg-slate-50"}`}>
            {filteredUnsorted.length === 0 ? (
              <div className={`p-8 text-center text-xs ${isDarkMode ? "text-slate-600" : "text-slate-400"} italic`}>
                No matching values found.
              </div>
            ) : (
              filteredUnsorted.map(item => (
                <div
                  key={item.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, item)}
                  className={`p-3 border rounded transition-all cursor-grab active:cursor-grabbing group relative ${isDarkMode ? "bg-slate-900 border-slate-850 hover:border-slate-700" : "bg-white border-slate-200 shadow-sm"}`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-bold transition-colors ${isDarkMode ? "text-slate-200 group-hover:text-indigo-400" : "text-slate-800 group-hover:text-indigo-600"}`}>
                      {item.word}
                    </span>
                    <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded ${isDarkMode ? "text-slate-500 bg-slate-950" : "text-slate-600 bg-slate-100 border border-slate-200"}`}>
                      {item.category}
                    </span>
                  </div>
                  <p className={`text-[10px] ${isDarkMode ? "text-slate-400" : "text-slate-600"} mt-1 italic leading-normal`}>
                    "{item.definition}"
                  </p>

                  {/* Immediate Quick Access Buttons for non-draggable fallback / Touch */}
                  <div className={`mt-2.5 pt-2 flex items-center justify-end space-x-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity border-t ${isDarkMode ? "border-slate-950" : "border-slate-100"}`}>
                    <span className={`text-[9px] ${isDarkMode ? "text-slate-600" : "text-slate-400"} mr-auto font-mono`}>Quick sort:</span>
                    <button
                      onClick={() => quickMove(item, "core")}
                      className={`px-1.5 py-0.5 border text-[9px] font-mono rounded cursor-pointer ${isDarkMode ? "bg-indigo-950 hover:bg-indigo-900 border-indigo-800 text-indigo-300" : "bg-indigo-50 hover:bg-indigo-100 border-indigo-200 text-indigo-700"}`}
                      title="Move to Core to Me (Max 5)"
                    >
                      Core
                    </button>
                    <button
                      onClick={() => quickMove(item, "desirable")}
                      className={`px-1.5 py-0.5 border text-[9px] font-mono rounded cursor-pointer ${isDarkMode ? "bg-blue-950 hover:bg-blue-900 border-blue-800 text-blue-300" : "bg-blue-50 hover:bg-blue-100 border-blue-200 text-blue-700"}`}
                      title="Move to Desirable"
                    >
                      Desirable
                    </button>
                    <button
                      onClick={() => quickMove(item, "irrelevant")}
                      className={`px-1.5 py-0.5 border text-[9px] font-mono rounded cursor-pointer ${isDarkMode ? "bg-slate-800 hover:bg-slate-750 border-slate-700 text-slate-400" : "bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-600"}`}
                      title="Move to Irrelevant"
                    >
                      Irrelevant
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* RIGHT COMPARTMENT: The Three Target Kanban Tracks */}
        <section id="bva-kanban-grid" className={`flex-1 grid grid-cols-1 md:grid-cols-3 gap-4 p-4 overflow-y-auto md:overflow-hidden transition-colors duration-200 ${isDarkMode ? "bg-slate-900/60" : "bg-slate-200/50"}`}>
          
          {/* COLUMN 1: Core To Me (MAX 5) */}
          <div 
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, "core")}
            className={`flex flex-col h-full rounded-xl border overflow-hidden relative transition-all duration-200 ${isDarkMode ? "bg-slate-950/80 border-indigo-900/40" : "bg-indigo-50/15 border-indigo-200/80 shadow-sm"}`}
          >
            {/* Header */}
            <div className={`p-3.5 border-b flex items-center justify-between shrink-0 transition-colors duration-200 ${isDarkMode ? "bg-indigo-950/40 border-indigo-900/30" : "bg-indigo-50/50 border-indigo-200/40"}`}>
              <div className="flex items-center space-x-2">
                <Star className={`w-4 h-4 ${isDarkMode ? "text-indigo-400 fill-indigo-400/20" : "text-indigo-600 fill-indigo-600/10"}`} />
                <h3 className={`text-xs font-mono font-bold uppercase tracking-wide ${isDarkMode ? "text-slate-200" : "text-indigo-950"}`}>
                  Core to Me
                </h3>
              </div>
              <span className={`text-xs font-mono px-2 py-0.5 rounded font-bold ${
                coreToMe.length === 5 
                  ? "bg-emerald-950/50 border border-emerald-800 text-emerald-400" 
                  : isDarkMode 
                    ? "bg-indigo-900/50 border border-indigo-800 text-indigo-300 animate-pulse"
                    : "bg-indigo-100 border border-indigo-300 text-indigo-700 animate-pulse"
              }`}>
                {coreToMe.length} / 5 Max
              </span>
            </div>

            {/* Instruction Callout if empty */}
            {coreToMe.length === 0 && (
              <div className={`p-4 m-3 rounded border text-[11px] leading-relaxed text-center font-sans ${isDarkMode ? "bg-indigo-950/10 border-indigo-900/10 text-indigo-300/80" : "bg-indigo-50/55 border-indigo-100 text-indigo-800"}`}>
                Drag your <strong>top 5 absolute values</strong> here. These represent your core professional identity and behaviors.
              </div>
            )}

            {/* Sorted Items List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {coreToMe.map(item => (
                <motion.div
                  layoutId={item.id}
                  key={item.id}
                  className={`p-3 border rounded flex items-start justify-between space-x-3 group ${isDarkMode ? "bg-indigo-950/30 border-indigo-900/60" : "bg-white border-indigo-200 shadow-sm text-slate-800"}`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className={`text-xs font-bold ${isDarkMode ? "text-indigo-300" : "text-indigo-900"}`}>{item.word}</span>
                      <span className={`text-[9px] font-mono ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>({item.category})</span>
                    </div>
                    <p className={`text-[10px] italic ${isDarkMode ? "text-slate-300" : "text-slate-600"}`}>"{item.definition}"</p>
                  </div>
                  <button
                    onClick={() => quickMove(item, "unsorted")}
                    className={`p-1 rounded transition-colors shrink-0 cursor-pointer ${isDarkMode ? "bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200" : "bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-700"}`}
                    title="Remove item"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              ))}
            </div>
          </div>

          {/* COLUMN 2: Desirable */}
          <div 
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, "desirable")}
            className={`flex flex-col h-full rounded-xl border overflow-hidden transition-colors duration-200 ${isDarkMode ? "bg-slate-950/80 border-slate-850" : "bg-white border-slate-200 shadow-sm"}`}
          >
            {/* Header */}
            <div className={`p-3.5 border-b flex items-center justify-between shrink-0 transition-colors duration-200 ${isDarkMode ? "bg-slate-900/80 border-slate-850" : "bg-slate-50 border-slate-200"}`}>
              <div className="flex items-center space-x-2">
                <Heart className={`w-4 h-4 ${isDarkMode ? "text-blue-400" : "text-blue-600"}`} />
                <h3 className={`text-xs font-mono font-bold uppercase tracking-wide ${isDarkMode ? "text-slate-200" : "text-slate-700"}`}>
                  Desirable
                </h3>
              </div>
              <span className={`text-xs font-mono ${isDarkMode ? "text-slate-500" : "text-slate-500"}`}>
                {desirable.length} items
              </span>
            </div>

            {desirable.length === 0 && (
              <div className={`p-4 m-3 rounded border text-[11px] text-center font-sans ${isDarkMode ? "bg-slate-900 border-slate-850 text-slate-500" : "bg-slate-50 border-slate-200 text-slate-500"}`}>
                Drag values here that you find highly positive and valuable, but are not in your core top 5 list.
              </div>
            )}

            {/* Sorted Items List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {desirable.map(item => (
                <motion.div
                  layoutId={item.id}
                  key={item.id}
                  className={`p-3 border rounded flex items-start justify-between space-x-3 group ${isDarkMode ? "bg-slate-900/60 border-slate-800" : "bg-slate-50/50 border-slate-200"}`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className={`text-xs font-semibold ${isDarkMode ? "text-slate-200" : "text-slate-800"}`}>{item.word}</span>
                      <span className={`text-[9px] font-mono ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>({item.category})</span>
                    </div>
                    <p className={`text-[10px] italic ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>"{item.definition}"</p>
                  </div>
                  <button
                    onClick={() => quickMove(item, "unsorted")}
                    className={`p-1 rounded transition-colors shrink-0 cursor-pointer ${isDarkMode ? "bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200" : "bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-700"}`}
                    title="Remove item"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              ))}
            </div>
          </div>

          {/* COLUMN 3: Irrelevant */}
          <div 
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, "irrelevant")}
            className={`flex flex-col h-full rounded-xl border overflow-hidden transition-colors duration-200 ${isDarkMode ? "bg-slate-950/80 border-slate-850" : "bg-white border-slate-200 shadow-sm"}`}
          >
            {/* Header */}
            <div className={`p-3.5 border-b flex items-center justify-between shrink-0 transition-colors duration-200 ${isDarkMode ? "bg-slate-900/80 border-slate-850" : "bg-slate-50 border-slate-200"}`}>
              <div className="flex items-center space-x-2">
                <Trash2 className={`w-4 h-4 ${isDarkMode ? "text-slate-500" : "text-slate-400"}`} />
                <h3 className={`text-xs font-mono font-bold uppercase tracking-wide ${isDarkMode ? "text-slate-200" : "text-slate-700"}`}>
                  Irrelevant
                </h3>
              </div>
              <span className={`text-xs font-mono ${isDarkMode ? "text-slate-500" : "text-slate-500"}`}>
                {irrelevant.length} items
              </span>
            </div>

            {irrelevant.length === 0 && (
              <div className={`p-4 m-3 rounded border text-[11px] text-center font-sans ${isDarkMode ? "bg-slate-900 border-slate-850 text-slate-500" : "bg-slate-50 border-slate-200 text-slate-500"}`}>
                Drag values here that are of low importance, or do not impact your daily professional drive.
              </div>
            )}

            {/* Sorted Items List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {irrelevant.map(item => (
                <motion.div
                  layoutId={item.id}
                  key={item.id}
                  className={`p-3 border rounded flex items-start justify-between space-x-3 group ${isDarkMode ? "bg-slate-900/60 border-slate-800" : "bg-slate-50/50 border-slate-200"}`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className={`text-xs ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>{item.word}</span>
                      <span className={`text-[9px] font-mono ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>({item.category})</span>
                    </div>
                    <p className={`text-[10px] italic ${isDarkMode ? "text-slate-500" : "text-slate-500"}`}>"{item.definition}"</p>
                  </div>
                  <button
                    onClick={() => quickMove(item, "unsorted")}
                    className={`p-1 rounded transition-colors shrink-0 cursor-pointer ${isDarkMode ? "bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200" : "bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-700"}`}
                    title="Remove item"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              ))}
            </div>
          </div>

        </section>

      </div>
    </div>
  );
}
