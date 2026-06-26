import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  SJTTest, 
  SJTScenario, 
  SJTOption, 
  UserResponseLog, 
  TestResult 
} from "../types";
import { 
  Hash, 
  MessageSquare, 
  Clock, 
  Send, 
  AlertCircle, 
  CheckCircle, 
  XCircle, 
  ChevronRight, 
  FileText, 
  Users, 
  Activity, 
  ShieldAlert, 
  ArrowLeft,
  Briefcase,
  HelpCircle,
  Sun,
  Moon
} from "lucide-react";

interface PacedMatrixProps {
  test: SJTTest;
  onComplete: (result: TestResult) => void;
  onCancel: () => void;
  layoutVariant: "split_pane";
  isDarkMode: boolean;
  toggleTheme: () => void;
}

export default function PacedMatrix({ test, onComplete, onCancel, layoutVariant, isDarkMode, toggleTheme }: PacedMatrixProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [responses, setResponses] = useState<UserResponseLog[]>([]);
  const [activeTab, setActiveTab] = useState<"brief" | "roles" | "risk">("brief");
  const [isTypingFeedback, setIsTypingFeedback] = useState(false);
  const [showFeedbackMessage, setShowFeedbackMessage] = useState(false);

  // Time tracking for analytical speed logs
  const scenarioStartTimeRef = useRef<number>(Date.now());
  const chatBottomRef = useRef<HTMLDivElement>(null);

  const scenario: SJTScenario = test.scenarios[currentIndex];

  // Start timing when scenario changes
  useEffect(() => {
    scenarioStartTimeRef.current = Date.now();
    setSelectedOptionId(null);
    setHasSubmitted(false);
    setShowFeedbackMessage(false);
    setIsTypingFeedback(false);
    setActiveTab("brief");
  }, [currentIndex]);

  // Auto-scroll to bottom of chat when new messages appear
  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [hasSubmitted, isTypingFeedback, showFeedbackMessage]);

  const handleOptionSelect = (optionId: string) => {
    if (hasSubmitted) return;
    setSelectedOptionId(optionId);
  };

  const handleSubmitAnswer = () => {
    if (!selectedOptionId || hasSubmitted) return;

    const timeSpent = Date.now() - scenarioStartTimeRef.current;
    const selectedOption = scenario.options.find(opt => opt.id === selectedOptionId)!;

    const newResponse: UserResponseLog = {
      scenarioId: scenario.id,
      optionId: selectedOptionId,
      score: selectedOption.score,
      trait: selectedOption.trait,
      timestamp: timeSpent,
    };

    setResponses(prev => [...prev, newResponse]);
    setHasSubmitted(true);
    setIsTypingFeedback(true);

    // Simulate typing feedback in chat
    setTimeout(() => {
      setIsTypingFeedback(false);
      setShowFeedbackMessage(true);
    }, 1200);
  };

  const handleNext = () => {
    if (currentIndex + 1 < test.scenarios.length) {
      setCurrentIndex(prev => prev + 1);
    } else {
      // Calculate final results
      const totalScore = responses.reduce((acc, curr) => acc + curr.score, 0);
      const maxScore = test.scenarios.length * 10;
      
      onComplete({
        testId: test.id,
        testTitle: test.title,
        totalScore,
        maxScore,
        responses,
        completedAt: new Date().toLocaleString(),
      });
    }
  };

  const selectedOptionDetails = scenario.options.find(opt => opt.id === selectedOptionId);

  // Helper for scoring badge styles
  const getScoreBadge = (score: number) => {
    if (score >= 9) return { text: "Highly Effective", bg: "bg-emerald-50 text-emerald-700 border-emerald-200" };
    if (score >= 7) return { text: "Moderately Effective", bg: "bg-blue-50 text-blue-700 border-blue-200" };
    if (score >= 4) return { text: "Partially Effective", bg: "bg-amber-50 text-amber-700 border-amber-200" };
    return { text: "Ineffective", bg: "bg-rose-50 text-rose-700 border-rose-200" };
  };

  return (
    <div id="paced-matrix-root" className={`flex flex-col h-screen transition-colors duration-200 ${isDarkMode ? "bg-slate-900 text-slate-100" : "bg-slate-50 text-slate-900"} font-sans overflow-hidden`}>
      {/* Workspace top navigation bar */}
      <header id="sjt-header" className={`flex items-center justify-between px-6 py-3 transition-colors duration-200 ${isDarkMode ? "bg-slate-950 border-b border-slate-850" : "bg-white border-b border-slate-200"} shrink-0`}>
        <div className="flex items-center space-x-3">
          <button 
            id="sjt-back-btn"
            onClick={onCancel}
            className={`p-1.5 rounded transition-colors ${isDarkMode ? "bg-slate-800 hover:bg-slate-700 text-slate-300" : "bg-slate-100 hover:bg-slate-200 text-slate-700"}`}
            title="Return to Selection"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className={`h-4 w-px ${isDarkMode ? "bg-slate-800" : "bg-slate-200"}`}></div>
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse"></span>
            <span className={`font-mono text-xs ${isDarkMode ? "text-slate-400" : "text-slate-600"} font-semibold uppercase tracking-wider`}>
              Workplace Situational Judgment Evaluation
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-4 md:space-x-6">
          <button
            onClick={toggleTheme}
            className={`p-1.5 rounded transition-colors ${isDarkMode ? "bg-slate-900 hover:bg-slate-800 text-yellow-400" : "bg-slate-100 hover:bg-slate-200 text-slate-600"}`}
            title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {isDarkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>
          <div className={`h-4 w-px ${isDarkMode ? "bg-slate-800" : "bg-slate-200"}`}></div>
          <div className={`flex items-center space-x-2 font-mono text-xs ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
            <Clock className="w-3.5 h-3.5 text-indigo-400" />
            <span>Scenario {currentIndex + 1} of {test.scenarios.length}</span>
          </div>
          <div className={`h-4 w-px hidden sm:block ${isDarkMode ? "bg-slate-800" : "bg-slate-200"}`}></div>
          <div className={`w-28 rounded-full h-2 overflow-hidden hidden sm:block ${isDarkMode ? "bg-slate-800" : "bg-slate-250"}`}>
            <div 
              className="bg-indigo-500 h-full transition-all duration-300"
              style={{ width: `${((currentIndex + (hasSubmitted ? 1 : 0)) / test.scenarios.length) * 100}%` }}
            ></div>
          </div>
        </div>
      </header>

      {/* Main Slack-style dual layout */}
      <div id="sjt-split-layout" className="flex flex-1 overflow-hidden">
        
        {/* Slack-style Left Sidebar (Workspace Directory) */}
        <aside id="sjt-sidebar" className={`hidden md:flex flex-col w-64 transition-colors duration-200 ${isDarkMode ? "bg-slate-950 border-r border-slate-800" : "bg-slate-100 border-r border-slate-200"} shrink-0`}>
          {/* Workspace info */}
          <div className={`p-4 border-b ${isDarkMode ? "border-slate-900" : "border-slate-200"}`}>
            <h3 className={`font-semibold text-sm tracking-tight flex items-center space-x-2 ${isDarkMode ? "text-slate-200" : "text-slate-850"}`}>
              <Briefcase className="w-4 h-4 text-indigo-500" />
              <span>Evaluation Sandbox</span>
            </h3>
            <span className={`text-xs font-mono ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>active-user@company.corp</span>
          </div>

          {/* Scenario / Channel Navigation list */}
          <div className="flex-1 overflow-y-auto p-3 space-y-4">
            <div>
              <div className={`px-2 py-1 text-xs font-semibold uppercase tracking-wider font-mono ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
                Active Evaluation
              </div>
              <ul className="mt-1 space-y-1">
                {test.scenarios.map((sc, index) => {
                  const isActive = index === currentIndex;
                  const isCompleted = index < currentIndex || (index === currentIndex && hasSubmitted);
                  
                  return (
                    <li key={sc.id}>
                      <button
                        onClick={() => {
                          if (index < currentIndex || isCompleted) {
                            setCurrentIndex(index);
                          }
                        }}
                        disabled={!isCompleted && index > currentIndex}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded text-xs transition-colors text-left cursor-pointer ${
                          isActive 
                            ? isDarkMode 
                              ? "bg-slate-800 text-slate-100 font-medium" 
                              : "bg-indigo-50 text-indigo-950 font-bold"
                            : index > currentIndex
                              ? isDarkMode ? "text-slate-750 cursor-not-allowed" : "text-slate-300 cursor-not-allowed"
                              : isDarkMode ? "text-slate-400 hover:bg-slate-900" : "text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        <div className="flex items-center space-x-2 truncate">
                          <Hash className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-indigo-500' : isDarkMode ? 'text-slate-600' : 'text-slate-400'}`} />
                          <span className="truncate">{sc.title}</span>
                        </div>
                        {isCompleted && (
                          <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono border shrink-0 ml-1 ${isDarkMode ? "bg-slate-800 text-slate-400 border-slate-700" : "bg-slate-200 text-slate-600 border-slate-300"}`}>
                            Done
                          </span>
                        )}
                        {!isCompleted && isActive && (
                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0 ml-1 animate-pulse"></span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div>
              <div className={`px-2 py-1 text-xs font-semibold uppercase tracking-wider font-mono ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
                Direct Messages
              </div>
              <ul className={`mt-1 space-y-1 text-xs ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
                <li className="px-3 py-1.5 flex items-center space-x-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                  <span className="text-slate-400 dark:text-slate-500">Corporate Compliance</span>
                </li>
                <li className="px-3 py-1.5 flex items-center space-x-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                  <span className="text-slate-400 dark:text-slate-500">Audit SLA Monitor</span>
                </li>
              </ul>
            </div>
          </div>
          <div className={`p-3 border-t font-mono text-[10px] space-y-1 transition-colors duration-200 ${isDarkMode ? "bg-slate-950 border-slate-900 text-slate-500" : "bg-slate-100 border-slate-200 text-slate-500"}`}>
            <div>EVALUATION ID: {test.id}</div>
            <div>STATUS: LOCKED</div>
          </div>
        </aside>

        {/* The Split Pane Center Content */}
        <main id="sjt-workspace" className={`flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden transition-colors duration-200 ${isDarkMode ? "bg-slate-900" : "bg-slate-100"}`}>
          
          {/* LEFT SPLIT PANE: Messaging stream thread (Columns 7) */}
          <section id="sjt-left-pane" className={`col-span-1 lg:col-span-7 flex flex-col h-full border-r overflow-hidden transition-colors duration-200 ${isDarkMode ? "bg-slate-950 border-slate-800" : "bg-white border-slate-200"}`}>
            {/* Channel Header bar */}
            <div className={`px-6 py-4 border-b flex items-center justify-between transition-colors duration-200 ${isDarkMode ? "bg-slate-950 border-slate-900" : "bg-white border-slate-200"}`}>
              <div className="flex items-center space-x-2">
                <Hash className="w-5 h-5 text-indigo-500" />
                <div>
                  <h2 className={`font-semibold text-sm leading-none ${isDarkMode ? "text-slate-200" : "text-slate-850"}`}>{scenario.channel}</h2>
                  <span className={`text-xs ${isDarkMode ? "text-slate-500" : "text-slate-500"}`}>Situational dispute resolution sandbox</span>
                </div>
              </div>
              <span className={`text-xs font-mono px-2 py-0.5 rounded border transition-colors duration-200 ${isDarkMode ? "text-slate-400 bg-slate-900 border-slate-800" : "text-slate-600 bg-slate-105 border-slate-200"}`}>
                {scenario.category}
              </span>
            </div>

            {/* Message History Scroller */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              
              {/* Message 1: The Context Prompt from Manager */}
              <div className="flex items-start space-x-3 text-sm">
                <div className={`w-9 h-9 rounded flex-shrink-0 flex items-center justify-center font-bold text-sm ${scenario.senderAvatar}`}>
                  {scenario.senderName.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="space-y-1.5 max-w-[85%]">
                  <div className="flex items-baseline space-x-2">
                    <span className={`font-semibold ${isDarkMode ? "text-slate-200" : "text-slate-800"}`}>{scenario.senderName}</span>
                    <span className={`text-[10px] font-mono ${isDarkMode ? "text-slate-500" : "text-slate-550"}`}>{scenario.senderRole}</span>
                    <span className={`text-[10px] ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>{scenario.timestamp}</span>
                  </div>
                  <div className={`p-3 rounded border text-sm leading-relaxed font-sans whitespace-pre-line transition-all duration-200 ${isDarkMode ? "bg-slate-900/60 border-slate-800/80 text-slate-300" : "bg-slate-50 border-slate-200 text-slate-700 shadow-sm"}`}>
                    {scenario.messageText}
                  </div>
                </div>
              </div>

              {/* Message 2: Your Sent Reply (rendered on submission) */}
              {hasSubmitted && selectedOptionDetails && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-start space-x-3 text-sm justify-end"
                >
                  <div className="space-y-1.5 max-w-[85%] text-right order-1">
                    <div className="flex items-baseline space-x-2 justify-end">
                      <span className={`text-[10px] ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>Just now</span>
                      <span className="font-semibold text-indigo-500">You (Candidate)</span>
                    </div>
                    <div className={`p-3 text-left rounded border leading-relaxed font-sans transition-all duration-200 ${isDarkMode ? "bg-indigo-950/40 text-slate-200 border-indigo-800/40" : "bg-indigo-50 text-indigo-950 border-indigo-250 shadow-sm"}`}>
                      {selectedOptionDetails.text}
                    </div>
                  </div>
                  <div className="w-9 h-9 rounded bg-indigo-600 text-white flex-shrink-0 flex items-center justify-center font-bold text-sm order-2">
                    YOU
                  </div>
                </motion.div>
              )}

              {/* Message 3: Typing Indicator */}
              {isTypingFeedback && (
                <div className="flex items-start space-x-3 text-sm">
                  <div className={`w-9 h-9 rounded flex-shrink-0 flex items-center justify-center font-bold text-sm ${scenario.senderAvatar}`}>
                    {scenario.senderName.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-baseline space-x-2">
                      <span className={`font-semibold ${isDarkMode ? "text-slate-200" : "text-slate-800"}`}>{scenario.senderName}</span>
                      <span className={`text-[10px] ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>typing...</span>
                    </div>
                    <div className={`flex items-center space-x-1.5 p-3 rounded border w-16 transition-colors duration-200 ${isDarkMode ? "bg-slate-900 border-slate-800" : "bg-slate-50 border-slate-200"}`}>
                      <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                      <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                      <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                    </div>
                  </div>
                </div>
              )}

              {/* Message 4: The Manager's Feedback Reply */}
              {showFeedbackMessage && selectedOptionDetails && (
                <motion.div 
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-start space-x-3 text-sm"
                >
                  <div className={`w-9 h-9 rounded flex-shrink-0 flex items-center justify-center font-bold text-sm ${scenario.senderAvatar}`}>
                    {scenario.senderName.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div className="space-y-2 max-w-[85%]">
                    <div className="flex items-baseline space-x-2">
                      <span className={`font-semibold ${isDarkMode ? "text-slate-200" : "text-slate-800"}`}>{scenario.senderName}</span>
                      <span className={`text-[10px] font-mono ${isDarkMode ? "text-slate-500" : "text-slate-405"}`}>{scenario.senderRole}</span>
                      <span className={`text-[10px] ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>Just now</span>
                    </div>
                    
                    {/* Feedback block */}
                    <div className={`p-4 rounded border space-y-3 transition-colors duration-200 ${isDarkMode ? "bg-slate-900 border-slate-800" : "bg-slate-50 border-slate-200 shadow-sm"}`}>
                      <div className={`flex items-center justify-between border-b pb-2 flex-wrap gap-2 ${isDarkMode ? "border-slate-800" : "border-slate-200"}`}>
                        <div className="flex items-center space-x-2">
                          <Activity className="w-4 h-4 text-indigo-500" />
                          <span className={`text-xs font-mono ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>STRATEGY EVALUATION</span>
                        </div>
                        <div className={`text-xs px-2.5 py-0.5 rounded-full font-semibold border ${getScoreBadge(selectedOptionDetails.score).bg}`}>
                          {getScoreBadge(selectedOptionDetails.score).text} ({selectedOptionDetails.score}/10)
                        </div>
                      </div>

                      <p className={`leading-relaxed font-sans text-sm ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
                        {selectedOptionDetails.feedback}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              <div ref={chatBottomRef} />
            </div>

            {/* Chat bottom active reply bar layout */}
            <div className={`p-4 border-t flex items-center justify-between transition-colors duration-200 ${isDarkMode ? "bg-slate-950 border-slate-900" : "bg-white border-slate-200"}`}>
              <div className="flex-1 mr-4">
                {!selectedOptionId ? (
                  <div className={`text-xs font-mono italic ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
                    Select a response strategy from the right-hand board to reply...
                  </div>
                ) : !hasSubmitted ? (
                  <div className="text-xs text-indigo-500 font-semibold flex items-center space-x-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
                    <span>Ready to reply with selected response strategy</span>
                  </div>
                ) : (
                  <div className="text-xs text-emerald-600 font-semibold flex items-center space-x-1.5">
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>Response logged. Feedback review active.</span>
                  </div>
                )}
              </div>
              <div>
                {!hasSubmitted ? (
                  <button
                    onClick={handleSubmitAnswer}
                    disabled={!selectedOptionId}
                    className={`px-4 py-2 rounded text-xs font-mono flex items-center space-x-2 tracking-wide font-bold transition-all ${
                      selectedOptionId 
                        ? "bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-900/30 active:scale-95 cursor-pointer" 
                        : isDarkMode
                          ? "bg-slate-800 text-slate-500 cursor-not-allowed"
                          : "bg-slate-200 text-slate-400 cursor-not-allowed"
                    }`}
                  >
                    <span>SEND REPLY</span>
                    <Send className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    onClick={handleNext}
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-mono font-bold flex items-center space-x-2 tracking-wide transition-all active:scale-95 shadow-md shadow-emerald-950/40 cursor-pointer"
                  >
                    <span>
                      {currentIndex + 1 === test.scenarios.length ? "FINALIZE & SCORE" : "NEXT SCENARIO"}
                    </span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* RIGHT SPLIT PANE: Context details (tabs) & Action Response Board (Columns 5) */}
          <section id="sjt-right-pane" className={`col-span-1 lg:col-span-5 flex flex-col h-full overflow-hidden transition-colors duration-200 ${isDarkMode ? "bg-slate-900" : "bg-slate-50"}`}>
            
            {/* Header / Tabs */}
            <div className={`border-b shrink-0 flex transition-colors duration-200 ${isDarkMode ? "border-slate-800 bg-slate-900" : "border-slate-200 bg-slate-50"}`}>
              <button
                onClick={() => setActiveTab("brief")}
                className={`flex-1 px-4 py-3 text-xs font-mono font-semibold uppercase tracking-wider flex items-center justify-center space-x-2 border-b-2 transition-colors cursor-pointer ${
                  activeTab === "brief" 
                    ? "border-indigo-500 text-indigo-500 bg-slate-950/40" 
                    : isDarkMode
                      ? "border-transparent text-slate-500 hover:text-slate-300 hover:bg-slate-800/40"
                      : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100"
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Reference Brief</span>
              </button>
              <button
                onClick={() => setActiveTab("roles")}
                className={`flex-1 px-4 py-3 text-xs font-mono font-semibold uppercase tracking-wider flex items-center justify-center space-x-2 border-b-2 transition-colors cursor-pointer ${
                  activeTab === "roles" 
                    ? "border-indigo-500 text-indigo-500 bg-slate-950/40" 
                    : isDarkMode
                      ? "border-transparent text-slate-500 hover:text-slate-300 hover:bg-slate-800/40"
                      : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100"
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Impact Matrix</span>
              </button>
            </div>

            {/* Scrollable Context Panel */}
            <div className={`flex-1 overflow-y-auto p-5 space-y-5 border-b transition-colors duration-200 ${isDarkMode ? "bg-slate-900/60 border-slate-850" : "bg-slate-50 border-slate-200"}`}>
              <AnimatePresence mode="wait">
                {activeTab === "brief" ? (
                  <motion.div
                    key="brief-tab"
                    initial={{ opacity: 0, x: 5 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -5 }}
                    transition={{ duration: 0.15 }}
                    className="space-y-4 text-xs"
                  >
                    <div className={`p-4 rounded border transition-colors duration-200 ${isDarkMode ? "bg-slate-950/80 border-slate-800" : "bg-white border-slate-200 shadow-sm"}`}>
                      <h4 className="font-mono font-bold text-indigo-500 uppercase tracking-wide flex items-center space-x-1.5">
                        <FileText className="w-3.5 h-3.5 text-indigo-500" />
                        <span>Corporate Context File</span>
                      </h4>
                      <p className={`font-mono text-[10px] uppercase border-b pb-2 ${isDarkMode ? "text-slate-500 border-slate-900" : "text-slate-400 border-slate-100"}`}>
                        EVALUATION ID: {scenario.id} / CATEGORY: {scenario.category}
                      </p>
                      <div className={`space-y-3 whitespace-pre-line leading-relaxed font-sans pt-1 ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
                        {scenario.contextDetails}
                      </div>
                    </div>

                    <div className={`p-3.5 rounded leading-relaxed font-sans border ${isDarkMode ? "bg-yellow-950/10 border-yellow-900/30 text-yellow-200/95" : "bg-amber-50 border-amber-200 text-amber-900"}`}>
                      <div className={`flex items-center space-x-1.5 mb-1.5 font-semibold ${isDarkMode ? "text-yellow-400" : "text-amber-800"}`}>
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>Tactical Rulebook</span>
                      </div>
                      An effective response must demonstrate corporate maturity, risk reduction, strategic communication, and rapid execution. Carefully read how each stakeholder will be affected before choosing a path.
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="roles-tab"
                    initial={{ opacity: 0, x: 5 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -5 }}
                    transition={{ duration: 0.15 }}
                    className="space-y-4 text-xs"
                  >
                    <div className={`p-4 rounded border space-y-3 transition-colors duration-200 ${isDarkMode ? "bg-slate-950/80 border-slate-800" : "bg-white border-slate-200 shadow-sm"}`}>
                      <h4 className="font-mono font-bold text-emerald-500 uppercase tracking-wide flex items-center space-x-1.5">
                        <ShieldAlert className="w-3.5 h-3.5 text-emerald-500" />
                        <span>Key Stakeholder Impact Analysis</span>
                      </h4>
                      <p className={`leading-relaxed font-sans ${isDarkMode ? "text-slate-400" : "text-slate-650"}`}>
                        Your decisions directly shape performance, relationships, and risk indexes:
                      </p>
                      <div className="space-y-2.5 pt-1.5">
                        <div className={`p-2.5 border rounded flex items-start space-x-2 transition-colors duration-200 ${isDarkMode ? "bg-slate-900/80 border-slate-800/80" : "bg-slate-50 border-slate-200"}`}>
                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0"></span>
                          <div>
                            <span className={`font-semibold block ${isDarkMode ? "text-slate-300" : "text-slate-800"}`}>Deliverables Speed</span>
                            <span className={`text-[11px] ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>Can you resolve the issue before milestones or targets fail completely?</span>
                          </div>
                        </div>
                        <div className={`p-2.5 border rounded flex items-start space-x-2 transition-colors duration-200 ${isDarkMode ? "bg-slate-900/80 border-slate-800/80" : "bg-slate-50 border-slate-200"}`}>
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0"></span>
                          <div>
                            <span className={`font-semibold block ${isDarkMode ? "text-slate-300" : "text-slate-800"}`}>Team Trust & Alignment</span>
                            <span className={`text-[11px] ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>Do your actions nurture open collaboration, or create defensive silos?</span>
                          </div>
                        </div>
                        <div className={`p-2.5 border rounded flex items-start space-x-2 transition-colors duration-200 ${isDarkMode ? "bg-slate-900/80 border-slate-800/80" : "bg-slate-50 border-slate-200"}`}>
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0"></span>
                          <div>
                            <span className={`font-semibold block ${isDarkMode ? "text-slate-300" : "text-slate-800"}`}>Audit & Regulatory Compliance</span>
                            <span className={`text-[11px] ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>Falsifications or compliance shortcuts trigger permanent corporate legal bans.</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Action Response Board: Present response options as clickable reply blocks */}
            <div className={`p-5 shrink-0 border-t flex flex-col space-y-3 transition-colors duration-200 ${isDarkMode ? "bg-slate-950 border-slate-850" : "bg-white border-slate-200"}`}>
              <h3 className={`text-xs font-mono font-bold uppercase tracking-wider flex items-center space-x-2 ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                <MessageSquare className="w-4 h-4 text-indigo-550" />
                <span>Actionable Response Options</span>
              </h3>
              
              <div id="paced-reply-blocks" className="grid grid-cols-1 gap-2.5">
                {scenario.options.map((opt, oIdx) => {
                  const isSelected = selectedOptionId === opt.id;
                  
                  return (
                    <button
                      key={opt.id}
                      onClick={() => handleOptionSelect(opt.id)}
                      disabled={hasSubmitted}
                      className={`w-full text-left p-3.5 rounded-lg border text-xs transition-all relative overflow-hidden flex items-start space-x-3 group cursor-pointer ${
                        hasSubmitted
                          ? isSelected
                            ? opt.score >= 8
                              ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-800 dark:bg-emerald-950/20 dark:border-emerald-500/50 dark:text-slate-200"
                              : opt.score >= 5
                                ? "bg-amber-500/10 border-amber-500/40 text-amber-800 dark:bg-amber-950/20 dark:border-amber-500/50 dark:text-slate-200"
                                : "bg-rose-500/10 border-rose-500/40 text-rose-850 dark:bg-rose-950/20 dark:border-rose-500/50 dark:text-slate-200"
                            : isDarkMode
                              ? "opacity-40 border-slate-850 text-slate-500 cursor-default"
                              : "opacity-40 border-slate-100 text-slate-400 cursor-default"
                          : isSelected
                            ? isDarkMode
                              ? "bg-indigo-950/40 border-indigo-500 text-indigo-200 ring-1 ring-indigo-500"
                              : "bg-indigo-50/80 border-indigo-500 text-indigo-950 ring-1 ring-indigo-500 shadow-sm"
                            : isDarkMode
                              ? "bg-slate-900/90 border-slate-800 text-slate-300 hover:bg-slate-800/80 hover:border-slate-700 active:scale-[0.99]"
                              : "bg-slate-50 border-slate-200 text-slate-750 hover:bg-slate-100 hover:border-slate-300 active:scale-[0.99] shadow-sm"
                      }`}
                    >
                      {/* Interactive option indicator circle */}
                      <span className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 font-mono text-[10px] font-bold mt-0.5 transition-colors ${
                        isSelected 
                          ? "bg-indigo-600 border-indigo-500 text-white font-bold" 
                          : isDarkMode
                            ? "border-slate-700 text-slate-500 group-hover:border-slate-500 group-hover:text-slate-300"
                            : "border-slate-300 text-slate-400 group-hover:border-slate-400 group-hover:text-slate-600"
                      }`}>
                        {String.fromCharCode(65 + oIdx)}
                      </span>
                      
                      <div className="flex-1 space-y-1">
                        <p className="leading-relaxed leading-normal font-sans">
                          {opt.text}
                        </p>
                        {!hasSubmitted && isSelected && (
                          <div className="text-[10px] font-mono text-indigo-500 font-bold uppercase tracking-wider pt-1 animate-pulse">
                            Selected Option • Click 'Send Reply' to commit
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

          </section>
        </main>
      </div>
    </div>
  );
}
