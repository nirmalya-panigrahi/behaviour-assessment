import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { SJTTest, TestResult, UserResponseLog, BVAValue } from "../types";
import { BVA_VALUES_DICTIONARY } from "../data/bvaValues";
import { SVQ_DIMENSIONS, SVQ_STATEMENTS } from "../data/svqData";
import { MERCER_DIMENSIONS } from "../data/mercerData";
import { EQ_DIMENSIONS, EQ_STATEMENTS } from "../data/eqData";
import { PXT_DIMENSIONS, PXT_ITEMS } from "../data/pxtData";
import { CWB_DIMENSIONS } from "../data/cwbData";
import { REID_DIMENSIONS } from "../data/reidData";
import { 
  Award, 
  BookOpen, 
  Briefcase, 
  ChevronRight, 
  Clock, 
  Cpu, 
  Flame, 
  HelpCircle, 
  History, 
  BarChart2, 
  Play, 
  RotateCcw, 
  ShieldAlert, 
  Sparkles, 
  TrendingUp, 
  Trash2,
  CheckCircle,
  Clock3,
  AwardIcon,
  AlertCircle,
  Heart,
  Star,
  Layers,
  ShieldCheck,
  Compass,
  Sliders,
  Dribbble,
  BookOpenCheck,
  Sun,
  Moon,
  Lightbulb,
  Zap,
  Shield,
  Eye,
  Brain,
  Activity,
  ArrowLeft,
  Plus,
  Minus,
  Check,
  XCircle,
  Crosshair
} from "lucide-react";

interface SJTDashboardProps {
  tests: SJTTest[];
  onSelectTest: (test: SJTTest) => void;
  activeResult: TestResult | null;
  onClearActiveResult: () => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
}

export default function SJTDashboard({ 
  tests, 
  onSelectTest, 
  activeResult, 
  onClearActiveResult,
  isDarkMode,
  toggleTheme 
}: SJTDashboardProps) {
  const [history, setHistory] = useState<TestResult[]>([]);
  const [selectedHistoryResult, setSelectedHistoryResult] = useState<TestResult | null>(null);

  // Load history from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("sjt_assessment_history");
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, [activeResult]);

  // Save history helper
  const saveHistory = (newHistory: TestResult[]) => {
    setHistory(newHistory);
    localStorage.setItem("sjt_assessment_history", JSON.stringify(newHistory));
  };

  // Add a completed test to history if it's active and not already there
  useEffect(() => {
    if (activeResult) {
      const filtered = history.filter(h => h.testId !== activeResult.testId);
      const updated = [activeResult, ...filtered];
      saveHistory(updated);
    }
  }, [activeResult]);

  const handleClearHistory = () => {
    if (window.confirm("Are you sure you want to clear all your assessment history?")) {
      saveHistory([]);
      setSelectedHistoryResult(null);
    }
  };

  const handleResetModule = (testId: string) => {
    if (window.confirm("Are you sure you want to reset this module's evaluation? Your previous score and profile will be cleared, allowing you to retake the test afresh.")) {
      const updated = history.filter(h => h.testId !== testId);
      saveHistory(updated);
      if (selectedHistoryResult?.testId === testId) {
        setSelectedHistoryResult(null);
      }
    }
  };

  // Compute stats across history
  const totalTestsTaken = history.length;
  const standardTests = history.filter(h => h.maxScore > 0 && h.testId !== "bva-attitudes-behave" && h.testId !== "svq-attitudes-behave" && h.testId !== "mercer-attitudes-behave");
  const averagePercentage = standardTests.length > 0
    ? Math.round(standardTests.reduce((acc, curr) => acc + (curr.totalScore / curr.maxScore), 0) / standardTests.length * 100)
    : 0;

  // Compute trait summary
  const getTraitStrengths = (results: TestResult[]) => {
    const traitScores: Record<string, { total: number; count: number }> = {};
    results.forEach(res => {
      res.responses.forEach(resp => {
        if (!traitScores[resp.trait]) {
          traitScores[resp.trait] = { total: 0, count: 0 };
        }
        traitScores[resp.trait].total += resp.score;
        traitScores[resp.trait].count += 1;
      });
    });

    const calculated = Object.entries(traitScores).map(([name, data]) => ({
      name,
      avg: Math.round((data.total / (data.count * 10)) * 100),
      count: data.count
    }));

    return calculated.sort((a, b) => b.avg - a.avg);
  };

  const traitStrengths = getTraitStrengths(history);
  const dominantTrait = traitStrengths.length > 0 ? traitStrengths[0] : null;

  // Comprehensive Profiling Logic (no AI - deterministic synthesis of assessment results)
  const getComprehensiveProfile = () => {
    const bvaItem = history.find(h => h.testId === "bva-attitudes-behave");
    const svqItem = history.find(h => h.testId === "svq-attitudes-behave");
    const mercerItem = history.find(h => h.testId === "mercer-attitudes-behave");
    const sjtItem = history.find(h => h.testId === "sjt-attitudes-behave");
    const eqItem = history.find(h => h.testId === "eq-attitudes-behave");
    const msceitItem = history.find(h => h.testId === "msceit-attitudes-behave");
    const pecItem = history.find(h => h.testId === "pec-attitudes-behave");
    const ppaItem = history.find(h => h.testId === "ppa-attitudes-behave");

    let bvaCategory = "";
    let bvaCategoryDesc = "";
    let coreValWords: string[] = [];
    let coreList: BVAValue[] = [];
    if (bvaItem && bvaItem.bvaResult) {
      coreList = bvaItem.bvaResult.coreValues.map(id => BVA_VALUES_DICTIONARY.find(v => v.id === id)).filter(Boolean) as BVAValue[];
      coreValWords = coreList.map(v => v.word);
      const categoryCounts: Record<string, number> = {};
      coreList.forEach(v => {
        categoryCounts[v.category] = (categoryCounts[v.category] || 0) + 1;
      });
      let maxCount = 0;
      let primaryCat = "Balanced";
      Object.entries(categoryCounts).forEach(([cat, count]) => {
        if (count > maxCount) {
          maxCount = count;
          primaryCat = cat;
        }
      });
      bvaCategory = primaryCat;
      const bvaDescs: Record<string, string> = {
        Survival: "stability, risk control, and reliable delivery guidelines",
        Relational: "high trust, empathy-driven community building and team alignment",
        Achievement: "results execution, high-performance metrics, and expert-level craftsmanship",
        Evolution: "agile innovation, constant adaptation, and creative solutions",
        Alignment: "synergistic transparency, system-wide integrity, and mission-led consensus",
        Purpose: "principled leadership, ethical vision, and sustainable long-term value"
      };
      bvaCategoryDesc = bvaDescs[primaryCat] || "versatile professional alignment";
    }

    let svqHighestDim = "";
    let svqHighestDimLabel = "";
    let svqHighestDimDesc = "";
    if (svqItem && svqItem.svqResult) {
      const scores = svqItem.svqResult.dimensionScores;
      let maxDimId = "";
      let maxScore = -999;
      Object.entries(scores).forEach(([dimId, score]) => {
        const numScore = score as number;
        if (numScore > maxScore) {
          maxScore = numScore;
          maxDimId = dimId;
        }
      });
      const labels: Record<string, string> = {
        self_direction: "Self-Direction (Intellectual Autonomy)",
        stimulation: "Stimulation (Excitement & Challenge)",
        hedonism: "Hedonism (Fulfillment & Morale)",
        achievement: "Achievement (Demonstrating Competence)",
        power: "Power (Strategic Executive Influence)",
        security: "Security (Mitigating Systems Risk)",
        conformity: "Conformity (Operational Harmony)",
        tradition: "Tradition (Proven Methodologies)",
        benevolence: "Benevolence (Team Support & Caring)",
        universalism: "Universalism (Equity & Sustainability)"
      };
      const descs: Record<string, string> = {
        self_direction: "highly values intellectual autonomy, continuous learning, and thinking outside conventional boxes",
        stimulation: "thrives on excitement, novelty, fast turnaround cycles, and challenging tech problems",
        hedonism: "prioritizes personal fulfillment, positive team morale, and sustainable work-life integration",
        achievement: "is driven by deep competence, performance benchmarks, and high delivery standards",
        power: "focuses on executive influence, project resource orchestration, and system controls",
        security: "values risk avoidance, predictable guardrails, and structural robustness",
        conformity: "strives for organizational harmony, compliance with guidelines, and group cohesion",
        tradition: "prefers time-tested methodologies, stable structures, and institutional wisdom",
        benevolence: "acts as a supportive peer, fostering team trust and psychological safety",
        universalism: "seeks broad equity, long-term sustainability, and inclusive product vision"
      };
      svqHighestDim = maxDimId;
      svqHighestDimLabel = labels[maxDimId] || maxDimId;
      svqHighestDimDesc = descs[maxDimId] || "personal motivational growth";
    }

    let mercerStyle = "";
    let mercerStyleDesc = "";
    if (mercerItem && mercerItem.mercerResult) {
      const scores = mercerItem.mercerResult.dimensionScores;
      let leanLeftCount = 0;
      let leanRightCount = 0;
      let balancedCount = 0;
      Object.values(scores).forEach((score) => {
        const numScore = score as number;
        if (numScore < 3) leanLeftCount++;
        else if (numScore > 3) leanRightCount++;
        else balancedCount++;
      });
      if (leanRightCount > leanLeftCount) {
        mercerStyle = "Structured Process Execution";
        mercerStyleDesc = "standardized guidelines, clear hierarchy, and domain specialization";
      } else if (balancedCount >= 5) {
        mercerStyle = "Balanced Hybrid Operator";
        mercerStyleDesc = "highly adaptive workflows, balancing individual focus with collaborative consensus";
      } else {
        mercerStyle = "Sovereign Generalist Adaptability";
        mercerStyleDesc = "high agency, fluid task horizons, and rapid experimental iterations";
      }
    }

    let eqHighestDim = "";
    let eqHighestDimLabel = "";
    let eqHighestDimDesc = "";
    if (eqItem && eqItem.eqResult) {
      const scores = eqItem.eqResult.dimensionScores;
      let maxDimId = "";
      let maxScore = -999;
      Object.entries(scores).forEach(([dimId, score]) => {
        const numScore = score as number;
        if (numScore > maxScore) {
          maxScore = numScore;
          maxDimId = dimId;
        }
      });
      const labels: Record<string, string> = {
        empathy: "Empathy",
        stress_tolerance: "Stress Tolerance",
        emotional_awareness: "Emotional Self-Awareness"
      };
      const descs: Record<string, string> = {
        empathy: "deep situational empathy and highly supportive professional connections",
        stress_tolerance: "exceptional resilience, composure, and emotional control under crisis",
        emotional_awareness: "profound emotional self-awareness and mindful impact navigation"
      };
      eqHighestDim = maxDimId;
      eqHighestDimLabel = labels[maxDimId] || maxDimId;
      eqHighestDimDesc = descs[maxDimId] || "mindful self-regulation";
    }

    let pecHighestDimLabel = "";
    let pecHighestDimDesc = "";
    if (pecItem && pecItem.pecResult) {
      const scores = pecItem.pecResult.dimensionScores;
      let maxDimId = "intrapersonal_regulation";
      if ((scores.interpersonal_empathy || 0) > (scores.intrapersonal_regulation || 0)) {
        maxDimId = "interpersonal_empathy";
      }
      const labels: Record<string, string> = {
        intrapersonal_regulation: "Intrapersonal Emotional Regulation",
        interpersonal_empathy: "Interpersonal Empathy State"
      };
      const descs: Record<string, string> = {
        intrapersonal_regulation: "deep personal emotional mastery, focus, and cognitive reframing",
        interpersonal_empathy: "excellent situational empathy, active presence, and support for teammates"
      };
      pecHighestDimLabel = labels[maxDimId] || maxDimId;
      pecHighestDimDesc = descs[maxDimId] || "empathetic states";
    }

    let ppaHighestDimLabel = "";
    let ppaHighestDimDesc = "";
    if (ppaItem && ppaItem.ppaResult) {
      const scores = ppaItem.ppaResult.dimensionScores;
      let maxDimId: "D" | "I" | "S" | "C" = "D";
      let maxDiff = scores.D.difference;
      
      (["I", "S", "C"] as const).forEach(dim => {
        if (scores[dim].difference > maxDiff) {
          maxDiff = scores[dim].difference;
          maxDimId = dim;
        }
      });
      
      const labels: Record<string, string> = {
        D: "Dominance (D)",
        I: "Influence (I)",
        S: "Steadiness (S)",
        C: "Compliance (C)"
      };
      
      const descs: Record<string, string> = {
        D: "assertive, direct, competitive action, and a focus on overcoming obstacles",
        I: "inspiring verbal articulation, warm social connections, and active persuasion",
        S: "stable, calm, patient support, consistent pacing, and team harmony",
        C: "analytical precision, rigorous adherence to rules, and meticulous quality"
      };
      
      ppaHighestDimLabel = labels[maxDimId];
      ppaHighestDimDesc = descs[maxDimId];
    }

    let sjtTrait = "";
    let sjtScorePct = 0;
    if (sjtItem) {
      sjtScorePct = Math.round((sjtItem.totalScore / sjtItem.maxScore) * 100);
      const sjtStrengths = getTraitStrengths([sjtItem]);
      if (sjtStrengths.length > 0) {
        sjtTrait = sjtStrengths[0].name;
      }
    }

    // Determine overall personality archetype
    let title = "Exploratory Candidate";
    let sub = "Modules pending. Complete tests to build your comprehensive profile.";
    let description = "Take assessments to unlock a multidimensional analysis of your decision judgment, core values, motivational drivers, and workplace culture style.";

    const completedCount = [bvaItem, svqItem, mercerItem, sjtItem, eqItem, msceitItem, pecItem, ppaItem].filter(Boolean).length;

    if (completedCount === 1) {
      if (sjtItem) {
        title = "Pragmatic Tactician";
        sub = `Primary style: ${sjtTrait || "Strategic Decision Maker"}`;
        description = `Your tactical Situational Judgement result shows you excel in ${sjtTrait || "problem solving"} under operational scenarios. Complete values or emotional intelligence assessments to see what core beliefs guide these decisions.`;
      } else if (bvaItem) {
        title = "Values-Oriented Professional";
        sub = `Core focus: ${bvaCategory || "Personal Growth"}`;
        description = `You have strong professional anchor points prioritizing ${bvaCategoryDesc || "core principles"}. Complete the Situational Judgement test to see how you execute these values in high-stakes crises.`;
      } else if (svqItem) {
        title = "Driven Self-Explorer";
        sub = `Motivator: ${svqHighestDimLabel}`;
        description = `Your motivational survey indicates that you ${svqHighestDimDesc || "seek continuous growth"}. Take the Mercer Culture assessment to discover which working environment allows you to maximize this potential.`;
      } else if (mercerItem) {
        title = "Cultural Specialist";
        sub = `Operating preference: ${mercerStyle}`;
        description = `Your cultural compatibility leans towards ${mercerStyleDesc || "unique operating preferences"}. Take standard leadership judgment scenarios to see how you handle team friction within this structure.`;
      } else if (eqItem) {
        title = "Mindful Emotionologist";
        sub = `Competency focus: ${eqHighestDimLabel}`;
        description = `Your emotional intelligence competency profile shows you lead with ${eqHighestDimDesc || "exceptional self-regulation"}. Take the Situational Judgement test to see how your empathy and resilience play out in team crisis management.`;
      } else if (msceitItem) {
        title = "Cognitive Emotional Analyst";
        sub = `EQ Consensus Match: ${msceitItem.totalScore}%`;
        description = `Your situational emotional intelligence capability shows you align closely with expert consensus when analyzing team dynamics and office tensions. Take the tactical Situational Judgement assessment next to see how you execute these insights under pressure.`;
      } else if (pecItem) {
        title = "Empathetic Emotionologist";
        sub = `Emotional state focus: ${pecHighestDimLabel}`;
        description = `Your Profile of Emotion (PEC) shows you lead with ${pecHighestDimDesc || "exceptional self-regulation"}. Complete the Situational Judgement assessment next to see how these attributes translate to tactical decision making under pressure.`;
      } else if (ppaItem) {
        title = "Behavioral Profile Specialist";
        sub = `Primary style: ${ppaHighestDimLabel}`;
        description = `Your Thomas International PPA profile shows that you excel with ${ppaHighestDimDesc || "unique behavioral drives"}. Take the Situational Judgement assessment to see how your personality traits adapt to high-pressure work scenarios.`;
      }
    } else if (completedCount >= 2) {
      const valuesCore = bvaCategory || (svqHighestDimLabel ? svqHighestDimLabel.split(" ")[0] : "");
      const executiveCore = sjtTrait ? sjtTrait.split(" ")[0] : (mercerStyle ? mercerStyle.split(" ")[0] : "Strategic");
      const eqCore = eqHighestDimLabel ? eqHighestDimLabel.split(" ")[0] : (pecHighestDimLabel ? pecHighestDimLabel.split(" ")[0] : (ppaHighestDimLabel ? ppaHighestDimLabel.split(" ")[0] : ""));

      if (completedCount === 2) {
        title = `${valuesCore || eqCore || "Principled"} ${executiveCore || "Consultant"}`;
        sub = "Evolving Multidimensional Profile";
        description = "Your professional portrait is taking shape. ";
        if (sjtItem) description += `You demonstrate strong judgment in **${sjtTrait}**. `;
        if (bvaItem) description += `These tactical choices are driven by **${bvaCategory}** values. `;
        if (svqItem) description += `Your highest motivator is **${svqHighestDimLabel}**. `;
        if (mercerItem) description += `You collaborate best under **${mercerStyle}** patterns. `;
        if (eqItem) description += `Your emotional anchor is **${eqHighestDimLabel}** (**${eqHighestDimDesc}**). `;
        if (pecItem) description += `Your Profile of Emotion (PEC) highlights **${pecHighestDimLabel}**. `;
        if (msceitItem) description += `You score **${msceitItem.totalScore}%** consensus match on emotional ability. `;
        if (ppaItem) description += `Your Thomas International PPA reflects a primary drive of **${ppaHighestDimLabel}** (**${ppaHighestDimDesc}**). `;
      } else if (completedCount === 3) {
        title = `${valuesCore || eqCore || "Dynamic"} ${executiveCore || "Architect"}`;
        sub = "High-Fidelity Candidate Summary";
        description = `Your profile represents a highly sophisticated mix. Under pressure, you apply **${sjtTrait || "deliberate action"}**. Your primary driver is **${svqHighestDimLabel || bvaCategory || "purposeful alignment"}** (${svqHighestDimDesc || bvaCategoryDesc}). `;
        if (eqItem) {
          description += `You handle professional friction using **${eqHighestDimLabel}** (**${eqHighestDimDesc}**). `;
        }
        if (pecItem) {
          description += `You regulate stress using **${pecHighestDimLabel}** (**${pecHighestDimDesc}**). `;
        }
        if (msceitItem) {
          description += `Your core EQ consensus rating is **${msceitItem.totalScore}%**. `;
        }
        if (ppaItem) {
          description += `You operate with a primary PPA drive of **${ppaHighestDimLabel}** (**${ppaHighestDimDesc}**). `;
        }
        description += `You thrive in setups configured for **${mercerStyle || "adaptive teamwork"}**.`;
      } else if (completedCount === 4) {
        title = `${valuesCore || eqCore || "Resilient"} ${executiveCore || "Catalyst"}`;
        sub = "Advanced Multidimensional Portrait";
        description = `You have completed most of your portfolio modules. You bring **${sjtTrait || "analytical judgment"}** to tactical challenges. This is supported by your exceptional emotional capacity in **${eqHighestDimLabel || "stress tolerance"}** (**${eqHighestDimDesc || "emotional composure"}**). Your personal motivator is **${svqHighestDimLabel || bvaCategory || "growth alignment"}** and you operate beautifully under **${mercerStyle || "balanced"}** structures.`;
        if (pecItem) {
          description += ` Additionally, your Profile of Emotion reflects strong emotional competence in **${pecHighestDimLabel}**.`;
        }
        if (msceitItem) {
          description += ` Additionally, your MSCEIT consensus alignment is outstanding at **${msceitItem.totalScore}%**.`;
        }
        if (ppaItem) {
          description += ` Additionally, your PPA profile highlights strong behavior drivers in **${ppaHighestDimLabel}**.`;
        }
      } else {
        title = `${bvaCategory || eqCore || "Evolved"} ${sjtTrait ? sjtTrait.split(" ")[0] : "Elite"} Archetype`;
        sub = "Unified Talent Blueprint";
        description = `You have completed all assessment modules. You demonstrate excellent tactical competence with a primary focus on **${sjtTrait}**. Your operational style is perfectly aligned with **${mercerStyle}** (${mercerStyleDesc}). These decisions are deeply anchored in **${bvaCategory}** values (${bvaCategoryDesc}), motivated by **${svqHighestDimLabel}**, and stabilized by **${eqHighestDimLabel || pecHighestDimLabel || "mindful awareness"}** (**${eqHighestDimDesc || pecHighestDimDesc}**).`;
        if (msceitItem) {
          description += ` Your cognitive emotional resolution aligns with **${msceitItem.totalScore}%** of expert consensus.`;
        }
        if (ppaItem) {
          description += ` Your PPA behavioral style indicates strong alignment in **${ppaHighestDimLabel}** (**${ppaHighestDimDesc}**).`;
        }
      }
    }

    return {
      title,
      sub,
      description,
      completedCount,
      bvaCategory,
      bvaCategoryDesc,
      coreValWords,
      coreList,
      svqHighestDimLabel,
      svqHighestDimDesc,
      mercerStyle,
      mercerStyleDesc,
      eqHighestDimLabel,
      eqHighestDimDesc,
      pecHighestDimLabel,
      pecHighestDimDesc,
      ppaHighestDimLabel,
      ppaHighestDimDesc,
      sjtTrait,
      sjtScorePct,
      bvaItem,
      svqItem,
      mercerItem,
      sjtItem,
      eqItem,
      msceitItem,
      pecItem,
      ppaItem
    };
  };

  const compProfile = getComprehensiveProfile();

  // Determine feedback evaluation text based on score
  const getFeedbackSummaryText = (percentage: number, traitName: string) => {
    if (percentage >= 85) {
      return {
        title: "Executive Director Alignment",
        desc: `Exceptional. You score in the top tier of tactical leadership. Your responses prioritize high compliance, elegant diplomatic compromises, and rapid project delivery. Your style heavily leans towards ${traitName || 'Structured Optimizations'}.`
      };
    }
    if (percentage >= 65) {
      return {
        title: "Adaptive Team Manager",
        desc: `Strong and balanced. You make highly professional choices that maintain project alignment and satisfy critical goals. Your primary steering trait is ${traitName || 'Collaborative Management'}. You can further optimize by taking firmer stances in ethical grey zones.`
      };
    }
    return {
      title: "Developing Coordinator",
      desc: `Room for strategic growth. You have a tendency to defer critical decisions or adopt hands-off conflict avoidance tactics. Focus on taking authoritative moderation steps, protecting product security, and avoiding high-risk compromises.`
    };
  };

  // Active view to render (if reviewing a result, prioritize that, else show main list)
  const currentReviewResult = selectedHistoryResult || activeResult;

  if (currentReviewResult && currentReviewResult.giuntiResult) {
    const { safetyScore, completedAt, averageLatencyMs, targetsSpawned, targetsTapped, targetsMissed, distractorsTapped, logs } = currentReviewResult.giuntiResult;

    const getGiuntiEventBadgeColor = (type: string) => {
      if (type === "hit") return "text-emerald-500 bg-emerald-500/10 border-emerald-500/20";
      if (type === "distractor_hit") return "text-rose-500 bg-rose-500/10 border-rose-500/20";
      return "text-slate-500 bg-slate-500/10 border-slate-500/20";
    };

    // Calculate dimensions
    const selectiveAttention = Math.max(15, Math.min(100, 100 - (distractorsTapped * 12)));
    const reactionVelocity = Math.max(15, Math.min(100, Math.round(100 - Math.max(0, (averageLatencyMs - 350) / 10))));
    const spatialAccuracy = Math.max(15, Math.min(100, targetsSpawned > 0 ? Math.round((targetsTapped / targetsSpawned) * 100) : 100));

    // Determine improvement advice
    let worstArea = "selective";
    if (reactionVelocity < selectiveAttention && reactionVelocity < spatialAccuracy) {
      worstArea = "reaction";
    } else if (spatialAccuracy < selectiveAttention && spatialAccuracy < reactionVelocity) {
      worstArea = "spatial";
    }

    const DEVIATION_COACHING: Record<string, { focus: string; title: string; desc: string }> = {
      selective: {
        focus: "SELECTIVE ATTENTION DECAY",
        title: "Distraction Minimization & Target Filtering",
        desc: "Your results indicate a higher rate of accidental distractor interactions. To improve selective attention, train in filtering out visual noise and delay rapid physical responses until high-value hazard circular elements are verified."
      },
      reaction: {
        focus: "REACTION LATENCY CLOCK SLOWDOWN",
        title: "Motor Reflex Optimization & Paced Responding",
        desc: "Your average touch latency represents potential delays when targets emerge. Focusing on sustained vigilance, reducing passive observation, and initiating clean responsive motor taps will lower latency times under active pressure."
      },
      spatial: {
        focus: "SPATIAL COORDINATION DRIFT",
        title: "Precision Targeting & Point Entry Accuracies",
        desc: "Your results highlight missed targets or empty coordinates. Calibrate touch precision and center on focal circular targets to reduce erratic blank-space inputs, maximizing accuracy quotients."
      }
    };

    const coaching = DEVIATION_COACHING[worstArea] || DEVIATION_COACHING.selective;

    return (
      <div id="giunti-results-review" className={`min-h-screen transition-colors duration-200 ${isDarkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"} p-4 md:p-8 font-sans overflow-y-auto`}>
        <div className="max-w-4xl mx-auto space-y-6">
          
          {/* Breadcrumb / Return */}
          <div className="flex items-center justify-between">
            <button
              onClick={onClearActiveResult}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg border text-xs font-mono font-bold cursor-pointer transition-colors ${
                isDarkMode 
                  ? "bg-slate-900 border-slate-800 text-slate-300 hover:text-white hover:bg-slate-850" 
                  : "bg-white border-slate-200 text-slate-600 hover:text-slate-950 hover:bg-slate-50 shadow-sm"
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Portfolio</span>
            </button>
            <span className={`text-[10px] font-mono ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
              EVALUATED: {completedAt}
            </span>
          </div>

          {/* Title Header Block */}
          <div className={`p-6 md:p-8 rounded-2xl border transition-all ${
            isDarkMode 
              ? "bg-slate-900/40 border-slate-850 shadow-xl shadow-black/30" 
              : "bg-white border-slate-200 shadow-lg shadow-slate-150/20"
          } space-y-4 text-left`}>
            <div className="flex items-center space-x-3">
              <div className={`p-2.5 rounded-xl ${
                isDarkMode ? "bg-slate-900 border border-slate-800 text-slate-100" : "bg-slate-900 text-white"
              }`}>
                <Crosshair className="w-6 h-6 text-emerald-500 animate-pulse" />
              </div>
              <div>
                <h1 className="text-xl md:text-2xl font-bold tracking-tight">Giunti Safety Reflex Score Report</h1>
                <p className={`text-xs font-mono ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                  COGNITIVE REACTION LATENCY & SELECTIVE ATTENTION RATINGS
                </p>
              </div>
            </div>
            <p className={`text-xs leading-relaxed max-w-2xl ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
              The Giunti Safety test measures selective vigilance under distraction. High scores indicate rapid reflexes and sustained attention, key markers for safety compliance and risk assessment.
            </p>
          </div>

          {/* Score overview & gauges */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Safety Rating Gauge */}
            <div className={`p-6 rounded-2xl border text-center flex flex-col justify-center items-center ${
              isDarkMode ? "bg-slate-900/60 border-slate-850" : "bg-white border-slate-250 shadow-sm"
            }`}>
              <span className={`text-xs font-mono uppercase tracking-widest mb-4 ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                Vigilance Safety Index
              </span>
              <div className="relative w-36 h-36 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="72"
                    cy="72"
                    r="60"
                    stroke={isDarkMode ? "#1e293b" : "#e2e8f0"}
                    strokeWidth="10"
                    fill="transparent"
                  />
                  <circle
                    cx="72"
                    cy="72"
                    r="60"
                    stroke={safetyScore >= 80 ? "#10b981" : safetyScore >= 60 ? "#3b82f6" : safetyScore >= 40 ? "#f59e0b" : "#ef4444"}
                    strokeWidth="10"
                    fill="transparent"
                    strokeDasharray={2 * Math.PI * 60}
                    strokeDashoffset={(1 - safetyScore / 100) * (2 * Math.PI * 60)}
                    strokeLinecap="round"
                    className="transition-all duration-1000 ease-out"
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-3xl md:text-4xl font-extrabold tracking-tight">{safetyScore}%</span>
                  <span className="text-[9px] font-mono uppercase tracking-widest text-slate-400 dark:text-slate-500 mt-0.5">
                    Safety Quotient
                  </span>
                </div>
              </div>
              <div className={`mt-4 px-3 py-1 rounded-full text-[10px] font-mono font-bold border ${
                safetyScore >= 80 ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" :
                safetyScore >= 60 ? "bg-blue-500/10 border-blue-500/20 text-blue-400" :
                safetyScore >= 40 ? "bg-amber-500/10 border-amber-500/20 text-amber-400" :
                "bg-rose-500/10 border-rose-500/20 text-rose-400"
              }`}>
                {safetyScore >= 80 ? "EXCEPTIONAL RESPONDING VIGILANCE" :
                 safetyScore >= 60 ? "STABLE SAFETY PERFORMANCE" :
                 safetyScore >= 40 ? "MODERATE COGNITIVE DRIFT" :
                 "HIGH ACCURACY AND LATENCY CONCERN"}
              </div>
            </div>

            {/* Core Cognitive Dimension Bars */}
            <div className={`p-6 rounded-2xl border text-left md:col-span-2 flex flex-col justify-between space-y-4 ${
              isDarkMode ? "bg-slate-900/60 border-slate-850" : "bg-white border-slate-250 shadow-sm"
            }`}>
              <span className={`text-xs font-mono uppercase tracking-widest ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                Cognitive Safety Markers (Higher Score Is Better)
              </span>
              
              <div className="space-y-5 flex-1 justify-center flex flex-col">
                {/* 1. Selective Attention */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="font-bold">Selective Attention (Noise Filtering)</span>
                    <span className="text-slate-400">{selectiveAttention}%</span>
                  </div>
                  <div className={`w-full h-3 rounded-full overflow-hidden ${isDarkMode ? "bg-slate-950 border border-slate-900" : "bg-slate-200"}`}>
                    <div className="h-full bg-emerald-500 transition-all duration-500" style={{ width: `${selectiveAttention}%` }} />
                  </div>
                </div>

                {/* 2. Reaction Velocity */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="font-bold">Reaction Velocity (Avg: {averageLatencyMs}ms)</span>
                    <span className="text-slate-400">{reactionVelocity}%</span>
                  </div>
                  <div className={`w-full h-3 rounded-full overflow-hidden ${isDarkMode ? "bg-slate-950 border border-slate-900" : "bg-slate-200"}`}>
                    <div className="h-full bg-blue-500 transition-all duration-500" style={{ width: `${reactionVelocity}%` }} />
                  </div>
                </div>

                {/* 3. Spatial Accuracy */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="font-bold">Spatial Accuracy (Hits: {targetsTapped}/{targetsSpawned})</span>
                    <span className="text-slate-400">{spatialAccuracy}%</span>
                  </div>
                  <div className={`w-full h-3 rounded-full overflow-hidden ${isDarkMode ? "bg-slate-950 border border-slate-900" : "bg-slate-200"}`}>
                    <div className="h-full bg-indigo-500 transition-all duration-500" style={{ width: `${spatialAccuracy}%` }} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Statistics summary row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className={`p-4 rounded-xl border text-left ${isDarkMode ? "bg-slate-900/60 border-slate-850" : "bg-white border-slate-200"}`}>
              <p className="text-[10px] font-mono text-slate-400 uppercase">Spawned Targets</p>
              <p className="text-lg font-bold">{targetsSpawned}</p>
            </div>
            <div className={`p-4 rounded-xl border text-left ${isDarkMode ? "bg-slate-900/60 border-slate-850" : "bg-white border-slate-200"}`}>
              <p className="text-[10px] font-mono text-slate-400 uppercase">Successful Hits</p>
              <p className="text-lg font-bold text-emerald-400">{targetsTapped}</p>
            </div>
            <div className={`p-4 rounded-xl border text-left ${isDarkMode ? "bg-slate-900/60 border-slate-850" : "bg-white border-slate-200"}`}>
              <p className="text-[10px] font-mono text-slate-400 uppercase">Target Misses</p>
              <p className="text-lg font-bold text-rose-400">{targetsMissed}</p>
            </div>
            <div className={`p-4 rounded-xl border text-left ${isDarkMode ? "bg-slate-900/60 border-slate-850" : "bg-white border-slate-200"}`}>
              <p className="text-[10px] font-mono text-slate-400 uppercase">Distractor Taps</p>
              <p className="text-lg font-bold text-amber-500">{distractorsTapped}</p>
            </div>
          </div>

          {/* Coaching advice block */}
          <div className={`p-6 rounded-2xl border text-left flex flex-col md:flex-row items-start md:items-center gap-6 transition-colors duration-200 ${
            isDarkMode ? "bg-slate-900/60 border-slate-850" : "bg-white border-slate-200 shadow-sm"
          }`}>
            <div className={`p-5 rounded-2xl shrink-0 ${
              isDarkMode ? "bg-slate-950/80 border border-slate-800 text-slate-100" : "bg-slate-900 text-white"
            }`}>
              <ShieldCheck className="w-8 h-8 text-emerald-500" />
            </div>
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`text-[10px] font-mono uppercase tracking-widest px-2.5 py-0.5 rounded border font-bold ${
                  isDarkMode ? "bg-slate-950 border-slate-850 text-slate-400" : "bg-slate-150 border-slate-200 text-slate-600"
                }`}>
                  Core Improvement Focus: {coaching.focus}
                </span>
                <span className="text-xs font-bold text-emerald-500">// {coaching.title}</span>
              </div>
              <h2 className="text-lg font-bold tracking-tight">Giunti Safety Professional Reflex Alignment Recommendation</h2>
              <p className={`text-xs leading-relaxed ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
                {coaching.desc}
              </p>
            </div>
          </div>

          {/* Detailed Event Audit Logs */}
          <div className={`p-6 rounded-2xl border text-left space-y-4 ${
            isDarkMode ? "bg-slate-900/60 border-slate-850" : "bg-white border-slate-250 shadow-sm"
          }`}>
            <h2 className="text-sm font-bold uppercase tracking-wider font-mono text-slate-400 dark:text-slate-500">
              Giunti Reflex Audit Log: Full Interactive Pointer Entries
            </h2>
            <div className="max-h-80 overflow-y-auto pr-1 scrollbar-thin divide-y divide-slate-800/10 dark:divide-slate-100/10 space-y-3">
              {logs.map((log, idx) => {
                const badgeColor = getGiuntiEventBadgeColor(log.eventType);
                return (
                  <div key={log.id} className="pt-3 flex items-center justify-between text-xs font-mono">
                    <div className="space-y-0.5">
                      <div className="flex items-center space-x-2 text-[10px] text-slate-400">
                        <span className="font-bold">Log #{idx + 1}</span>
                        <span>•</span>
                        <span>Zone Q0{log.quadrant}</span>
                        <span>•</span>
                        <span>{log.timestamp}</span>
                      </div>
                      <p className={`font-semibold ${isDarkMode ? "text-slate-200" : "text-slate-800"}`}>
                        Entry Coordinates: [X: {log.x}px, Y: {log.y}px] 
                        {log.targetX !== undefined && ` vs Target Centroid: [X: ${log.targetX}%, Y: ${log.targetY}%]`}
                      </p>
                    </div>

                    <div className="flex items-center space-x-3 shrink-0">
                      {log.latencyMs !== undefined && (
                        <span className="text-[10px] text-slate-400">{log.latencyMs}ms delay</span>
                      )}
                      <span className={`px-2.5 py-1 rounded border text-[10px] font-bold uppercase ${badgeColor}`}>
                        {log.eventType === "hit" ? "HIT" : log.eventType === "distractor_hit" ? "SHIELD HIT" : "MISS"}
                      </span>
                    </div>
                  </div>
                );
              })}
              {logs.length === 0 && (
                <p className="text-slate-400 italic text-center py-6">No interactive touch logs compiled.</p>
              )}
            </div>
          </div>

        </div>
      </div>
    );
  }

  if (currentReviewResult && currentReviewResult.reidResult) {
    const { totalIntegrityScore, dimensionScores, responses, timeoutCount, completedAt } = currentReviewResult.reidResult;

    const getReidChoiceColor = (choice: string, isHonest: boolean) => {
      if (choice === "Timed Out") return "text-rose-500 bg-rose-500/10 border-rose-500/20";
      return isHonest
        ? "text-emerald-500 bg-emerald-500/10 border-emerald-500/20"
        : "text-amber-500 bg-amber-500/10 border-amber-500/20";
    };

    const getReidDimensionColor = (score: number) => {
      if (score >= 85) return { bg: "bg-emerald-500/15 text-emerald-500 border-emerald-500/30", text: "Exceptional Alignment", barColor: "bg-emerald-500" };
      if (score >= 70) return { bg: "bg-blue-500/15 text-blue-500 border-blue-500/30", text: "Confirmed Integrity", barColor: "bg-blue-500" };
      if (score >= 50) return { bg: "bg-amber-500/15 text-amber-500 border-amber-500/30", text: "Borderline Concern", barColor: "bg-amber-500" };
      return { bg: "bg-rose-500/15 text-rose-500 border-rose-500/30", text: "Elevated Risk", barColor: "bg-rose-500" };
    };

    // Find the worst dimension (lowest score)
    let worstDimensionId = "theft";
    let worstScore = 101;
    Object.keys(dimensionScores).forEach((dim) => {
      const score = dimensionScores[dim] ?? 0;
      if (score < worstScore) {
        worstScore = score;
        worstDimensionId = dim;
      }
    });

    const COACHING_INSIGHTS: Record<string, { title: string; focus: string; guidance: string }> = {
      theft: {
        title: "Workplace Theft Attitudes Safeguarding",
        focus: "Asset & Property Protection Alignment",
        guidance: "Your results indicate a potential slight tolerance for taking or utilizing inexpensive office items, or lower motivation to intervene in coworker asset misuse. Adopting a strict approach to asset protection and speaking up about safety or integrity violations helps establish a resilient, high-trust corporate environment."
      },
      compliance: {
        title: "Corporate Compliance Standard Fidelity",
        focus: "Process Protocols & Deadline Integrity",
        guidance: "Your results suggest that company rules and procedural safety nets could occasionally be bypassed under major scheduling pressure. Treating standard compliance protocols as unyielding guardrails, regardless of project deadlines, avoids downstream systemic risks and operational hazards."
      },
      honesty: {
        title: "Personal Honesty & Absolute Transparency",
        focus: "Accountability & Absolute Reporting Standards",
        guidance: "Your results recommend reinforcing absolute transparency when reporting mistakes, exaggerating background profiles, or addressing leadership. Acknowledging and admitting faults immediately prevents compound problems and cements long-term professional credibility with stakeholders."
      }
    };

    const activeInsight = COACHING_INSIGHTS[worstDimensionId] || COACHING_INSIGHTS.theft;

    return (
      <div id="reid-results-review" className={`min-h-screen transition-colors duration-200 ${isDarkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"} p-4 md:p-8 font-sans overflow-y-auto`}>
        <div className="max-w-4xl mx-auto space-y-6">
          
          {/* Breadcrumb / Return */}
          <div className="flex items-center justify-between">
            <button
              onClick={onClearActiveResult}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg border text-xs font-mono font-bold cursor-pointer transition-colors ${
                isDarkMode 
                  ? "bg-slate-900 border-slate-800 text-slate-300 hover:text-white hover:bg-slate-850" 
                  : "bg-white border-slate-200 text-slate-600 hover:text-slate-950 hover:bg-slate-50 shadow-sm"
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Portfolio</span>
            </button>
            <span className={`text-[10px] font-mono ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
              COMPLETED: {completedAt}
            </span>
          </div>

          {/* Title Header Block */}
          <div className={`p-6 md:p-8 rounded-2xl border transition-all ${
            isDarkMode 
              ? "bg-slate-900/40 border-slate-850 shadow-xl shadow-black/30" 
              : "bg-white border-slate-200 shadow-lg shadow-slate-150/20"
          } space-y-4 text-left`}>
            <div className="flex items-center space-x-3">
              <div className={`p-2.5 rounded-xl ${
                isDarkMode ? "bg-slate-900 border border-slate-800 text-slate-100" : "bg-slate-900 text-white"
              }`}>
                <ShieldAlert className="w-6 h-6 text-emerald-500" />
              </div>
              <div>
                <h1 className="text-xl md:text-2xl font-bold tracking-tight">Reid Report Integrity Compliance Report</h1>
                <p className={`text-xs font-mono ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                  RAPID BINARY TRIAGE INDEX & COMPLIANCE ASSESSMENT
                </p>
              </div>
            </div>
            <p className={`text-xs leading-relaxed max-w-2xl ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
              The Reid Report evaluates standards of organizational fidelity, personal honesty, and asset protection. High scores represent clean compliance, indicating resilient integrity and zero shortcut tolerance.
            </p>
          </div>

          {/* Score overview & compliance gauge */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* compliance gauge */}
            <div className={`p-6 rounded-2xl border text-center flex flex-col justify-center items-center ${
              isDarkMode ? "bg-slate-900/60 border-slate-850" : "bg-white border-slate-250 shadow-sm"
            }`}>
              <span className={`text-xs font-mono uppercase tracking-widest mb-4 ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                Integrity Compliance Index
              </span>
              <div className="relative w-36 h-36 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="72"
                    cy="72"
                    r="60"
                    stroke={isDarkMode ? "#1e293b" : "#e2e8f0"}
                    strokeWidth="10"
                    fill="transparent"
                  />
                  <circle
                    cx="72"
                    cy="72"
                    r="60"
                    stroke={totalIntegrityScore >= 85 ? "#10b981" : totalIntegrityScore >= 70 ? "#3b82f6" : totalIntegrityScore >= 50 ? "#f59e0b" : "#ef4444"}
                    strokeWidth="10"
                    fill="transparent"
                    strokeDasharray={2 * Math.PI * 60}
                    strokeDashoffset={(1 - totalIntegrityScore / 100) * (2 * Math.PI * 60)}
                    strokeLinecap="round"
                    className="transition-all duration-1000 ease-out"
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-3xl md:text-4xl font-extrabold tracking-tight">{totalIntegrityScore}%</span>
                  <span className="text-[9px] font-mono uppercase tracking-widest text-slate-400 dark:text-slate-500 mt-0.5">
                    Integrity Rating
                  </span>
                </div>
              </div>
              <div className={`mt-4 px-3 py-1 rounded-full text-[10px] font-mono font-bold border ${
                totalIntegrityScore >= 85 ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" :
                totalIntegrityScore >= 70 ? "bg-blue-500/10 border-blue-500/20 text-blue-400" :
                totalIntegrityScore >= 50 ? "bg-amber-500/10 border-amber-500/20 text-amber-400" :
                "bg-rose-500/10 border-rose-500/20 text-rose-400"
              }`}>
                {totalIntegrityScore >= 85 ? "EXCEPTIONAL ALIGNMENT PROFILE" :
                 totalIntegrityScore >= 70 ? "STABLE COMPLIANCE PROFILE" :
                 totalIntegrityScore >= 50 ? "BORDERLINE ALIGNMENT WARNING" :
                 "HIGH-RISK NON-COMPLIANCE PROFILE"}
              </div>
            </div>

            {/* Core Dimension Scores (takes 2 cols) */}
            <div className={`p-6 rounded-2xl border text-left md:col-span-2 flex flex-col justify-between space-y-4 ${
              isDarkMode ? "bg-slate-900/60 border-slate-850" : "bg-white border-slate-250 shadow-sm"
            }`}>
              <span className={`text-xs font-mono uppercase tracking-widest ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                Reid Integrity Core Dimensions (Higher Score Is Better)
              </span>
              
              <div className="space-y-5 flex-1 justify-center flex flex-col">
                {REID_DIMENSIONS.map(dim => {
                  const score = dimensionScores[dim.id] ?? 0;
                  const scoreConfig = getReidDimensionColor(score);

                  return (
                    <div key={dim.id} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="font-bold">{dim.name}</span>
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-0.5 rounded border text-[10px] ${scoreConfig.bg} font-bold`}>
                            {scoreConfig.text} ({score}%)
                          </span>
                        </div>
                      </div>
                      <div className={`w-full h-3 rounded-full relative overflow-hidden ${isDarkMode ? "bg-slate-950 border border-slate-900" : "bg-slate-200"}`}>
                        <div 
                          className={`h-full ${scoreConfig.barColor} transition-all duration-500`}
                          style={{ width: `${score}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Timeouts Indicator & Fast Triage Meta */}
          {timeoutCount > 0 && (
            <div className="p-4 rounded-xl border border-rose-900/30 bg-rose-950/10 text-rose-400 text-xs flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 shrink-0 animate-pulse" />
                <span>
                  <strong>Rapid Response Warning</strong>: {timeoutCount} item(s) exceeded the strict 5.00s threshold, resulting in automated Zero-Integrity fallbacks.
                </span>
              </div>
              <span className="font-bold px-2.5 py-0.5 rounded border border-rose-950 text-[10px] font-mono">
                {timeoutCount} TIMEOUTS
              </span>
            </div>
          )}

          {/* Coaching guidance insights block */}
          <div className={`p-6 rounded-2xl border text-left flex flex-col md:flex-row items-start md:items-center gap-6 transition-colors duration-200 ${
            isDarkMode ? "bg-slate-900/60 border-slate-850" : "bg-white border-slate-200 shadow-sm"
          }`}>
            <div className={`p-5 rounded-2xl shrink-0 ${
              isDarkMode ? "bg-slate-950/80 border border-slate-800 text-slate-100" : "bg-slate-900 text-white"
            }`}>
              <ShieldAlert className="w-8 h-8 text-emerald-500" />
            </div>
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`text-[10px] font-mono uppercase tracking-widest px-2.5 py-0.5 rounded border font-bold ${
                  isDarkMode ? "bg-slate-950 border-slate-850 text-slate-400" : "bg-slate-150 border-slate-200 text-slate-600"
                }`}>
                  Core Improvement Focus: {activeInsight.focus}
                </span>
                <span className="text-xs font-bold text-emerald-500">// {activeInsight.title}</span>
              </div>
              <h2 className="text-lg font-bold tracking-tight">Reid Professional Integrity Coaching Alignment Recommendation</h2>
              <p className={`text-xs leading-relaxed ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
                {activeInsight.guidance}
              </p>
            </div>
          </div>

          {/* Detailed Statement Response List */}
          <div className={`p-6 rounded-2xl border text-left space-y-4 ${
            isDarkMode ? "bg-slate-900/60 border-slate-850" : "bg-white border-slate-250 shadow-sm"
          }`}>
            <h2 className="text-sm font-bold uppercase tracking-wider font-mono text-slate-400 dark:text-slate-500">
              Integrity Audit Trail: 12-Item Rapid Statement Evaluations
            </h2>
            <div className="divide-y divide-slate-800/10 dark:divide-slate-100/10 space-y-4">
              {responses.map((res, idx) => {
                const choiceClass = getReidChoiceColor(res.userChoice, res.isHonestResponse);
                return (
                  <div key={res.statementId} className="pt-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1 max-w-2xl">
                      <div className="flex items-center space-x-2 text-[10px] font-mono text-slate-400">
                        <span className="font-bold">Item {idx + 1}</span>
                        <span>•</span>
                        <span className="uppercase">{res.dimension}</span>
                        <span>•</span>
                        <span className="text-slate-500">{(res.timeSpentMs / 1000).toFixed(2)}s elapsed</span>
                      </div>
                      <p className={`text-sm font-semibold leading-relaxed ${isDarkMode ? "text-slate-200" : "text-slate-900"}`}>
                        "{res.statementText}"
                      </p>
                    </div>

                    <div className="shrink-0 flex items-center space-x-3 self-end md:self-center">
                      <div className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold border ${choiceClass}`}>
                        {res.userChoice === "Timed Out" ? "TIMED OUT" : res.userChoice.toUpperCase()} 
                        {res.userChoice !== "Timed Out" && (res.isHonestResponse ? " (HONEST)" : " (FLAGGED)")}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      </div>
    );
  }

  if (currentReviewResult && currentReviewResult.cwbResult) {
    const { dimensionScores, responses, alertLogs, completedAt } = currentReviewResult.cwbResult;
    const compliancePct = currentReviewResult.totalScore;

    const getCwbFrequencyText = (val: number) => {
      if (val === 1) return "Never";
      if (val === 2) return "Rarely";
      if (val === 3) return "Sometimes";
      if (val === 4) return "Often";
      return "Frequently";
    };

    const getCwbScoreStyles = (score: number) => {
      if (score < 2) return { text: "Exceptional Adherence", bg: "bg-emerald-500/15 text-emerald-500 border-emerald-500/30", colorClass: "text-emerald-500", barColor: "bg-emerald-500" };
      if (score < 3) return { text: "Solid Adherence", bg: "bg-blue-500/15 text-blue-500 border-blue-500/30", colorClass: "text-blue-500", barColor: "bg-blue-500" };
      if (score < 4) return { text: "Moderate Risk", bg: "bg-amber-500/15 text-amber-500 border-amber-500/30", colorClass: "text-amber-500", barColor: "bg-amber-500" };
      return { text: "Elevated Risk Concern", bg: "bg-rose-500/15 text-rose-500 border-rose-500/30", colorClass: "text-rose-500", barColor: "bg-rose-500" };
    };

    // Find the dimension with the worst (highest) score
    let worstDimensionId = "absenteeism";
    let worstScore = -1;
    Object.keys(dimensionScores).forEach((dim) => {
      const score = dimensionScores[dim] ?? 0;
      if (score > worstScore) {
        worstScore = score;
        worstDimensionId = dim;
      }
    });

    const COACHING_INSIGHTS: Record<string, { title: string; focus: string; guidance: string }> = {
      absenteeism: {
        title: "Attendance Alignment Protocol",
        focus: "Attendance & Break Integrity",
        guidance: "Your results indicate minor tendencies to extend break limits or take personal days off unscheduled. We recommend instituting structured scheduling checkpoints and discussing mental fatigue or downtime needs proactively with direct supervisors rather than taking unscheduled breaks."
      },
      safety: {
        title: "Workplace Hazard Vigilance Check",
        focus: "Safety & Hazard Adherence",
        guidance: "Your results indicate safety shortcuts. Even for brief tasks, bypassing safety check sequences or pre-checks greatly multiplies operating hazards. Focus on keeping mandatory protection checks strict and treat all guidelines as absolute rules rather than speed obstructions."
      },
      compliance: {
        title: "Operational Non-Compliance Audit",
        focus: "Rule & Documentation Fidelity",
        guidance: "Your results suggest operational documentation or guidelines can occasionally be bypassed under high busy pressure. Remember, tracking logs and mandatory procedures are critical safety nets preventing downstream systemic errors. Allocate formal documentation buffers into your workload scheduling."
      }
    };

    const activeInsight = COACHING_INSIGHTS[worstDimensionId] || COACHING_INSIGHTS.absenteeism;

    return (
      <div id="cwb-results-review" className={`min-h-screen transition-colors duration-200 ${isDarkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"} p-4 md:p-8 font-sans overflow-y-auto`}>
        <div className="max-w-4xl mx-auto space-y-6">
          
          {/* Breadcrumb / Return */}
          <div className="flex items-center justify-between">
            <button
              onClick={onClearActiveResult}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg border text-xs font-mono font-bold cursor-pointer transition-colors ${
                isDarkMode 
                  ? "bg-slate-900 border-slate-800 text-slate-300 hover:text-white hover:bg-slate-850" 
                  : "bg-white border-slate-200 text-slate-600 hover:text-slate-950 hover:bg-slate-50 shadow-sm"
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Portfolio</span>
            </button>
            <span className={`text-[10px] font-mono ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
              COMPLETED: {completedAt}
            </span>
          </div>

          {/* Title Header Block */}
          <div className={`p-6 md:p-8 rounded-2xl border transition-all ${
            isDarkMode 
              ? "bg-slate-900/40 border-slate-850 shadow-xl shadow-black/30" 
              : "bg-white border-slate-200 shadow-lg shadow-slate-150/20"
          } space-y-4 text-left`}>
            <div className="flex items-center space-x-3">
              <div className={`p-2.5 rounded-xl ${
                isDarkMode ? "bg-slate-900 border border-slate-800 text-slate-100" : "bg-slate-900 text-white"
              }`}>
                <ShieldAlert className="w-6 h-6 text-rose-500 animate-pulse" />
              </div>
              <div>
                <h1 className="text-xl md:text-2xl font-bold tracking-tight">SACS Behavior (CWB) Compliance Report</h1>
                <p className={`text-xs font-mono ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                  COUNTERPRODUCTIVE WORK BEHAVIOR INDEX & SECURITY ANALYSIS
                </p>
              </div>
            </div>
            <p className={`text-xs leading-relaxed max-w-2xl ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
              This comprehensive score report aggregates your 12-item behavioral responses across absenteeism, safety shortcuts, and compliance guidelines. High ratings represent high non-compliance risk, while lower rating values demonstrate elite adherence and workplace alignment.
            </p>
          </div>

          {/* Score overview & compliance gauge */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* compliance gauge */}
            <div className={`p-6 rounded-2xl border text-center flex flex-col justify-center items-center ${
              isDarkMode ? "bg-slate-900/60 border-slate-850" : "bg-white border-slate-250 shadow-sm"
            }`}>
              <span className={`text-xs font-mono uppercase tracking-widest mb-4 ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                Workplace Integrity Gauge
              </span>
              <div className="relative w-36 h-36 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="72"
                    cy="72"
                    r="60"
                    stroke={isDarkMode ? "#1e293b" : "#e2e8f0"}
                    strokeWidth="10"
                    fill="transparent"
                  />
                  <circle
                    cx="72"
                    cy="72"
                    r="60"
                    stroke={compliancePct >= 80 ? "#10b981" : compliancePct >= 60 ? "#3b82f6" : compliancePct >= 40 ? "#f59e0b" : "#ef4444"}
                    strokeWidth="10"
                    fill="transparent"
                    strokeDasharray={2 * Math.PI * 60}
                    strokeDashoffset={(1 - compliancePct / 100) * (2 * Math.PI * 60)}
                    strokeLinecap="round"
                    className="transition-all duration-1000 ease-out"
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-3xl md:text-4xl font-extrabold tracking-tight">{compliancePct}%</span>
                  <span className="text-[9px] font-mono uppercase tracking-widest text-slate-400 dark:text-slate-500 mt-0.5">
                    Integrity Index
                  </span>
                </div>
              </div>
              <div className={`mt-4 px-3 py-1 rounded-full text-[10px] font-mono font-bold border ${
                compliancePct >= 80 ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" :
                compliancePct >= 60 ? "bg-blue-500/10 border-blue-500/20 text-blue-400" :
                compliancePct >= 40 ? "bg-amber-500/10 border-amber-500/20 text-amber-400" :
                "bg-rose-500/10 border-rose-500/20 text-rose-400"
              }`}>
                {compliancePct >= 80 ? "EXCEPTIONAL COMPLIANCE PROFILE" :
                 compliancePct >= 60 ? "STABLE COMPLIANCE PROFILE" :
                 compliancePct >= 40 ? "MODERATE ALIGNMENT WARNING" :
                 "HIGH-RISK NON-COMPLIANCE PROFILE"}
              </div>
            </div>

            {/* Core Dimension Scores (takes 2 cols) */}
            <div className={`p-6 rounded-2xl border text-left md:col-span-2 flex flex-col justify-between space-y-4 ${
              isDarkMode ? "bg-slate-900/60 border-slate-850" : "bg-white border-slate-250 shadow-sm"
            }`}>
              <span className={`text-xs font-mono uppercase tracking-widest ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                CWB Tendency Dimensions (Frequency 1-5, Lower Is Better)
              </span>
              
              <div className="space-y-5 flex-1 justify-center flex flex-col">
                {CWB_DIMENSIONS.map(dim => {
                  const score = dimensionScores[dim.id] ?? 1.00;
                  const scoreConfig = getCwbScoreStyles(score);
                  // Normalise 1-5 scale score to progress bar percentage (1 is 0% concern, 5 is 100% concern)
                  const percent = Math.round(((score - 1) / 4) * 100);

                  return (
                    <div key={dim.id} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="font-bold">{dim.name}</span>
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-0.5 rounded border text-[10px] ${scoreConfig.bg} font-bold`}>
                            {scoreConfig.text} ({score})
                          </span>
                        </div>
                      </div>
                      <div className={`w-full h-3 rounded-full relative overflow-hidden ${isDarkMode ? "bg-slate-950 border border-slate-900" : "bg-slate-200"}`}>
                        <div 
                          className={`h-full ${scoreConfig.barColor} transition-all duration-500`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Coaching guidance insights block */}
          <div className={`p-6 rounded-2xl border text-left flex flex-col md:flex-row items-start md:items-center gap-6 transition-colors duration-200 ${
            isDarkMode ? "bg-slate-900/60 border-slate-850" : "bg-white border-slate-200 shadow-sm"
          }`}>
            <div className={`p-5 rounded-2xl shrink-0 ${
              isDarkMode ? "bg-slate-950/80 border border-slate-800 text-slate-100" : "bg-slate-900 text-white"
            }`}>
              <ShieldAlert className="w-8 h-8 text-rose-500 animate-bounce" />
            </div>
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`text-[10px] font-mono uppercase tracking-widest px-2.5 py-0.5 rounded border font-bold ${
                  isDarkMode ? "bg-slate-950 border-slate-850 text-slate-400" : "bg-slate-150 border-slate-200 text-slate-600"
                }`}>
                  Worst Risk: {activeInsight.focus}
                </span>
                <span className="text-xs font-bold text-rose-500">// {activeInsight.title}</span>
              </div>
              <h2 className="text-lg font-bold tracking-tight">CWB Professional Coaching Alignment Recommendation</h2>
              <p className={`text-xs leading-relaxed ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
                {activeInsight.guidance}
              </p>
            </div>
          </div>

          {/* Real-time Telemetry Audits */}
          {alertLogs && alertLogs.length > 0 && (
            <div className={`p-6 rounded-2xl border text-left space-y-4 ${
              isDarkMode ? "bg-slate-900/60 border-slate-850" : "bg-white border-slate-250 shadow-sm"
            }`}>
              <div className="flex items-center justify-between pb-2 border-b border-dashed border-slate-800/10 dark:border-slate-100/10">
                <span className="text-xs font-mono uppercase tracking-widest text-slate-400 dark:text-slate-500">
                  Captured Telemetry Warnings & Action Logs ({alertLogs.length})
                </span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              </div>
              <div className="max-h-48 overflow-y-auto space-y-2 font-mono text-[10px] leading-relaxed pr-1 scrollbar-thin">
                {alertLogs.map((log, idx) => {
                  const isAlert = log.includes("ALERT") || log.includes("WARNING");
                  return (
                    <div 
                      key={idx} 
                      className={`p-2 rounded border ${
                        isAlert 
                          ? "bg-rose-950/15 border-rose-900/30 text-rose-400" 
                          : isDarkMode 
                            ? "bg-slate-950/40 border-slate-900 text-slate-400" 
                            : "bg-white border-slate-200 text-slate-600"
                      }`}
                    >
                      {log}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Detailed Statement Response List */}
          <div className={`p-6 rounded-2xl border text-left space-y-4 ${
            isDarkMode ? "bg-slate-900/60 border-slate-850" : "bg-white border-slate-200 shadow-sm"
          }`}>
            <h2 className="text-sm font-bold uppercase tracking-wider font-mono text-slate-400 dark:text-slate-500">
              Audit Trail: 12-Item Statement Evaluations
            </h2>
            <div className="divide-y divide-slate-800/10 dark:divide-slate-100/10 space-y-4">
              {responses.map((res, idx) => {
                const stepConfig = getCwbScoreStyles(res.score);
                return (
                  <div key={res.statementId} className="pt-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1 max-w-2xl">
                      <div className="flex items-center space-x-2 text-[10px] font-mono text-slate-400">
                        <span className="font-bold">Item {idx + 1}</span>
                        <span>•</span>
                        <span className="uppercase">{res.dimension}</span>
                        <span>•</span>
                        <span className="text-slate-500">{(res.timeSpentMs / 1000).toFixed(2)}s elapsed</span>
                      </div>
                      <p className={`text-sm font-semibold leading-relaxed ${isDarkMode ? "text-slate-200" : "text-slate-900"}`}>
                        "{res.statementText}"
                      </p>
                    </div>

                    <div className="shrink-0 flex items-center space-x-3 self-end md:self-center">
                      <div className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold border ${stepConfig.bg}`}>
                        {getCwbFrequencyText(res.score)} ({res.score}/5)
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      </div>
    );
  }

  if (currentReviewResult && currentReviewResult.pxtResult) {
    const { behavioralScores, aptitudeScore, aptitudeMaxScore, responses, completedAt } = currentReviewResult.pxtResult;

    const getPxtAgreementText = (val: number) => {
      if (val === 1) return "Strongly Disagree";
      if (val === 2) return "Disagree";
      if (val === 3) return "Neutral";
      if (val === 4) return "Agree";
      return "Strongly Agree";
    };

    const getDimensionInterpretation = (dimId: string, score: number) => {
      if (dimId === "assertiveness") {
        if (score >= 3.8) return "Strongly directive and authoritative. Highly willing to take command, establish agendas, and drive debates to a decisive conclusion.";
        if (score >= 2.3) return "Balanced and consultative. Actively voices opinions but adapts to team consensus and supports collaborative leadership.";
        return "Supportive and consensual. Prefers working behind the scenes, encouraging others, and avoiding forceful assertions of personal power.";
      }
      if (dimId === "sociability") {
        if (score >= 3.8) return "Highly outgoing and relationship-focused. Prioritizes extensive team networking, transparent communication, and psychological pairing.";
        if (score >= 2.3) return "Selective and balanced communicator. Comfortable with team interaction but values structured individual execution time.";
        return "Reserved and task-focused. Prefers solving complex defects independently in quiet, distraction-free isolation.";
      }
      if (dimId === "pace") {
        if (score >= 3.8) return "Deliberate and highly methodical. Excels when given the runway to complete tasks sequentially with pristine quality.";
        if (score >= 2.3) return "Moderately adaptive. Manages standard multitasking cycles while preserving overall procedural consistency.";
        return "Dynamic, energetic, and rapid. Prefers fast-shifting software pipelines and thrives in high-frequency, chaotic multitasking environments.";
      }
      // Conformity
      if (score >= 3.8) return "Highly structured and compliant. Values meticulous alignment with corporate protocols and standard operating procedures.";
      if (score >= 2.3) return "Principled yet flexible. Respects structural guardrails but readily adapts when edge cases require unique, innovative solutions.";
      return "Autonomous, highly flexible, and free-thinking. Prefers fluid guidelines, self-directed experimentation, and organic discovery.";
    };

    const cognitiveAptitudeTitle = aptitudeScore >= 5 
      ? "Advanced Analytical Estimator" 
      : aptitudeScore >= 3 
        ? "Proficient Practical Problem-Solver" 
        : "Developing Computational Thinker";

    const cognitiveAptitudeDesc = aptitudeScore >= 5
      ? "Demonstrates outstanding mental speed, analytical word-problem parsing, and mathematical precision under strict timed pacing rules."
      : aptitudeScore >= 3
        ? "Demonstrates reliable numerical reasoning and solid general estimation capabilities during workplace logic evaluation scenarios."
        : "Developing. Encountered difficulty or pacing timeouts during rapid ratio calculations, discount percentages, and velocity parsing.";

    return (
      <div id="pxt-results-review" className={`min-h-screen transition-colors duration-200 ${isDarkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"} p-4 md:p-8 font-sans overflow-y-auto`}>
        <div className="max-w-4xl mx-auto space-y-6">
          
          {/* Breadcrumb / Return Header */}
          <div className="flex items-center justify-between">
            <button
              onClick={onClearActiveResult}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg border text-xs font-mono font-bold cursor-pointer transition-colors ${
                isDarkMode 
                  ? "bg-slate-900 border-slate-800 text-slate-300 hover:text-white hover:bg-slate-850" 
                  : "bg-white border-slate-200 text-slate-600 hover:text-slate-950 hover:bg-slate-50 shadow-sm"
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Portfolio</span>
            </button>

            <span className={`text-[10px] font-mono border px-2 py-0.5 rounded uppercase font-bold tracking-wider ${
              isDarkMode ? "bg-slate-900 border-slate-800 text-slate-400" : "bg-white border-slate-200 text-slate-500 shadow-sm"
            }`}>
              Completed: {completedAt}
            </span>
          </div>

          {/* Title Hero Block */}
          <div className={`p-6 md:p-8 rounded-2xl border ${
            isDarkMode ? "bg-slate-900/40 border-slate-850" : "bg-white border-slate-200 shadow-sm"
          }`}>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2">
                <span className={`text-[10px] font-mono tracking-widest font-bold uppercase ${isDarkMode ? "text-indigo-400" : "text-indigo-600"}`}>
                  Assessment Scorecard
                </span>
                <h1 className="text-2xl md:text-3xl font-sans font-medium tracking-tight">
                  Profiles International PXT
                </h1>
                <p className={`text-xs ${isDarkMode ? "text-slate-400" : "text-slate-500"} max-w-xl`}>
                  Integrated assessment measuring core behavioral workplace traits and numerical logic reasoning within an alternating hybrid sequence.
                </p>
              </div>

              {/* Cognitive Score Summary Circle */}
              <div className="shrink-0 flex items-center space-x-4">
                <div className={`w-14 h-14 rounded-xl border flex flex-col items-center justify-center font-mono ${
                  isDarkMode ? "bg-amber-950/20 border-amber-900/40 text-amber-400" : "bg-amber-50 border-amber-200 text-amber-700"
                }`}>
                  <span className="text-xl font-bold leading-none">{aptitudeScore}</span>
                  <span className="text-[9px] uppercase tracking-wider font-medium mt-0.5">/ {aptitudeMaxScore}</span>
                </div>
                <div>
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider">Cognitive Index</h4>
                  <p className={`text-xs ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                    {Math.round((aptitudeScore / aptitudeMaxScore) * 100)}% Accuracy
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Overview Dashboard Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Behavioral Summary Panel */}
            <div className={`md:col-span-2 p-6 rounded-2xl border space-y-6 ${
              isDarkMode ? "bg-slate-900/40 border-slate-850" : "bg-white border-slate-200 shadow-sm"
            }`}>
              <div className="flex items-center space-x-2">
                <Sliders className="w-4 h-4 text-indigo-400" />
                <h3 className="text-sm font-mono font-bold uppercase tracking-wider">Behavioral Scales Profile</h3>
              </div>

              <div className="space-y-6">
                {PXT_DIMENSIONS.map(dim => {
                  const score = behavioralScores[dim.id] || 3.0;
                  const leftPercentage = ((score - 1) / 4) * 100;

                  return (
                    <div key={dim.id} className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold">{dim.name}</span>
                        <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-900 text-indigo-400 dark:text-indigo-300 font-bold border border-slate-200/40 dark:border-slate-800">
                          {score.toFixed(1)} / 5.0
                        </span>
                      </div>

                      {/* Bipolar Visual Slider Track */}
                      <div className="relative pt-2 pb-5">
                        <div className="h-2 w-full bg-slate-200 dark:bg-slate-800 rounded-full flex justify-between px-1 relative">
                          {/* Central equilibrium marker */}
                          <div className="absolute left-1/2 top-0 h-2 w-0.5 bg-slate-400 dark:bg-slate-600"></div>
                          {/* Segment markers */}
                          <div className="w-1 h-2 bg-slate-350 dark:bg-slate-700 rounded-full"></div>
                          <div className="w-1 h-2 bg-slate-350 dark:bg-slate-700 rounded-full"></div>
                          <div className="w-1 h-2 bg-slate-350 dark:bg-slate-700 rounded-full"></div>
                          <div className="w-1 h-2 bg-slate-350 dark:bg-slate-700 rounded-full"></div>
                          <div className="w-1 h-2 bg-slate-350 dark:bg-slate-700 rounded-full"></div>

                          {/* Interactive Score Pin */}
                          <div 
                            className="absolute -top-1 w-4.5 h-4.5 rounded-full bg-indigo-500 border-2 border-white dark:border-slate-950 shadow-md flex items-center justify-center -ml-2.25 transition-all duration-300"
                            style={{ left: `${leftPercentage}%` }}
                          />
                        </div>

                        {/* Extreme Bipolar Labels */}
                        <div className="flex justify-between items-center text-[9px] font-mono text-slate-500 dark:text-slate-400 mt-2">
                          <span className="text-left w-1/2 shrink-0">{dim.leftLabel}</span>
                          <span className="text-right w-1/2 shrink-0">{dim.rightLabel}</span>
                        </div>
                      </div>

                      {/* Interpretive description */}
                      <p className={`text-xs leading-relaxed ${isDarkMode ? "text-slate-400" : "text-slate-600"} pl-2 border-l-2 border-slate-200 dark:border-slate-800`}>
                        {getDimensionInterpretation(dim.id, score)}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Cognitive Summary Panel */}
            <div className={`p-6 rounded-2xl border space-y-5 flex flex-col justify-between ${
              isDarkMode ? "bg-slate-900/40 border-slate-850" : "bg-white border-slate-200 shadow-sm"
            }`}>
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Brain className="w-4 h-4 text-amber-500" />
                  <h3 className="text-sm font-mono font-bold uppercase tracking-wider">Cognitive Aptitude</h3>
                </div>

                <div className={`p-4 rounded-xl border text-center ${
                  isDarkMode ? "bg-slate-950/60 border-slate-850" : "bg-slate-50/50 border-slate-200"
                }`}>
                  <span className={`text-xs font-mono font-bold block uppercase tracking-wider mb-1 ${
                    aptitudeScore >= 5 ? "text-emerald-500" : aptitudeScore >= 3 ? "text-amber-500" : "text-rose-500"
                  }`}>
                    {cognitiveAptitudeTitle}
                  </span>
                  <p className={`text-xs leading-relaxed ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
                    {cognitiveAptitudeDesc}
                  </p>
                </div>
              </div>

              {/* Progress bar inside panel */}
              <div className="space-y-2 mt-4">
                <div className="flex justify-between text-[11px] font-mono text-slate-500">
                  <span>Pacing Estimation Accuracy</span>
                  <span>{aptitudeScore} / {aptitudeMaxScore}</span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${aptitudeScore >= 5 ? "bg-emerald-500" : aptitudeScore >= 3 ? "bg-amber-500" : "bg-rose-500"}`}
                    style={{ width: `${(aptitudeScore / aptitudeMaxScore) * 100}%` }}
                  />
                </div>
              </div>
            </div>

          </div>

          {/* Chronological Question Trail */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-sans font-medium tracking-tight">Chronological Question Trail</h3>
              <span className={`text-xs font-mono ${isDarkMode ? "text-slate-550" : "text-slate-400"}`}>
                12 Alternating Assessment Items
              </span>
            </div>

            <div className="space-y-3" id="pxt-question-audit-trail">
              {responses.map((resp, index) => {
                const isBehavioral = resp.type === "behavioral";
                const seconds = (resp.timeSpent / 1000).toFixed(1);

                return (
                  <div 
                    key={resp.itemId}
                    className={`p-4 rounded-xl border space-y-3 transition-colors ${
                      isDarkMode ? "bg-slate-900/20 border-slate-850" : "bg-white border-slate-200 shadow-sm"
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-2 border-slate-100 dark:border-slate-850">
                      <div className="flex items-center space-x-2">
                        <span className={`text-[10px] font-mono px-2 py-0.5 rounded border uppercase font-bold ${
                          isBehavioral 
                            ? "bg-indigo-950/20 border-indigo-900/30 text-indigo-400" 
                            : "bg-amber-950/20 border-amber-900/30 text-amber-400"
                        }`}>
                          Item {index + 1} — {resp.type}
                        </span>
                        
                        {!isBehavioral && (
                          <div className="flex items-center space-x-1.5 text-xs">
                            {resp.isCorrect ? (
                              <span className="text-emerald-500 flex items-center space-x-0.5">
                                <CheckCircle className="w-3.5 h-3.5" />
                                <span className="text-[10px] font-mono uppercase font-bold">Correct</span>
                              </span>
                            ) : (
                              <span className="text-rose-500 flex items-center space-x-0.5">
                                <XCircle className="w-3.5 h-3.5" />
                                <span className="text-[10px] font-mono uppercase font-bold">
                                  {resp.selectedOptionId === "timeout" ? "Timeout" : "Incorrect"}
                                </span>
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {resp.timeSpent > 0 && (
                        <span className={`text-[10px] font-mono flex items-center space-x-1 ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
                          <Clock className="w-3 h-3" />
                          <span>Answered in {seconds}s</span>
                        </span>
                      )}
                    </div>

                    <p className={`text-sm ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
                      "{resp.text}"
                    </p>

                    {/* Rendering values/responses */}
                    {isBehavioral ? (
                      <div className="flex items-center space-x-2 shrink-0">
                        <span className={`text-[9px] font-mono px-2 py-0.5 rounded border uppercase tracking-wider font-bold ${
                          isDarkMode ? "bg-slate-900 border-slate-800 text-slate-300" : "bg-slate-100 border-slate-200 text-slate-700"
                        }`}>
                          Rating: {getPxtAgreementText(resp.score)} ({resp.score} / 5)
                        </span>
                      </div>
                    ) : (
                      <div className="text-xs space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className={`font-mono text-[10px] uppercase ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                            Your Choice:
                          </span>
                          <span className={`font-semibold ${
                            resp.isCorrect 
                              ? "text-emerald-500" 
                              : resp.selectedOptionId === "timeout" 
                                ? "text-rose-450 italic" 
                                : "text-rose-500"
                          }`}>
                            {resp.selectedOptionId === "timeout" ? "Timeout / No Response" : resp.selectedOptionId?.toUpperCase()}
                          </span>
                        </div>

                        {!resp.isCorrect && (
                          <div className="flex items-center space-x-2">
                            <span className={`font-mono text-[10px] uppercase ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
                              Correct Answer:
                            </span>
                            <span className="text-emerald-500 font-semibold">
                              {/* Retrieve the correct option character based on data index if needed, or simply label it A/B/C/D */}
                              {PXT_ITEMS[index].options?.find(o => o.isCorrect)?.id.toUpperCase()} (
                              {PXT_ITEMS[index].options?.find(o => o.isCorrect)?.text})
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                  </div>
                );
              })}
            </div>
          </div>

        </div>
      </div>
    );
  }

  if (currentReviewResult && currentReviewResult.pecResult) {
    const { dimensionScores, responses, completedAt } = currentReviewResult.pecResult;

    let maxDimensionId = "intrapersonal_regulation";
    if (dimensionScores.interpersonal_empathy > dimensionScores.intrapersonal_regulation) {
      maxDimensionId = "interpersonal_empathy";
    }

    const PEC_ARCHETYPES: Record<string, { title: string; desc: string; icon: any; color: string }> = {
      intrapersonal_regulation: {
        title: "Intrapersonal Self-Regulating Anchor",
        desc: "You have a superb capacity to monitor, calm, and redirect your own emotional reactions under intense professional stress. You handle bugs, crises, and setbacks by keeping your focus high and applying cognitive reframing.",
        icon: Activity,
        color: "slate"
      },
      interpersonal_empathy: {
        title: "Interpersonal Empathic Integrator",
        desc: "You excel at identifying, mirroring, and validating the feelings and perspectives of your peers. You build strong psychological safety by staying present, supporting teammates, and noticing silent distress.",
        icon: Heart,
        color: "slate"
      }
    };

    const activeArchetype = PEC_ARCHETYPES[maxDimensionId] || PEC_ARCHETYPES.intrapersonal_regulation;
    const ArchIcon = activeArchetype.icon;

    const localPecDims = [
      { id: "intrapersonal_regulation", name: "Intrapersonal Regulation", desc: "The capacity to manage, redirect, and constructively leverage your own emotions." },
      { id: "interpersonal_empathy", name: "Interpersonal Empathy", desc: "The capability to tune into, mirror, and validate the emotional experiences of peers." }
    ];

    const getAgreementText = (val: number) => {
      if (val === 1) return "Strongly Disagree";
      if (val === 2) return "Disagree";
      if (val === 3) return "Neutral";
      if (val === 4) return "Agree";
      return "Strongly Agree";
    };

    return (
      <div id="pec-results-review" className={`min-h-screen transition-colors duration-200 ${isDarkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"} p-4 md:p-8 font-sans overflow-y-auto`}>
        <div className="max-w-4xl mx-auto space-y-6">
          
          {/* Breadcrumb / Return */}
          <div className="flex items-center justify-between">
            <button
              onClick={onClearActiveResult}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg border text-xs font-mono font-bold cursor-pointer transition-colors ${
                isDarkMode 
                  ? "bg-slate-900 border-slate-800 text-slate-300 hover:text-white hover:bg-slate-850" 
                  : "bg-white border-slate-200 text-slate-600 hover:text-slate-950 hover:bg-slate-50 shadow-sm"
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Portfolio</span>
            </button>
            <span className={`text-[10px] font-mono ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
              COMPLETED: {completedAt}
            </span>
          </div>

          {/* Title Header Block */}
          <div className={`p-6 md:p-8 rounded-2xl border transition-all ${
            isDarkMode 
              ? "bg-slate-900/40 border-slate-850 shadow-xl shadow-black/30" 
              : "bg-white border-slate-200 shadow-lg shadow-slate-150/20"
          } space-y-4 text-left`}>
            <div className="flex items-center space-x-3">
              <div className={`p-2.5 rounded-xl ${
                isDarkMode ? "bg-slate-900 border border-slate-800 text-slate-100" : "bg-slate-900 text-white"
              }`}>
                <Activity className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <h1 className="text-xl md:text-2xl font-bold tracking-tight">Profile of Emotion (PEC) Report</h1>
                <p className={`text-xs font-mono ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                  INTRAPERSONAL REGULATION & INTERPERSONAL EMPATHY STATES
                </p>
              </div>
            </div>
            <p className={`text-xs leading-relaxed max-w-2xl ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
              This report synthesizes your emotional competence self-reflection responses across intrapersonal and interpersonal dynamics.
              Rather than traditional success marks, this measures how frequently you regulate your own emotional state and empathetically mirror others to drive mindful communication.
            </p>
          </div>

          {/* Bespoke Archetype Spotlight Card */}
          <div className={`p-6 rounded-2xl border text-left flex flex-col md:flex-row items-start md:items-center gap-6 transition-colors duration-200 ${
            isDarkMode ? "bg-slate-900/60 border-slate-850" : "bg-white border-slate-200 shadow-sm"
          }`}>
            <div className={`p-5 rounded-2xl shrink-0 ${
              isDarkMode ? "bg-slate-950 border border-slate-800 text-slate-100" : "bg-slate-900 text-white border border-slate-950"
            }`}>
              <ArchIcon className="w-10 h-10" />
            </div>
            <div className="space-y-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-500">
                Primary Emotional Competence Archetype
              </span>
              <h2 className={`text-lg md:text-xl font-extrabold tracking-tight ${isDarkMode ? "text-slate-100" : "text-slate-900"}`}>
                {activeArchetype.title}
              </h2>
              <p className={`text-xs leading-relaxed ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
                {activeArchetype.desc}
              </p>
            </div>
          </div>

          {/* Score Grids */}
          <div className={`p-6 rounded-2xl border space-y-6 text-left transition-colors duration-200 ${
            isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200 shadow-sm"
          }`}>
            <div>
              <h3 className={`text-xs font-mono font-bold uppercase tracking-wider ${isDarkMode ? "text-slate-300" : "text-slate-800"}`}>
                Competency Dimension Analysis
              </h3>
              <p className={`text-[11px] font-sans ${isDarkMode ? "text-slate-500" : "text-slate-400"} mt-1`}>
                Average agreement rating scores across each cluster (range 1.00 to 5.00)
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {localPecDims.map((dim) => {
                const score = dimensionScores[dim.id] ?? 3;
                const percent = Math.min(100, Math.max(0, ((score - 1) / 4) * 100));
                
                let dimIcon = Activity;
                if (dim.id === "interpersonal_empathy") dimIcon = Heart;
                const DimIcon = dimIcon;

                return (
                  <div key={dim.id} className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center space-x-2">
                        <DimIcon className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                        <span className={`font-bold ${isDarkMode ? "text-slate-200" : "text-slate-800"}`}>
                          {dim.name}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 font-bold">
                        {score.toFixed(2)} / 5.0
                      </span>
                    </div>

                    <div className="flex items-center">
                      <div className={`flex-1 h-2 rounded-full overflow-hidden ${isDarkMode ? "bg-slate-950" : "bg-slate-100"}`}>
                        <div 
                          className="h-full bg-slate-800 dark:bg-slate-200 rounded-full transition-all duration-500"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                    <p className={`text-[10px] font-sans leading-normal ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
                      {dim.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Statement breakdown */}
          <div className={`p-6 rounded-2xl border space-y-4 text-left transition-colors duration-200 ${
            isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200 shadow-sm"
          }`}>
            <h3 className={`text-xs font-mono font-bold uppercase tracking-wider flex items-center space-x-2 ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
              <CheckCircle className="w-4 h-4 text-slate-500 dark:text-slate-400" />
              <span>Detailed Statement Analysis</span>
            </h3>

            <div className="space-y-3">
              {responses.map((resp) => (
                <div 
                  key={resp.statementId}
                  className={`p-3 rounded-xl border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                    isDarkMode ? "bg-slate-950/40 border-slate-850" : "bg-slate-50/50 border-slate-150"
                  }`}
                >
                  <div className="space-y-1">
                    <span className="text-[9px] font-mono tracking-wider font-bold block uppercase text-slate-500 dark:text-slate-400">
                      {resp.dimension.replace("_", " ")}
                    </span>
                    <p className={isDarkMode ? "text-slate-300" : "text-slate-700"}>
                      "{resp.statementText}"
                    </p>
                  </div>

                  {/* Rating indicator */}
                  <div className="shrink-0 flex items-center space-x-3 self-start sm:self-center">
                    <span className="text-[9px] font-mono px-2 py-0.5 rounded border uppercase tracking-wider font-bold bg-slate-900/10 dark:bg-slate-100/10 text-slate-700 dark:text-slate-300 border-slate-300/30 dark:border-slate-800/50">
                      {getAgreementText(resp.score)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    );
  }

  if (currentReviewResult && currentReviewResult.ppaResult) {
    const { dimensionScores, responses, completedAt } = currentReviewResult.ppaResult;

    // Find highest scoring dimension based on Difference Score
    let maxDimensionId: "D" | "I" | "S" | "C" = "D";
    let maxDiffVal = dimensionScores.D.difference;
    (["I", "S", "C"] as const).forEach(dim => {
      if (dimensionScores[dim].difference > maxDiffVal) {
        maxDiffVal = dimensionScores[dim].difference;
        maxDimensionId = dim;
      }
    });

    const PPA_ARCHETYPES: Record<"D" | "I" | "S" | "C", { title: string; desc: string; icon: any; color: string }> = {
      D: {
        title: "The Challenger / Developer (Dominance)",
        desc: "You are intensely results-driven, self-reliant, and daring. You excel in taking calculated risks, making bold decisions, and driving projects over the finish line. Under pressure, you focus purely on efficiency and overcoming obstacles.",
        icon: Award,
        color: "indigo"
      },
      I: {
        title: "The Influencer / Promoter (Influence)",
        desc: "You are highly persuasive, optimistic, and charming. You lead through verbal inspiration, enthusiastic relationships, and community alignment. You thrive in collaborative setups where communication is transparent and celebratory.",
        icon: Sparkles,
        color: "yellow"
      },
      S: {
        title: "The Supporter / Coordinator (Steadiness)",
        desc: "You are exceptionally calm, patient, and cooperative. You excel in creating steady, harmonious workspaces, providing constant support to team members, and ensuring consistent high-quality delivery without friction.",
        icon: Heart,
        color: "rose"
      },
      C: {
        title: "The Analyzer / Perfectionist (Compliance)",
        desc: "You are meticulous, precise, and systematic. You are motivated by high-principled standards, analytical accuracy, and clean-cut execution. You ensure code, products, and configurations are absolutely flawless.",
        icon: ShieldCheck,
        color: "emerald"
      }
    };

    const activeArchetype = PPA_ARCHETYPES[maxDimensionId];
    const ArchIcon = activeArchetype.icon;

    const localPpaDims = [
      { id: "D", name: "Dominance (D)", desc: "Assertive, goal-driven focus, direct challenge resolution, and rapid delivery under pressure.", colorClass: "bg-indigo-600 border-indigo-500" },
      { id: "I", name: "Influence (I)", desc: "Inspiring communication, outgoing team building, warmth, and active peer persuasion.", colorClass: "bg-yellow-500 border-yellow-400" },
      { id: "S", name: "Steadiness (S)", desc: "Patience, consistent pacing, supportive harmony, and stable team coordination.", colorClass: "bg-rose-500 border-rose-400" },
      { id: "C", name: "Compliance (C)", desc: "Analytical precision, rigorous quality focus, systematic standard compliance, and structure.", colorClass: "bg-emerald-600 border-emerald-500" }
    ];

    return (
      <div id="ppa-results-review" className={`min-h-screen transition-colors duration-200 ${isDarkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"} p-4 md:p-8 font-sans overflow-y-auto`}>
        <div className="max-w-4xl mx-auto space-y-6">
          
          {/* Breadcrumb / Return */}
          <div className="flex items-center justify-between">
            <button
              onClick={onClearActiveResult}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg border text-xs font-mono font-bold cursor-pointer transition-colors ${
                isDarkMode 
                  ? "bg-slate-900 border-slate-800 text-slate-300 hover:text-white hover:bg-slate-850" 
                  : "bg-white border-slate-200 text-slate-600 hover:text-slate-950 hover:bg-slate-50 shadow-sm"
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Portfolio</span>
            </button>
            <span className={`text-[10px] font-mono ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
              COMPLETED: {completedAt}
            </span>
          </div>

          {/* Title Header Block */}
          <div className={`p-6 md:p-8 rounded-2xl border transition-all text-left ${
            isDarkMode 
              ? "bg-slate-900/40 border-slate-850 shadow-xl shadow-black/30" 
              : "bg-white border-slate-200 shadow-lg shadow-slate-150/20"
          } space-y-4`}>
            <div className="flex items-center space-x-3">
              <div className={`p-2.5 rounded-xl ${
                isDarkMode ? "bg-slate-900 border border-slate-800 text-slate-100" : "bg-slate-900 text-white"
              }`}>
                <ShieldCheck className="w-6 h-6 text-slate-500 dark:text-slate-400" />
              </div>
              <div>
                <h1 className="text-xl md:text-2xl font-bold tracking-tight">Thomas International PPA Profile Report</h1>
                <p className={`text-xs font-mono ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                  DISC BEHAVIORAL PROFILE & COMPLIANCE ASSESSMENT
                </p>
              </div>
            </div>
            <p className={`text-xs leading-relaxed max-w-2xl ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
              This report compiles your 24 forced-choice quartets responses. PPA measures three distinct behavioral profiles:
              your <strong>Self-Image</strong> (how you see yourself), your <strong>Work Mask</strong> (how you adapt to job demands),
              and your <strong>Core Behavior</strong> (your natural instinct under pressure).
            </p>
          </div>

          {/* Archetype Spotlight Card */}
          <div className={`p-6 rounded-2xl border text-left flex flex-col md:flex-row items-start md:items-center gap-6 transition-colors duration-200 ${
            isDarkMode ? "bg-slate-900/60 border-slate-850" : "bg-white border-slate-200 shadow-sm"
          }`}>
            <div className={`p-5 rounded-2xl shrink-0 ${
              isDarkMode ? "bg-slate-950 border border-slate-800 text-slate-100" : "bg-slate-900 text-white border border-slate-950"
            }`}>
              <ArchIcon className="w-10 h-10 text-indigo-500 dark:text-indigo-400 animate-pulse" />
            </div>
            <div className="space-y-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-indigo-500 dark:text-indigo-400">
                Primary Natural Behavioral Archetype (Profile III)
              </span>
              <h2 className={`text-lg md:text-xl font-extrabold tracking-tight ${isDarkMode ? "text-slate-100" : "text-slate-900"}`}>
                {activeArchetype.title}
              </h2>
              <p className={`text-xs leading-relaxed ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
                {activeArchetype.desc}
              </p>
            </div>
          </div>

          {/* Three Profiles Side-by-Side (Self-Image, Work Mask, Core) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
            {/* Profile I: Self Image */}
            <div className={`p-5 rounded-2xl border ${isDarkMode ? "bg-slate-900/40 border-slate-850" : "bg-white border-slate-200 shadow-sm"}`}>
              <h3 className="text-xs font-mono font-bold text-slate-500 uppercase mb-3">
                Profile I: Self-Image (MOST)
              </h3>
              <div className="space-y-2.5">
                {localPpaDims.map(dim => {
                  const scoreObj = dimensionScores[dim.id as "D" | "I" | "S" | "C"];
                  return (
                    <div key={dim.id} className="text-xs space-y-1">
                      <div className="flex justify-between">
                        <span className="font-bold">{dim.name}</span>
                        <span className="font-mono text-[10px]">{scoreObj.most} pts</span>
                      </div>
                      <div className={`h-1.5 rounded-full ${isDarkMode ? "bg-slate-950" : "bg-slate-100"}`}>
                        <div 
                          className="h-full bg-indigo-500 rounded-full" 
                          style={{ width: `${(scoreObj.most / 24) * 100}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Profile II: Work Mask */}
            <div className={`p-5 rounded-2xl border ${isDarkMode ? "bg-slate-900/40 border-slate-850" : "bg-white border-slate-200 shadow-sm"}`}>
              <h3 className="text-xs font-mono font-bold text-slate-500 uppercase mb-3">
                Profile II: Work Mask (LEAST)
              </h3>
              <div className="space-y-2.5">
                {localPpaDims.map(dim => {
                  const scoreObj = dimensionScores[dim.id as "D" | "I" | "S" | "C"];
                  return (
                    <div key={dim.id} className="text-xs space-y-1">
                      <div className="flex justify-between">
                        <span className="font-bold">{dim.name}</span>
                        <span className="font-mono text-[10px]">{scoreObj.least} pts</span>
                      </div>
                      <div className={`h-1.5 rounded-full ${isDarkMode ? "bg-slate-950" : "bg-slate-100"}`}>
                        <div 
                          className="h-full bg-rose-500 rounded-full" 
                          style={{ width: `${(scoreObj.least / 24) * 100}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Profile III: Core Behavior */}
            <div className={`p-5 rounded-2xl border ${isDarkMode ? "bg-slate-900 border-indigo-950/40" : "bg-indigo-50/20 border-indigo-150"}`}>
              <h3 className="text-xs font-mono font-bold text-indigo-500 dark:text-indigo-400 uppercase mb-3">
                Profile III: Core Behavior (DIFF)
              </h3>
              <div className="space-y-2.5">
                {localPpaDims.map(dim => {
                  const scoreObj = dimensionScores[dim.id as "D" | "I" | "S" | "C"];
                  // Diff ranges from -24 to +24. Center is 0.
                  const isPositive = scoreObj.difference >= 0;

                  return (
                    <div key={dim.id} className="text-xs space-y-1">
                      <div className="flex justify-between">
                        <span className="font-extrabold text-indigo-950 dark:text-indigo-300">{dim.name}</span>
                        <span className={`font-mono text-[10px] font-bold ${isPositive ? "text-emerald-500" : "text-rose-500"}`}>
                          {isPositive ? `+${scoreObj.difference}` : scoreObj.difference}
                        </span>
                      </div>
                      <div className={`h-1.5 rounded-full relative ${isDarkMode ? "bg-slate-950" : "bg-slate-100"}`}>
                        {/* Center marker */}
                        <div className={`absolute top-0 bottom-0 left-1/2 w-0.5 ${isDarkMode ? "bg-slate-800" : "bg-slate-300"}`} />
                        <div 
                          className={`h-full rounded-full transition-all ${isPositive ? "bg-emerald-500" : "bg-rose-500"}`} 
                          style={{ 
                            width: `${(Math.abs(scoreObj.difference) / 48) * 100}%`,
                            marginLeft: isPositive ? "50%" : `${50 - ((Math.abs(scoreObj.difference) / 48) * 100)}%`
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Dimension Details Stack */}
          <div className={`p-6 rounded-2xl border space-y-6 text-left transition-colors duration-200 ${
            isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200 shadow-sm"
          }`}>
            <div>
              <h3 className={`text-xs font-mono font-bold uppercase tracking-wider ${isDarkMode ? "text-slate-300" : "text-slate-800"}`}>
                DISC Competency Cluster Breakdown
              </h3>
              <p className={`text-[11px] font-sans ${isDarkMode ? "text-slate-500" : "text-slate-400"} mt-1`}>
                Complete details on how your natural behavioral tendencies operate in various contexts
              </p>
            </div>

            <div className="space-y-4">
              {localPpaDims.map(dim => {
                const scoreObj = dimensionScores[dim.id as "D" | "I" | "S" | "C"];
                const diffLabel = scoreObj.difference >= 0 ? `+${scoreObj.difference}` : `${scoreObj.difference}`;

                return (
                  <div key={dim.id} className="p-4 rounded-xl border dark:border-slate-850 dark:bg-slate-950/20 bg-slate-50/30 border-slate-150 space-y-2">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center space-x-2">
                        <div className={`w-2 h-2 rounded-full ${dim.colorClass.split(" ")[0]}`} />
                        <span className="text-xs font-bold font-mono">{dim.name}</span>
                      </div>
                      <div className="flex items-center space-x-2 font-mono text-[10px]">
                        <span className="text-slate-400">MOST: {scoreObj.most}</span>
                        <span className="text-slate-400">•</span>
                        <span className="text-slate-400">LEAST: {scoreObj.least}</span>
                        <span className="text-slate-400">•</span>
                        <span className={`font-bold ${scoreObj.difference >= 0 ? "text-emerald-500" : "text-rose-500"}`}>
                          DIFF: {diffLabel}
                        </span>
                      </div>
                    </div>
                    <p className={`text-[11px] leading-relaxed ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
                      {dim.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 24 Quartets audit trail */}
          <div className={`p-6 rounded-2xl border space-y-4 text-left transition-colors duration-200 ${
            isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200 shadow-sm"
          }`}>
            <h3 className={`text-xs font-mono font-bold uppercase tracking-wider flex items-center space-x-2 ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
              <CheckCircle className="w-4 h-4 text-indigo-500" />
              <span>Full Forced-Choice Audit Trail</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[350px] overflow-y-auto pr-1">
              {responses.map((resp, idx) => (
                <div 
                  key={resp.quartetId}
                  className={`p-3 rounded-xl border text-xs flex flex-col justify-between gap-2.5 transition-colors ${
                    isDarkMode ? "bg-slate-950/40 border-slate-850" : "bg-slate-50/50 border-slate-150"
                  }`}
                >
                  <span className="text-[9px] font-mono tracking-wider font-bold block uppercase text-slate-500">
                    QUARTET MODULE {resp.quartetId}
                  </span>
                  
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center space-x-1">
                      <span className="p-0.5 rounded bg-emerald-950/30 dark:bg-emerald-50 text-emerald-500 dark:text-emerald-700 font-mono text-[8px] font-bold"><Plus className="w-2.5 h-2.5 inline" /></span>
                      <span className={`font-bold ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>{resp.mostWord}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <span className="p-0.5 rounded bg-rose-950/30 dark:bg-rose-50 text-rose-500 dark:text-rose-700 font-mono text-[8px] font-bold"><Minus className="w-2.5 h-2.5 inline" /></span>
                      <span className={`font-bold ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>{resp.leastWord}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    );
  }

  if (currentReviewResult && currentReviewResult.eqResult) {
    const { dimensionScores, responses, completedAt } = currentReviewResult.eqResult;

    // Find highest scoring dimension for Archetype
    let maxDimensionId = "empathy";
    let maxScoreVal = -999;
    Object.entries(dimensionScores).forEach(([dimId, score]) => {
      const numScore = score as number;
      if (numScore > maxScoreVal) {
        maxScoreVal = numScore;
        maxDimensionId = dimId;
      }
    });

    const EQ_ARCHETYPES: Record<string, { title: string; desc: string; icon: any; color: string }> = {
      empathy: {
        title: "High-Empathy Psychological Safety Catalyst",
        desc: "You have an exceptional capacity to perceive and respect the emotions, perspectives, and unspoken dynamics within your team. You excel at de-escalating interpersonal disputes, ensuring all voices are heard, and maintaining psychological safety.",
        icon: Heart,
        color: "rose"
      },
      stress_tolerance: {
        title: "Crisis Anchor & Composure Master",
        desc: "You exhibit outstanding resilience and emotional composure under pressure. When project deadlines accelerate or system outages occur, you remain focused, rational, and strategic, preventing panic and guiding your team with steady confidence.",
        icon: Shield,
        color: "emerald"
      },
      emotional_awareness: {
        title: "Mindful Navigator & Self-Aware Strategist",
        desc: "You possess a profound understanding of your own emotional states, bodily triggers, and their impact on your decision-making. This self-awareness allows you to navigate personal biases and self-regulate, preventing burnout and ensuring high-integrity leadership.",
        icon: Brain,
        color: "indigo"
      }
    };

    const activeArchetype = EQ_ARCHETYPES[maxDimensionId] || EQ_ARCHETYPES.empathy;
    const ArchIcon = activeArchetype.icon;

    const localEqDims = [
      { id: "empathy", name: "Empathy", desc: "The capacity to perceive, understand, and respect others' emotions." },
      { id: "stress_tolerance", name: "Stress Tolerance", desc: "The ability to withstand pressure and adverse events with composure." },
      { id: "emotional_awareness", name: "Emotional Self-Awareness", desc: "The skill of identifying and understanding your own emotional triggers." }
    ];

    const getFrequencyText = (val: number) => {
      if (val === 1) return "Never";
      if (val === 2) return "Rarely";
      if (val === 3) return "Sometimes";
      if (val === 4) return "Often";
      return "Always";
    };

    return (
      <div id="eq-results-review" className={`min-h-screen transition-colors duration-200 ${isDarkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"} p-4 md:p-8 font-sans overflow-y-auto`}>
        <div className="max-w-4xl mx-auto space-y-6">
          
          {/* Breadcrumb / Return */}
          <div className="flex items-center justify-between">
            <button
              onClick={onClearActiveResult}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg border text-xs font-mono font-bold cursor-pointer transition-colors ${
                isDarkMode 
                  ? "bg-slate-900 border-slate-800 text-slate-300 hover:text-white hover:bg-slate-850" 
                  : "bg-white border-slate-200 text-slate-600 hover:text-slate-950 hover:bg-slate-50 shadow-sm"
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Portfolio</span>
            </button>
            <span className={`text-[10px] font-mono ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
              COMPLETED: {completedAt}
            </span>
          </div>

          {/* Title Header Block */}
          <div className={`p-6 md:p-8 rounded-2xl border transition-all ${
            isDarkMode 
              ? "bg-slate-900/40 border-slate-850 shadow-xl shadow-black/30" 
              : "bg-white border-slate-200 shadow-lg shadow-slate-150/20"
          } space-y-4 text-left`}>
            <div className="flex items-center space-x-3">
              <div className={`p-2.5 rounded-xl ${
                isDarkMode ? "bg-indigo-950/40 text-indigo-400" : "bg-indigo-50 text-indigo-600"
              }`}>
                <Activity className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <h1 className="text-xl md:text-2xl font-bold tracking-tight">EQ-i 2.0 Emotional Intelligence Report</h1>
                <p className={`text-xs font-mono ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                  BEHAVIORAL SELF-REFLECTION & COPING DISCIPLINE
                </p>
              </div>
            </div>
            <p className={`text-xs leading-relaxed max-w-2xl ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
              This report synthesizes your emotional intelligence self-reflection responses across key performance-supporting competencies.
              Rather than traditional success marks, this measures how frequently you manifest empathy, stress tolerance, and mindful emotional awareness in your day-to-day work activities.
            </p>
          </div>

          {/* Bespoke Archetype Spotlight Card */}
          <div className={`p-6 rounded-2xl border text-left flex flex-col md:flex-row items-start md:items-center gap-6 transition-colors duration-200 ${
            isDarkMode ? "bg-slate-900/60 border-slate-850" : "bg-white border-slate-200 shadow-sm"
          }`}>
            <div className={`p-5 rounded-2xl shrink-0 ${
              isDarkMode ? "bg-indigo-950/30 text-indigo-400 border border-indigo-900/30" : "bg-indigo-50 text-indigo-600 border border-indigo-100"
            }`}>
              <ArchIcon className="w-10 h-10" />
            </div>
            <div className="space-y-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-indigo-500">
                Primary EQ Competency Archetype
              </span>
              <h2 className={`text-lg md:text-xl font-extrabold tracking-tight ${isDarkMode ? "text-slate-100" : "text-slate-900"}`}>
                {activeArchetype.title}
              </h2>
              <p className={`text-xs leading-relaxed ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
                {activeArchetype.desc}
              </p>
            </div>
          </div>

          {/* Score Grids */}
          <div className={`p-6 rounded-2xl border space-y-6 text-left transition-colors duration-200 ${
            isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200 shadow-sm"
          }`}>
            <div>
              <h3 className={`text-xs font-mono font-bold uppercase tracking-wider ${isDarkMode ? "text-slate-300" : "text-slate-800"}`}>
                Competency Dimension Analysis
              </h3>
              <p className={`text-[11px] font-sans ${isDarkMode ? "text-slate-500" : "text-slate-400"} mt-1`}>
                Average frequency rating scores across each cluster (range 1.00 to 5.00)
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {localEqDims.map((dim) => {
                const score = dimensionScores[dim.id] ?? 3;
                // Calculate percentage from 1 to 5 (range of 4)
                const percent = Math.min(100, Math.max(0, ((score - 1) / 4) * 100));
                
                let dimIcon = Brain;
                if (dim.id === "empathy") dimIcon = Heart;
                if (dim.id === "stress_tolerance") dimIcon = Shield;
                const DimIcon = dimIcon;

                return (
                  <div key={dim.id} className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center space-x-2">
                        <DimIcon className="w-3.5 h-3.5 text-indigo-500" />
                        <span className={`font-bold ${isDarkMode ? "text-slate-200" : "text-slate-800"}`}>
                          {dim.name}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-indigo-500 font-bold">
                        {score.toFixed(2)} / 5.0
                      </span>
                    </div>

                    <div className="flex items-center">
                      <div className={`flex-1 h-2 rounded-full overflow-hidden ${isDarkMode ? "bg-slate-950" : "bg-slate-100"}`}>
                        <div 
                          className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-500"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                    <p className={`text-[10px] font-sans leading-normal ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
                      {dim.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Statement breakdown */}
          <div className={`p-6 rounded-2xl border space-y-4 text-left transition-colors duration-200 ${
            isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200 shadow-sm"
          }`}>
            <h3 className={`text-xs font-mono font-bold uppercase tracking-wider flex items-center space-x-2 ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
              <CheckCircle className="w-4 h-4 text-indigo-500" />
              <span>Detailed Statement Analysis</span>
            </h3>

            <div className="space-y-3">
              {responses.map((resp) => (
                <div 
                  key={resp.statementId}
                  className={`p-3 rounded-xl border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                    isDarkMode ? "bg-slate-950/40 border-slate-850" : "bg-slate-50/50 border-slate-150"
                  }`}
                >
                  <div className="space-y-1">
                    <span className={`text-[9px] font-mono tracking-wider font-bold block uppercase ${
                      resp.dimension === "empathy" ? "text-rose-450" : resp.dimension === "stress_tolerance" ? "text-emerald-450" : "text-indigo-450"
                    }`}>
                      {resp.dimension.replace("_", " ")}
                    </span>
                    <p className={isDarkMode ? "text-slate-300" : "text-slate-700"}>
                      "{resp.statementText}"
                    </p>
                  </div>

                  {/* Rating indicator without numeric labels */}
                  <div className="shrink-0 flex items-center space-x-3 self-start sm:self-center">
                    <span className={`text-[9px] font-mono px-2 py-0.5 rounded border uppercase tracking-wider font-bold ${
                      resp.score === 1 ? "bg-rose-950/20 border-rose-900/30 text-rose-400" :
                      resp.score === 2 ? "bg-amber-950/20 border-amber-900/30 text-amber-400" :
                      resp.score === 3 ? "bg-blue-950/20 border-blue-900/30 text-blue-400" :
                      resp.score === 4 ? "bg-emerald-950/20 border-emerald-900/30 text-emerald-400" :
                      "bg-purple-950/20 border-purple-900/30 text-purple-400"
                    }`}>
                      {getFrequencyText(resp.score)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    );
  }

  if (currentReviewResult && currentReviewResult.bvaResult) {
    const { coreValues, desirableValues, irrelevantValues, completedAt } = currentReviewResult.bvaResult;

    const coreList = coreValues.map(id => BVA_VALUES_DICTIONARY.find(v => v.id === id)).filter(Boolean) as BVAValue[];
    const desirableList = desirableValues.map(id => BVA_VALUES_DICTIONARY.find(v => v.id === id)).filter(Boolean) as BVAValue[];
    const irrelevantList = irrelevantValues.map(id => BVA_VALUES_DICTIONARY.find(v => v.id === id)).filter(Boolean) as BVAValue[];

    // Calculate category distribution of core values
    const categoryCounts: Record<string, number> = {};
    coreList.forEach(v => {
      categoryCounts[v.category] = (categoryCounts[v.category] || 0) + 1;
    });

    const categoryGlowColors: Record<string, string> = {
      Survival: "border-red-500/30 shadow-red-950/20 bg-red-950/5 text-red-400",
      Relational: "border-emerald-500/30 shadow-emerald-950/20 bg-emerald-950/5 text-emerald-400",
      Achievement: "border-amber-500/30 shadow-amber-950/20 bg-amber-950/5 text-amber-400",
      Evolution: "border-indigo-500/30 shadow-indigo-950/20 bg-indigo-950/5 text-indigo-400",
      Alignment: "border-blue-500/30 shadow-blue-950/20 bg-blue-950/5 text-blue-400",
      Purpose: "border-purple-500/30 shadow-purple-950/20 bg-purple-950/5 text-purple-400",
    };

    let primaryCategory = "Balanced";
    let maxCount = 0;
    Object.entries(categoryCounts).forEach(([cat, count]) => {
      if (count > maxCount) {
        maxCount = count;
        primaryCategory = cat;
      }
    });

    const profilesMap: Record<string, { title: string; desc: string; icon: any }> = {
      Survival: {
        title: "Operational Safeguard & Stability Architect",
        desc: "Your core focus centers on stability, security, quality preservation, and steady systems operations. You prioritize risk management, resource conservation, and reliable execution structures.",
        icon: ShieldCheck
      },
      Relational: {
        title: "Collaborative Team Harmony Facilitator",
        desc: "Your values highlight deep empathy, community, trust, and shared prosperity. You prioritize fostering inclusive professional relations, high trust psychological safety, and cohesive teamwork.",
        icon: Heart
      },
      Achievement: {
        title: "High-Velocity Output Optimizer",
        desc: "You are highly driven by excellence, speed, results execution, and mastery of craftsmanship. You prioritize rapid delivery cycles, operational precision, and elite execution standards.",
        icon: Award
      },
      Evolution: {
        title: "Adaptive Disruptor & Strategic Innovator",
        desc: "Your core driver centers on curiosity, autonomy, change, and continuous growth. You thrive in complex, evolving workspaces and prioritize creating original, useful ideas with full execution freedom.",
        icon: Sparkles
      },
      Alignment: {
        title: "Symmetrical Transparency Director",
        desc: "You prioritize open information sharing, fairness, synergy, and deep mission-centric alignment. You look for holistic integrations where system actions and corporate values perfectly align.",
        icon: Layers
      },
      Purpose: {
        title: "Ethical Visionary & Principled Leader",
        desc: "Your values represent deep principled stewardship, truth, courage, and systemic vision. You aim to lead with honest conviction, guiding others towards long-term meaningful impact.",
        icon: Compass
      },
      Balanced: {
        title: "Multidimensional Strategic Generalist",
        desc: "You maintain a highly diverse balance of personal values across survival stability, relational trust, creative evolution, and purposeful integrity. This gives you high versatility in complex multi-stakeholder corporate structures.",
        icon: Sliders
      }
    };

    const profile = profilesMap[primaryCategory] || profilesMap.Balanced;
    const ProfileIcon = profile.icon;

    return (
      <div id="bva-results-dashboard" className={`min-h-screen transition-colors duration-200 ${isDarkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"} p-4 md:p-8 font-sans overflow-y-auto`}>
        <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
          
          {/* Breadcrumb / Return */}
          <div className="flex items-center justify-between">
            <button
              id="back-to-catalog"
              onClick={() => {
                setSelectedHistoryResult(null);
                onClearActiveResult();
              }}
              className={`flex items-center space-x-2 text-xs font-mono transition-colors cursor-pointer ${isDarkMode ? "text-slate-400 hover:text-slate-100" : "text-slate-600 hover:text-slate-900"}`}
            >
              <RotateCcw className="w-4 h-4" />
              <span>Back to Assessment Catalog</span>
            </button>
            <div className="flex items-center space-x-4">
              <button
                onClick={toggleTheme}
                className={`p-1.5 rounded transition-colors ${isDarkMode ? "bg-slate-900 hover:bg-slate-800 text-yellow-400" : "bg-white hover:bg-slate-200 text-slate-600 border border-slate-200 shadow-sm"}`}
                title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
              >
                {isDarkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              </button>
              <span className={`text-[10px] font-mono uppercase ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
                Barrett values profile // Verified
              </span>
            </div>
          </div>

          {/* Banner */}
          <div className={`p-6 md:p-8 rounded-xl border flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden transition-colors duration-200 ${isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200 shadow-sm"}`}>
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/5 rounded-full blur-3xl -z-0"></div>
            <div className="space-y-3 z-10 text-center md:text-left flex-1">
              <span className={`px-2.5 py-1 text-[10px] font-mono rounded border uppercase font-bold ${isDarkMode ? "bg-indigo-950/80 text-indigo-400 border-indigo-800/40" : "bg-indigo-50 text-indigo-600 border-indigo-200"}`}>
                Professional Values Assessment (BVA)
              </span>
              <h2 className={`text-xl md:text-2xl font-bold tracking-tight ${isDarkMode ? "text-slate-100" : "text-slate-850"}`}>
                {currentReviewResult.testTitle}
              </h2>
              <p className={`text-xs leading-relaxed max-w-lg ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
                Your values allocation cards have been compiled into a professional consciousness profile. Below is your core driving style, category density, and auxiliary values catalog.
              </p>
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 pt-2 font-mono text-xs text-slate-400">
                <div className={`flex items-center space-x-1.5 px-2.5 py-1 rounded border transition-colors ${isDarkMode ? "bg-slate-950 border-slate-800" : "bg-slate-50 border-slate-200"}`}>
                  <Clock3 className="w-3.5 h-3.5 text-indigo-500" />
                  <span className={isDarkMode ? "text-slate-400" : "text-slate-600"}>Completed At: <strong className={isDarkMode ? "text-slate-200" : "text-slate-800"}>{completedAt}</strong></span>
                </div>
                <div className={`flex items-center space-x-1.5 px-2.5 py-1 rounded border transition-colors ${isDarkMode ? "bg-slate-950 border-slate-800" : "bg-slate-50 border-slate-200"}`}>
                  <BookOpenCheck className="w-3.5 h-3.5 text-emerald-500" />
                  <span className={isDarkMode ? "text-slate-400" : "text-slate-600"}>Sorted Items: <strong className={isDarkMode ? "text-slate-200" : "text-slate-800"}>{coreList.length + desirableList.length + irrelevantList.length} / 100</strong></span>
                </div>
              </div>
            </div>

            {/* Profile Avatar Badge */}
            <div className={`flex flex-col items-center justify-center space-y-2 shrink-0 z-10 p-6 rounded-lg border w-44 transition-colors duration-200 ${isDarkMode ? "bg-slate-950 border-slate-800" : "bg-slate-50 border-slate-200"}`}>
              <div className={`w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-colors ${isDarkMode ? "bg-indigo-950 border-indigo-500/30 shadow-indigo-950/40" : "bg-indigo-50 border-indigo-200 shadow-indigo-100"}`}>
                <ProfileIcon className="w-7 h-7 text-indigo-500" />
              </div>
              <div className="text-center">
                <span className={`text-[10px] font-mono uppercase block ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>Primary Archetype</span>
                <span className={`text-xs font-bold ${isDarkMode ? "text-slate-200" : "text-slate-850"}`}>{primaryCategory}</span>
              </div>
            </div>
          </div>

          {/* Personality Archetype Analysis */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            <div className={`col-span-1 md:col-span-12 p-6 rounded-lg border space-y-4 transition-colors duration-200 ${isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200 shadow-sm"}`}>
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded border transition-colors ${isDarkMode ? "bg-indigo-950/80 border-indigo-800/40 text-indigo-400" : "bg-indigo-50 border-indigo-100 text-indigo-600"}`}>
                  <ProfileIcon className="w-5 h-5" />
                </div>
                <div>
                  <span className={`text-[10px] font-mono uppercase ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>Values Driver Evaluation</span>
                  <h3 className="text-base font-bold text-indigo-500">{profile.title}</h3>
                </div>
              </div>
              <p className={`text-xs leading-relaxed font-sans pt-1 ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
                {profile.desc}
              </p>
              <div className={`p-3 rounded border text-[11px] leading-relaxed italic transition-colors ${isDarkMode ? "bg-slate-950 border-slate-850/80 text-slate-400" : "bg-slate-50 border-slate-150 text-slate-600"}`}>
                <strong>Assessor Executive Summary:</strong> Professional values form the sub-surface blueprint for action. In stressful scenarios or resource shortages, your primary alignment is guided by {primaryCategory} priorities. This helps you maintain alignment with teams that share similar drivers.
              </div>
            </div>
          </div>

          {/* Core Values & Category Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* Core Values Cards */}
            <div className="col-span-1 md:col-span-7 space-y-3">
              <h3 className={`text-xs font-mono font-bold uppercase tracking-wider flex items-center space-x-1.5 ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                <Star className="w-4 h-4 text-indigo-500 fill-indigo-500/20" />
                <span>Primary Core Values (Top 5)</span>
              </h3>

              <div className="space-y-2.5">
                {coreList.map((item, idx) => (
                  <div 
                    key={item.id} 
                    className={`p-3.5 border rounded-xl flex items-start justify-between space-x-4 transition-all ${
                      isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200 shadow-sm"
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-mono font-bold text-slate-400">0{idx + 1}.</span>
                        <span className={`text-sm font-bold ${isDarkMode ? "text-slate-200" : "text-slate-800"}`}>{item.word}</span>
                      </div>
                      <p className={`text-xs font-sans leading-relaxed ${isDarkMode ? "text-slate-400" : "text-slate-550"}`}>
                        "{item.definition}"
                      </p>
                    </div>
                    <span className={`text-[9px] font-mono px-2 py-0.5 rounded border shrink-0 ${isDarkMode ? "bg-slate-950 border-slate-800 text-slate-400" : "bg-slate-50 border-slate-205 text-slate-550"}`}>
                      {item.category}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Consciousness Category Distribution */}
            <div className={`col-span-1 md:col-span-5 p-5 rounded-lg border space-y-4 transition-colors duration-200 ${isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200 shadow-sm"}`}>
              <h3 className={`text-xs font-mono font-bold uppercase tracking-wider ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                Category Distribution
              </h3>

              <div className="space-y-3.5 pt-1 text-xs">
                {["Survival", "Relational", "Achievement", "Evolution", "Alignment", "Purpose"].map(cat => {
                  const count = categoryCounts[cat] || 0;
                  const percent = (count / 5) * 100;
                  return (
                    <div key={cat} className="space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className={`font-semibold ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>{cat}</span>
                        <span className={`font-mono ${isDarkMode ? "text-slate-500" : "text-slate-405"}`}>{count} / 5</span>
                      </div>
                      <div className={`h-2 w-full rounded-full overflow-hidden border ${isDarkMode ? "bg-slate-950 border-slate-900" : "bg-slate-100 border-slate-150"}`}>
                        <div 
                          className={`h-full rounded-full transition-all duration-1000 ${
                            cat === "Survival" ? "bg-red-500" :
                            cat === "Relational" ? "bg-emerald-500" :
                            cat === "Achievement" ? "bg-amber-500" :
                            cat === "Evolution" ? "bg-indigo-500" :
                            cat === "Alignment" ? "bg-blue-500" : "bg-purple-500"
                          }`}
                          style={{ width: `${percent}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Desirable & Irrelevant Values */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Desirable Values */}
            <div className={`p-4 rounded-lg border space-y-3 flex flex-col justify-between transition-colors duration-200 ${isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200 shadow-sm"}`}>
              <div>
                <h3 className={`text-xs font-mono font-bold uppercase tracking-wider flex items-center space-x-1.5 ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                  <Heart className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Desirable Values Inventory ({desirableList.length})</span>
                </h3>
                <p className="text-[10px] text-slate-500 leading-normal pt-1">
                  These professional values support your lifestyle and work principles.
                </p>
                <div className="flex flex-wrap gap-1.5 pt-3 max-h-40 overflow-y-auto pr-1">
                  {desirableList.length === 0 ? (
                    <span className="text-[11px] text-slate-400 italic">No desirable values selected.</span>
                  ) : (
                    desirableList.map(v => (
                      <span 
                        key={v.id} 
                        className={`text-[10px] border px-2 py-0.5 rounded-full font-sans transition-colors ${isDarkMode ? "bg-slate-950 border-slate-850 text-slate-300" : "bg-slate-50 border-slate-200 text-slate-700"}`}
                        title={v.definition}
                      >
                        {v.word}
                      </span>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Irrelevant Values */}
            <div className={`p-4 rounded-lg border space-y-3 flex flex-col justify-between transition-colors duration-200 ${isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200 shadow-sm"}`}>
              <div>
                <h3 className={`text-xs font-mono font-bold uppercase tracking-wider flex items-center space-x-1.5 ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                  <Trash2 className="w-3.5 h-3.5 text-slate-500" />
                  <span>Irrelevant Values Inventory ({irrelevantList.length})</span>
                </h3>
                <p className="text-[10px] text-slate-500 leading-normal pt-1">
                  These attributes represent low priority factors in your daily leadership.
                </p>
                <div className="flex flex-wrap gap-1.5 pt-3 max-h-40 overflow-y-auto pr-1">
                  {irrelevantList.length === 0 ? (
                    <span className="text-[11px] text-slate-400 italic">No irrelevant values selected.</span>
                  ) : (
                    irrelevantList.map(v => (
                      <span 
                        key={v.id} 
                        className={`text-[10px] border px-2 py-0.5 rounded-full font-sans transition-colors ${isDarkMode ? "bg-slate-950/40 border-slate-900 text-slate-500 line-through" : "bg-slate-50 border-slate-200/60 text-slate-400 line-through"}`}
                        title={v.definition}
                      >
                        {v.word}
                      </span>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    );
  }

  if (currentReviewResult && currentReviewResult.svqResult) {
    const { dimensionScores, responses, completedAt } = currentReviewResult.svqResult;

    // Find highest scoring dimension for Archetype
    let maxDimensionId = "self_direction";
    let maxScoreVal = -999;
    Object.entries(dimensionScores).forEach(([dimId, score]) => {
      const numScore = score as number;
      if (numScore > maxScoreVal) {
        maxScoreVal = numScore;
        maxDimensionId = dimId;
      }
    });

    const SVQ_ARCHETYPES: Record<string, { title: string; desc: string; icon: any; color: string }> = {
      self_direction: {
        title: "Autonomous Innovator & Creative Architect",
        desc: "Your primary motivational driver is intellectual and active independence. You thrive in environments that grant you full creative license to conceive, explore, and deploy original solutions without operational friction.",
        icon: Lightbulb,
        color: "indigo"
      },
      stimulation: {
        title: "High-Beta Change Catalyst & Disruptor",
        desc: "You are highly driven by excitement, novelty, and challenging, high-stakes tasks. You excel in startup environments, rapid turnaround projects, and tackling complex engineering bottlenecks.",
        icon: Zap,
        color: "amber"
      },
      hedonism: {
        title: "Somatic Harmonizer & Well-Being Advocate",
        desc: "You prioritize personal fulfillment, sensory gratification, and professional well-being. For you, high velocity is sub-optimal if the daily journey lacks positive morale, team humor, and work-life balance.",
        icon: Heart,
        color: "rose"
      },
      achievement: {
        title: "Elite Craftsman & High-Performance Driver",
        desc: "Your core driver is demonstrating outstanding competence, mastering technical standards, and delivering top-tier performance. You are motivated by high-velocity metrics, expert credentials, and industry acclaim.",
        icon: Award,
        color: "emerald"
      },
      power: {
        title: "Strategic Director & Systemic Orchestrator",
        desc: "You seek executive steering authority, resource command, and high-level institutional influence. You want to align organizational budgets, tooling standards, and project rosters under a unified vision.",
        icon: Sliders,
        color: "violet"
      },
      security: {
        title: "Risk-Mitigating Stability Guardian",
        desc: "Your focus is on risk containment, predictability, and preserving business continuity. You prioritize strict infrastructure safeguards, rigorous audits, financial health, and job safety.",
        icon: ShieldCheck,
        color: "blue"
      },
      conformity: {
        title: "Sovereign Governance & Compliance Architect",
        desc: "You value respecting executive authority, maintaining team consensus, and conforming to corporate etiquette. You believe high compliance keeps complex organizations secure and structurally sound.",
        icon: Layers,
        color: "orange"
      },
      tradition: {
        title: "Institutional Legacy & Cultural Steward",
        desc: "You hold a deep respect for time-tested legacy systems, historic professional precedents, and organizational customs. You believe in learning from veteran industry elders and avoiding unproven hype.",
        icon: Compass,
        color: "teal"
      },
      benevolence: {
        title: "Reciprocal Loyalty & Team Safety Facilitator",
        desc: "You are motivated by enhancing the immediate welfare of your close teammates. You prioritize deep psychological safety, helpful mentoring, active empathy, and transparent team friendship.",
        icon: Heart,
        color: "pink"
      },
      universalism: {
        title: "Ethical Visionary & Global Sustainability Lead",
        desc: "You champion equal opportunity, ecological responsibility, digital inclusion, and systemic fairness. You believe corporate actions should serve the broader community and promote ethical global welfare.",
        icon: Compass,
        color: "cyan"
      }
    };

    const activeArchetype = SVQ_ARCHETYPES[maxDimensionId] || SVQ_ARCHETYPES.self_direction;
    const ArchetypeIcon = activeArchetype.icon;

    // Map dimension IDs to their corresponding Lucide icons
    const LOCAL_DIMENSION_ICONS: Record<string, any> = {
      self_direction: Lightbulb,
      stimulation: Zap,
      hedonism: Heart,
      achievement: Award,
      power: Sliders,
      security: ShieldCheck,
      conformity: Layers,
      tradition: Compass,
      benevolence: Heart,
      universalism: Compass,
    };

    // Sort dimensions by score descending
    const sortedDimensions = [...SVQ_DIMENSIONS].sort((a, b) => {
      const scoreA = dimensionScores[a.id] ?? 0;
      const scoreB = dimensionScores[b.id] ?? 0;
      return scoreB - scoreA;
    });

    return (
      <div id="svq-results-dashboard" className={`min-h-screen transition-colors duration-200 ${isDarkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"} p-4 md:p-8 font-sans overflow-y-auto`}>
        <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
          
          {/* Breadcrumb / Return */}
          <div className="flex items-center justify-between">
            <button
              id="back-to-catalog"
              onClick={() => {
                setSelectedHistoryResult(null);
                onClearActiveResult();
              }}
              className={`flex items-center space-x-2 text-xs font-mono transition-colors cursor-pointer ${isDarkMode ? "text-slate-400 hover:text-slate-100" : "text-slate-600 hover:text-slate-900"}`}
            >
              <RotateCcw className="w-4 h-4" />
              <span>Back to Assessment Catalog</span>
            </button>
            <div className="flex items-center space-x-4">
              <button
                onClick={toggleTheme}
                className={`p-1.5 rounded transition-colors ${isDarkMode ? "bg-slate-900 hover:bg-slate-800 text-yellow-400" : "bg-white hover:bg-slate-200 text-slate-600 border border-slate-200 shadow-sm"}`}
                title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
              >
                {isDarkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              </button>
              <span className={`text-[10px] font-mono uppercase ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
                Schwartz values profile // Verified
              </span>
            </div>
          </div>

          {/* Banner */}
          <div className={`p-6 md:p-8 rounded-xl border flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden transition-colors duration-200 ${isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200 shadow-sm"}`}>
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/5 rounded-full blur-3xl -z-0"></div>
            <div className="space-y-3 z-10 text-center md:text-left flex-1">
              <span className={`px-2.5 py-1 text-[10px] font-mono rounded border uppercase font-bold ${isDarkMode ? "bg-indigo-950/80 text-indigo-400 border-indigo-800/40" : "bg-indigo-50 text-indigo-600 border-indigo-200"}`}>
                Schwartz Values Questionnaire (SVQ)
              </span>
              <h2 className={`text-xl md:text-2xl font-bold tracking-tight ${isDarkMode ? "text-slate-100" : "text-slate-850"}`}>
                {currentReviewResult.testTitle}
              </h2>
              <p className={`text-xs leading-relaxed max-w-lg ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
                Your universal motivators have been processed through our Schwartz behavioral value framework. Below is your primary motivational archetype, dimension scores, and statement analysis.
              </p>
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 pt-2 font-mono text-xs text-slate-400">
                <div className={`flex items-center space-x-1.5 px-2.5 py-1 rounded border transition-colors ${isDarkMode ? "bg-slate-950 border-slate-800" : "bg-slate-50 border-slate-200"}`}>
                  <Clock3 className="w-3.5 h-3.5 text-indigo-500" />
                  <span className={isDarkMode ? "text-slate-400" : "text-slate-600"}>Completed At: <strong className={isDarkMode ? "text-slate-200" : "text-slate-800"}>{completedAt}</strong></span>
                </div>
                <div className={`flex items-center space-x-1.5 px-2.5 py-1 rounded border transition-colors ${isDarkMode ? "bg-slate-950 border-slate-800" : "bg-slate-50 border-slate-200"}`}>
                  <BookOpenCheck className="w-3.5 h-3.5 text-emerald-500" />
                  <span className={isDarkMode ? "text-slate-400" : "text-slate-600"}>Rated Items: <strong className={isDarkMode ? "text-slate-200" : "text-slate-800"}>{responses.length} / 57</strong></span>
                </div>
              </div>
            </div>

            {/* Profile Avatar Badge */}
            <div className={`flex flex-col items-center justify-center space-y-2 shrink-0 z-10 p-6 rounded-lg border w-44 transition-colors duration-200 ${isDarkMode ? "bg-slate-950 border-slate-800" : "bg-slate-50 border-slate-200"}`}>
              <div className={`w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-colors ${isDarkMode ? "bg-indigo-950 border-indigo-500/30 shadow-indigo-950/40" : "bg-indigo-50 border-indigo-200 shadow-indigo-100"}`}>
                <ArchetypeIcon className="w-7 h-7 text-indigo-500" />
              </div>
              <div className="text-center">
                <span className={`text-[10px] font-mono uppercase block ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>Primary Motivator</span>
                <span className={`text-xs font-bold ${isDarkMode ? "text-slate-200" : "text-slate-850"}`}>
                  {SVQ_DIMENSIONS.find(d => d.id === maxDimensionId)?.name || "Self-Direction"}
                </span>
              </div>
            </div>
          </div>

          {/* Archetype Card */}
          <div className={`p-6 rounded-lg border space-y-4 transition-colors duration-200 ${isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200 shadow-sm"}`}>
            <div className="flex items-center space-x-3">
              <div className={`p-2 rounded border transition-colors bg-indigo-50 dark:bg-indigo-950/80 border-indigo-100 dark:border-indigo-800/40 text-indigo-600 dark:text-indigo-400`}>
                <ArchetypeIcon className="w-5 h-5" />
              </div>
              <div>
                <span className={`text-[10px] font-mono uppercase ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>Corporate Value Alignment</span>
                <h3 className="text-base font-bold text-indigo-500">{activeArchetype.title}</h3>
              </div>
            </div>
            <p className={`text-xs leading-relaxed font-sans pt-1 ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
              {activeArchetype.desc}
            </p>
            <div className={`p-3 rounded border text-[11px] leading-relaxed italic transition-colors ${isDarkMode ? "bg-slate-950 border-slate-850/80 text-slate-400" : "bg-slate-50 border-slate-150 text-slate-600"}`}>
              <strong>Assessor Coaching Summary:</strong> Schwartz universal values dictate how you prioritize decisions when professional goals conflict. As an expert leader, recognizing that teammates are steered by diverse and equal dimensions (e.g., Security vs. Stimulation) helps you craft resonant alignment frameworks and resolve persistent friction.
            </div>
          </div>

          {/* Core Dimensions Hierarchy */}
          <div className={`p-6 rounded-lg border space-y-5 transition-colors duration-200 ${isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200 shadow-sm"}`}>
            <div>
              <h3 className={`text-xs font-mono font-bold uppercase tracking-wider ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                Schwartz Motivational Dimensions Hierarchy
              </h3>
              <p className={`text-[11px] font-sans ${isDarkMode ? "text-slate-500" : "text-slate-400"} mt-1`}>
                Averaged rating score across each value cluster on our asymmetric scale (-1 to +7)
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
              {sortedDimensions.map((dim) => {
                const score = dimensionScores[dim.id] ?? 0;
                // Calculate percentage from -1 to 7 (range of 8)
                const percent = Math.min(100, Math.max(0, ((score + 1) / 8) * 100));
                const DimIcon = LOCAL_DIMENSION_ICONS[dim.id] || HelpCircle;

                return (
                  <div key={dim.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center space-x-2">
                        <DimIcon className="w-3.5 h-3.5 text-indigo-500/80" />
                        <span className={`font-bold ${isDarkMode ? "text-slate-200" : "text-slate-800"}`}>
                          {dim.name}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-indigo-500 font-bold">
                        {score > 0 ? `+${score}` : score} / 7
                      </span>
                    </div>

                    <div className="flex items-center space-x-2.5">
                      <div className={`flex-1 h-2 rounded-full overflow-hidden ${isDarkMode ? "bg-slate-950" : "bg-slate-100"}`}>
                        <div 
                          className="h-full bg-indigo-500 rounded-full transition-all duration-500"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                    <p className={`text-[10px] font-sans leading-normal ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
                      {dim.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Raw Values Collapsible Analysis */}
          <div className={`p-6 rounded-lg border space-y-4 transition-colors duration-200 ${isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200 shadow-sm"}`}>
            <h3 className={`text-xs font-mono font-bold uppercase tracking-wider flex items-center space-x-2 ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
              <Eye className="w-4 h-4 text-indigo-500" />
              <span>Supreme Motivators (Items Rated +6 or +7)</span>
            </h3>

            <div className="space-y-2">
              {responses.filter(r => r.score >= 6).length > 0 ? (
                responses.filter(r => r.score >= 6).map((resp) => (
                  <div 
                    key={resp.statementId}
                    className={`p-2.5 rounded border text-xs flex items-center justify-between gap-4 ${
                      isDarkMode ? "bg-slate-950/40 border-slate-850" : "bg-slate-50/50 border-slate-150"
                    }`}
                  >
                    <span className={isDarkMode ? "text-slate-300" : "text-slate-700"}>
                      "{resp.statementText}"
                    </span>
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded border text-purple-400 border-purple-900/30 bg-purple-950/20 font-bold shrink-0">
                      RATED: +{resp.score}
                    </span>
                  </div>
                ))
              ) : (
                <p className={`text-xs italic ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
                  No statements were rated +6 or +7. Your value spectrum is highly centered.
                </p>
              )}
            </div>
          </div>

        </div>
      </div>
    );
  }

  if (currentReviewResult && currentReviewResult.mercerResult) {
    const { dimensionScores, responses, completedAt } = currentReviewResult.mercerResult;

    // We can count how many lean left vs right
    let leanLeftCount = 0;
    let leanRightCount = 0;
    let balancedCount = 0;

    Object.values(dimensionScores).forEach((score) => {
      const numScore = score as number;
      if (numScore < 3) leanLeftCount++;
      else if (numScore > 3) leanRightCount++;
      else balancedCount++;
    });

    let overallStyle = "Sovereign Generalist Adaptability";
    let styleDesc = "You prefer unstructured, agile environments with high personal agency and a broad task horizon.";

    if (leanRightCount > leanLeftCount) {
      overallStyle = "Structured Process Execution";
      styleDesc = "You prefer clear, standardized procedures, established chain-of-command systems, and deep specialization.";
    } else if (balancedCount >= 5) {
      overallStyle = "Balanced Hybrid Operator";
      styleDesc = "You adapt perfectly to changing conditions, finding equilibrium between autonomy and governance, or team pairing and individual execution.";
    }

    return (
      <div id="mercer-results-dashboard" className={`min-h-screen transition-colors duration-200 ${isDarkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"} p-4 md:p-8 font-sans overflow-y-auto`}>
        <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
          
          {/* Breadcrumb / Return */}
          <div className="flex items-center justify-between">
            <button
              id="back-to-catalog"
              onClick={() => {
                setSelectedHistoryResult(null);
                onClearActiveResult();
              }}
              className={`flex items-center space-x-2 text-xs font-mono transition-colors cursor-pointer ${isDarkMode ? "text-slate-400 hover:text-slate-100" : "text-slate-600 hover:text-slate-900"}`}
            >
              <RotateCcw className="w-4 h-4" />
              <span>Back to Assessment Catalog</span>
            </button>
            <div className="flex items-center space-x-4">
              <button
                onClick={toggleTheme}
                className={`p-1.5 rounded transition-colors ${isDarkMode ? "bg-slate-900 hover:bg-slate-800 text-yellow-400" : "bg-white hover:bg-slate-200 text-slate-600 border border-slate-200 shadow-sm"}`}
                title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
              >
                {isDarkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              </button>
              <span className={`text-[10px] font-mono uppercase ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
                Mercer cultural profile // Verified
              </span>
            </div>
          </div>

          {/* Banner */}
          <div className={`p-6 md:p-8 rounded-xl border flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden transition-colors duration-200 ${isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200 shadow-sm"}`}>
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/5 rounded-full blur-3xl -z-0"></div>
            <div className="space-y-3 z-10 text-center md:text-left flex-1">
              <span className={`px-2.5 py-1 text-[10px] font-mono rounded border uppercase font-bold ${isDarkMode ? "bg-indigo-950/80 text-indigo-400 border-indigo-800/40" : "bg-indigo-50 text-indigo-600 border-indigo-200"}`}>
                Workplace Culture (Mercer)
              </span>
              <h2 className={`text-xl md:text-2xl font-bold tracking-tight ${isDarkMode ? "text-slate-100" : "text-slate-850"}`}>
                {currentReviewResult.testTitle}
              </h2>
              <p className={`text-xs leading-relaxed max-w-lg ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
                Your operational preferences have been mapped against Mercer's corporate cultural dimensions. This profile evaluates your compatibility with different workplace topologies.
              </p>
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 pt-2 font-mono text-xs text-slate-400">
                <div className={`flex items-center space-x-1.5 px-2.5 py-1 rounded border transition-colors ${isDarkMode ? "bg-slate-950 border-slate-800" : "bg-slate-50 border-slate-200"}`}>
                  <Clock3 className="w-3.5 h-3.5 text-indigo-500" />
                  <span className={isDarkMode ? "text-slate-400" : "text-slate-600"}>Completed At: <strong className={isDarkMode ? "text-slate-200" : "text-slate-800"}>{completedAt}</strong></span>
                </div>
                <div className={`flex items-center space-x-1.5 px-2.5 py-1 rounded border transition-colors ${isDarkMode ? "bg-slate-950 border-slate-800" : "bg-slate-50 border-slate-200"}`}>
                  <BookOpenCheck className="w-3.5 h-3.5 text-emerald-500" />
                  <span className={isDarkMode ? "text-slate-400" : "text-slate-600"}>Dimensions Mapped: <strong className={isDarkMode ? "text-slate-200" : "text-slate-800"}>10 / 10</strong></span>
                </div>
              </div>
            </div>

            {/* Profile Avatar Badge */}
            <div className={`flex flex-col items-center justify-center space-y-2 shrink-0 z-10 p-6 rounded-lg border w-48 transition-colors duration-200 ${isDarkMode ? "bg-slate-950 border-slate-800" : "bg-slate-50 border-slate-200"}`}>
              <div className={`w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-colors ${isDarkMode ? "bg-indigo-950 border-indigo-500/30 shadow-indigo-950/40" : "bg-indigo-50 border-indigo-200 shadow-indigo-100"}`}>
                <Compass className="w-7 h-7 text-indigo-500 animate-spin-slow" />
              </div>
              <div className="text-center">
                <span className={`text-[10px] font-mono uppercase block ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>Culture Persona</span>
                <span className={`text-xs font-bold block ${isDarkMode ? "text-slate-200" : "text-slate-850"}`}>
                  {overallStyle}
                </span>
              </div>
            </div>
          </div>

          {/* Persona Card */}
          <div className={`p-6 rounded-lg border space-y-3 transition-colors duration-200 ${isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200 shadow-sm"}`}>
            <h3 className="text-sm font-bold text-indigo-500 uppercase tracking-wider">Culture Match Persona</h3>
            <p className={`text-xs leading-relaxed ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
              {styleDesc}
            </p>
            <div className={`p-3 rounded border text-[11px] leading-relaxed italic transition-colors ${isDarkMode ? "bg-slate-950 border-slate-850/80 text-slate-400" : "bg-slate-50 border-slate-150 text-slate-600"}`}>
              <strong>Operational Alignment Insight:</strong> Organizations are often polarized along different structures (e.g., highly process-governed versus highly autonomous). Your Mercer Profile is designed to guide recruitment conversations, highlighting which specific corporate values will fuel your performance versus which will cause friction.
            </div>
          </div>

          {/* Polarity Matrices */}
          <div className={`p-6 rounded-lg border space-y-6 transition-colors duration-200 ${isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200 shadow-sm"}`}>
            <div>
              <h3 className={`text-xs font-mono font-bold uppercase tracking-wider ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                Workplace Operational Polarities
              </h3>
              <p className={`text-[11px] font-sans ${isDarkMode ? "text-slate-500" : "text-slate-400"} mt-1`}>
                See where your workflows lean relative to our 10 bipolar culture dimensions.
              </p>
            </div>

            <div className="space-y-6">
              {MERCER_DIMENSIONS.map((dim) => {
                const score = dimensionScores[dim.id] ?? 3;
                const pair = responses.find(r => r.dimension === dim.id);
                
                // Calculate visual progress offset
                // score is 1 to 5. 1 is left, 5 is right, 3 is exact center.
                // let's express position from 0% (leftmost) to 100% (rightmost).
                // (score - 1) * 25%
                const offsetPercent = (score - 1) * 25;

                return (
                  <div key={dim.id} className={`p-4 rounded-lg border transition-colors ${
                    isDarkMode ? "bg-slate-950/40 border-slate-850/60" : "bg-slate-50/60 border-slate-150"
                  } space-y-3`}>
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className={`font-bold uppercase tracking-wide text-indigo-405 text-indigo-400`}>
                        {dim.name}
                      </span>
                      <span className={`text-[11px] font-bold ${
                        score === 3 ? "text-slate-400" : score < 3 ? "text-indigo-400" : "text-emerald-400"
                      }`}>
                        {score === 3 ? "Balanced" : score < 3 ? `Leans Left (Score: ${score})` : `Leans Right (Score: ${score})`}
                      </span>
                    </div>

                    {/* Polar description labels */}
                    <div className="grid grid-cols-2 gap-4 text-[11px] leading-relaxed">
                      <div className={`text-left ${score < 3 ? "font-semibold text-indigo-400" : isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
                        <span className="font-mono text-[9px] block text-slate-500">OPTION A</span>
                        {pair?.targetA || "Left Operational Choice"}
                      </div>
                      <div className={`text-right ${score > 3 ? "font-semibold text-emerald-400" : isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
                        <span className="font-mono text-[9px] block text-slate-500">OPTION B</span>
                        {pair?.targetB || "Right Operational Choice"}
                      </div>
                    </div>

                    {/* Visual Polarity Track */}
                    <div className="relative pt-2 pb-1">
                      {/* Track Line */}
                      <div className={`h-1.5 w-full rounded-full relative ${
                        isDarkMode ? "bg-slate-900" : "bg-slate-200"
                      }`}>
                        {/* Center Indicator mark */}
                        <div className={`absolute top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2 w-1.5 h-3 border-l ${
                          isDarkMode ? "border-slate-700" : "border-slate-450"
                        }`} />
                        
                        {/* Glowing Selected Segment leaning left or right */}
                        {score !== 3 && (
                          <div 
                            className={`absolute top-0 bottom-0 rounded-full ${
                              score < 3 ? "bg-indigo-500/30" : "bg-emerald-500/30"
                            }`}
                            style={score < 3 ? {
                              left: `${offsetPercent}%`,
                              right: "50%"
                            } : {
                              left: "50%",
                              right: `${100 - offsetPercent}%`
                            }}
                          />
                        )}

                        {/* Active Sliding Marker */}
                        <div 
                          className={`absolute top-1/2 -translate-y-1/2 -ml-2 w-4 h-4 rounded-full border transition-all duration-300 shadow flex items-center justify-center ${
                            score === 3 ? "bg-slate-400 border-slate-500" :
                            score < 3 ? "bg-indigo-500 border-indigo-600 shadow-indigo-950/40" :
                            "bg-emerald-500 border-emerald-600 shadow-emerald-950/40"
                          }`}
                          style={{ left: `${offsetPercent}%` }}
                        >
                          <div className="w-1.5 h-1.5 rounded-full bg-white" />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Absolute polar supreme preferences */}
          <div className={`p-6 rounded-lg border space-y-4 transition-colors duration-200 ${isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200 shadow-sm"}`}>
            <h3 className={`text-xs font-mono font-bold uppercase tracking-wider flex items-center space-x-2 ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
              <Sparkles className="w-4 h-4 text-yellow-400" />
              <span>Core Operational Pillars (Extreme Ratings)</span>
            </h3>

            <div className="space-y-2">
              {responses.filter(r => r.score === 1 || r.score === 5).length > 0 ? (
                responses.filter(r => r.score === 1 || r.score === 5).map((resp) => {
                  const isA = resp.score === 1;
                  return (
                    <div 
                      key={resp.pairId}
                      className={`p-3 rounded border text-xs flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors ${
                        isDarkMode ? "bg-slate-950/40 border-slate-850" : "bg-slate-50/50 border-slate-150"
                      }`}
                    >
                      <div className="space-y-1">
                        <span className={`text-[10px] font-mono font-bold block ${isA ? "text-indigo-400" : "text-emerald-400"}`}>
                          {isA ? "STRONGLY PREFERS OPTION A" : "STRONGLY PREFERS OPTION B"}
                        </span>
                        <p className={isDarkMode ? "text-slate-300" : "text-slate-700"}>
                          "{isA ? resp.targetA : resp.targetB}"
                        </p>
                      </div>
                      <span className={`font-mono text-[10px] px-2 py-0.5 rounded border self-start md:self-center shrink-0 font-bold ${
                        isA ? "text-indigo-400 border-indigo-900/30 bg-indigo-950/20" : "text-emerald-400 border-emerald-900/30 bg-emerald-950/20"
                      }`}>
                        {isA ? "A++ PILLAR" : "B++ PILLAR"}
                      </span>
                    </div>
                  );
                })
              ) : (
                <p className={`text-xs italic ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
                  No extreme ratings (A++ or B++) were chosen. Your workplace culture alignment is highly balanced across all matrices.
                </p>
              )}
            </div>
          </div>

        </div>
      </div>
    );
  }

  if (currentReviewResult && currentReviewResult.msceitResult) {
    const { overallSimilarity, scenarioResponses, completedAt } = currentReviewResult.msceitResult;

    const getScoreTierText = (score: number) => {
      if (score >= 85) {
        return {
          title: "Expert Consensus Leader",
          desc: "Exceptional emotional intelligence. Your ratings strongly align with professional expert consensus in identifying, understanding, and actively resolving complex team tensions and emotional blocks.",
          colorClass: "text-emerald-500",
          bgColor: "bg-emerald-950/20 border-emerald-900/40"
        };
      }
      if (score >= 65) {
        return {
          title: "Proficient Emotional Facilitator",
          desc: "Strong situational intelligence. You make highly constructive, validating choices that preserve both psychological safety and project progression, matching professional standards.",
          colorClass: "text-indigo-400",
          bgColor: "bg-indigo-950/20 border-indigo-900/40"
        };
      }
      return {
        title: "Developing Coordinator",
        desc: "Room for cognitive-emotional growth. Your strategies occasionally lean toward avoiding friction or enforcing compliance over active empathy. Work on validating feelings and building collaborative transition paths.",
        colorClass: "text-amber-400",
        bgColor: "bg-amber-950/20 border-amber-900/30"
      };
    };

    const tier = getScoreTierText(overallSimilarity);

    return (
      <div id="msceit-results-review" className={`min-h-screen transition-colors duration-200 ${isDarkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"} p-4 md:p-8 font-sans overflow-y-auto`}>
        <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
          
          {/* Breadcrumb / Return */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => {
                setSelectedHistoryResult(null);
                onClearActiveResult();
              }}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg border text-xs font-mono font-bold tracking-wider uppercase transition-colors cursor-pointer ${
                isDarkMode 
                  ? "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-850" 
                  : "bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 shadow-sm"
              }`}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Dashboard</span>
            </button>

            <span className={`text-[10px] font-mono uppercase tracking-wider ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
              Completed on {completedAt}
            </span>
          </div>

          {/* Test Title / Header banner */}
          <div className="text-left space-y-2 border-b border-slate-200 dark:border-slate-900 pb-5">
            <div className="flex items-center space-x-2">
              <span className={`px-2 py-0.5 rounded text-[9px] font-mono uppercase tracking-wider font-extrabold ${
                isDarkMode ? "bg-emerald-950/40 text-emerald-400 border border-emerald-900/30" : "bg-emerald-50 text-emerald-700 border border-emerald-200"
              }`}>
                Ability Score Report
              </span>
              <h1 className="text-2xl font-black tracking-tight font-sans">MSCEIT (EQ Ability) Report</h1>
            </div>
            <p className={`text-xs leading-relaxed max-w-2xl ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
              This report measures your cognitive-emotional reasoning and workplace tension management strategies by comparing your situational ratings directly against consensus expert key values.
            </p>
          </div>

          {/* Core Score Visualizer */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Score Ring Card */}
            <div className={`p-6 rounded-2xl border flex flex-col items-center justify-center text-center transition-colors ${
              isDarkMode ? "bg-slate-900 border-slate-850" : "bg-white border-slate-200 shadow-sm"
            }`}>
              <span className={`text-[10px] font-mono uppercase tracking-wider mb-4 ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
                Consensus Alignment
              </span>
              <div className="relative flex items-center justify-center w-32 h-32 mb-4">
                {/* SVG Radial Tracker */}
                <svg className="absolute w-full h-full transform -rotate-90">
                  <circle
                    cx="64"
                    cy="64"
                    r="54"
                    strokeWidth="8"
                    stroke={isDarkMode ? "#1e293b" : "#e2e8f0"}
                    fill="transparent"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r="54"
                    strokeWidth="8"
                    strokeDasharray={2 * Math.PI * 54}
                    strokeDashoffset={2 * Math.PI * 54 * (1 - overallSimilarity / 100)}
                    strokeLinecap="round"
                    stroke="url(#msceitGradient)"
                    fill="transparent"
                  />
                  <defs>
                    <linearGradient id="msceitGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#6366f1" />
                      <stop offset="100%" stopColor="#10b981" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="flex flex-col items-center">
                  <span className="text-3xl font-black tracking-tighter">{overallSimilarity}%</span>
                  <span className={`text-[9px] font-mono uppercase ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
                    Match Index
                  </span>
                </div>
              </div>
              <p className={`text-[11px] leading-snug font-mono ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                Average of all response rating correlations with expert judgments.
              </p>
            </div>

            {/* Tier description Card */}
            <div className={`p-6 rounded-2xl border text-left flex flex-col justify-center md:col-span-2 transition-colors ${tier.bgColor}`}>
              <div className="flex items-center space-x-2 mb-2">
                <Sparkles className="w-5 h-5 text-indigo-400 shrink-0" />
                <h3 className={`text-base font-bold ${isDarkMode ? "text-slate-100" : "text-slate-900"}`}>
                  {tier.title}
                </h3>
              </div>
              <p className={`text-sm leading-relaxed ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
                {tier.desc}
              </p>
              <div className="mt-4 pt-3 border-t border-slate-800/20 dark:border-slate-800/40 text-[11px] font-mono leading-relaxed text-slate-500">
                <strong>Assessor Coaching Summary:</strong> Unlike standard self-report personality indicators (which measure what you think you would do), MSCEIT-style assessments map cognitive-emotional capacity by grading option performance. Re-evaluating why specific responses match expert consensus supports proactive EQ skill building.
              </div>
            </div>
          </div>

          {/* Scenario Breakdown Header */}
          <div className="pt-4 text-left">
            <h3 className="text-sm font-mono font-bold uppercase tracking-wider flex items-center space-x-2">
              <Sliders className="w-4 h-4 text-indigo-400" />
              <span>Detailed Case Breakdown & Feedback</span>
            </h3>
          </div>

          {/* Case Loop */}
          <div className="space-y-6">
            {scenarioResponses.map((sc, scIdx) => (
              <div 
                key={sc.scenarioId}
                className={`p-6 rounded-2xl border text-left space-y-4 transition-colors ${
                  isDarkMode ? "bg-slate-900 border-slate-850" : "bg-white border-slate-200 shadow-sm"
                }`}
              >
                {/* Scenario header */}
                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase ${
                    isDarkMode ? "bg-slate-950 text-indigo-400 border border-slate-800" : "bg-slate-50 text-indigo-700 border border-slate-150"
                  }`}>
                    Case {scIdx + 1}
                  </span>
                  <span className={`text-[11px] font-mono ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
                    Vignette
                  </span>
                </div>

                <div className={`p-4 rounded-xl font-serif text-sm leading-relaxed border-l-4 ${
                  isDarkMode ? "bg-slate-950/60 border-indigo-500 text-slate-300" : "bg-indigo-50/20 border-indigo-600 text-slate-800"
                }`}>
                  "{sc.vignetteText}"
                </div>

                {/* Sub Options Grid */}
                <div className="space-y-4 pt-2">
                  <span className={`text-[10px] font-mono uppercase tracking-wider block ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
                    Option Ratings Alignment Matrix
                  </span>

                  <div className="grid grid-cols-1 gap-4">
                    {sc.optionResponses.map((opt, oIdx) => {
                      const alphabet = ["A", "B", "C", "D"];
                      const isHighSim = opt.similarity >= 80;
                      const isLowSim = opt.similarity <= 50;

                      return (
                        <div 
                          key={opt.optionId}
                          className={`p-4 rounded-xl border transition-colors ${
                            isDarkMode 
                              ? "bg-slate-950/50 border-slate-850" 
                              : "bg-slate-50/50 border-slate-150"
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <span className={`w-5 h-5 rounded font-mono text-[10px] font-bold flex items-center justify-center border shrink-0 mt-0.5 ${
                              isDarkMode ? "bg-slate-900 border-slate-800 text-slate-300" : "bg-white border-slate-250 text-slate-600 shadow-xs"
                            }`}>
                              {alphabet[oIdx]}
                            </span>
                            <div className="space-y-2 flex-1">
                              <p className={`text-xs leading-relaxed ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
                                {opt.optionText}
                              </p>

                              {/* Matrix info display */}
                              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[10px] font-mono pt-1">
                                <div className="flex items-center space-x-1">
                                  <span className={isDarkMode ? "text-slate-500" : "text-slate-400"}>User Rating:</span>
                                  <span className={`font-bold px-1.5 py-0.5 rounded ${
                                    opt.userRating === 1 ? "bg-rose-950/20 text-rose-400 border border-rose-900/20" :
                                    opt.userRating === 2 ? "bg-amber-950/20 text-amber-400 border border-amber-900/20" :
                                    opt.userRating === 3 ? "bg-slate-950/20 text-slate-400 border border-slate-900/20" :
                                    opt.userRating === 4 ? "bg-indigo-950/20 text-indigo-400 border border-indigo-900/20" :
                                    "bg-emerald-950/20 text-emerald-400 border border-emerald-900/20"
                                  }`}>
                                    {opt.userRating}
                                  </span>
                                </div>

                                <div className="flex items-center space-x-1">
                                  <span className={isDarkMode ? "text-slate-500" : "text-slate-400"}>Expert Rating:</span>
                                  <span className={`font-bold px-1.5 py-0.5 rounded ${
                                    opt.expertRating === 1 ? "bg-rose-950/20 text-rose-400 border border-rose-900/20" :
                                    opt.expertRating === 2 ? "bg-amber-950/20 text-amber-400 border border-amber-900/20" :
                                    opt.expertRating === 3 ? "bg-slate-950/20 text-slate-400 border border-slate-900/20" :
                                    opt.expertRating === 4 ? "bg-indigo-950/20 text-indigo-400 border border-indigo-900/20" :
                                    "bg-emerald-950/20 text-emerald-400 border border-emerald-900/20"
                                  }`}>
                                    {opt.expertRating}
                                  </span>
                                </div>

                                <div className="flex items-center space-x-1">
                                  <span className={isDarkMode ? "text-slate-500" : "text-slate-400"}>Consensus Match:</span>
                                  <span className={`font-extrabold ${
                                    isHighSim ? "text-emerald-400" : isLowSim ? "text-rose-400" : "text-amber-400"
                                  }`}>
                                    {opt.similarity}%
                                  </span>
                                </div>
                              </div>

                              {/* Explanation block */}
                              <p className={`text-[11px] leading-relaxed pt-1.5 border-t border-dashed ${
                                isDarkMode ? "border-slate-850/60 text-slate-400" : "border-slate-200 text-slate-500"
                              }`}>
                                <strong className="font-sans">Rationale: </strong>
                                {opt.optionId ? (
                                  opt.optionId.startsWith("sc1") ? (
                                    opt.optionId === "sc1_opt1" ? "Validating feelings and creating a collaborative process resolves tension smoothly by building trust." :
                                    opt.optionId === "sc1_opt2" ? "Offering rigid compensation avoids structural updates and creates transactional distance, leading to long-term distrust." :
                                    opt.optionId === "sc1_opt3" ? "Rushing training without validating stress triggers causes resistance and leaves emotional tension active." :
                                    "Enforcing compliance through strict guidelines blocks open discussion, intensifying blindsided feelings and limiting active problem-solving."
                                  ) : opt.optionId.startsWith("sc2") ? (
                                    opt.optionId === "sc2_opt1" ? "Setting explicit expectations combined with active individual empathy guides team alignment through mutual understanding." :
                                    opt.optionId === "sc2_opt2" ? "Hiring consultants bypasses addressing the cultural and emotional rift, adding procedural complexity without rebuilding trust." :
                                    opt.optionId === "sc2_opt3" ? "Conducting open conflict sessions without structure leads to chaotic emotional venting, heightening alienation." :
                                    "A hands-off approach leaves the team drifting in passive-aggressive states, exacerbating distrust and isolation."
                                  ) : opt.optionId.startsWith("sc3") ? (
                                    opt.optionId === "sc3_opt1" ? "Providing flexible support and direct executive visibility addresses exhaustion constructively while ensuring dignity." :
                                    opt.optionId === "sc3_opt2" ? "Standard wellness apps ignore structural workload demands, leading to cynical resentment and feeling dismissed." :
                                    opt.optionId === "sc3_opt3" ? "Ignoring signs of burnout until standard reviews delay key support, risking severe disengagement." :
                                    "Demanding strict overtime logs communicates intense micromanagement, destroying trust and exacerbating emotional burnout."
                                  ) : (
                                    opt.optionId === "sc4_opt1" ? "Creating joint feedback loops with neutral mediation models collaborative resolution, allowing constructive progress." :
                                    opt.optionId === "sc4_opt2" ? "Assigning a neutral coordinator bypasses active conflict resolution, treating interpersonal friction as a logistical issue." :
                                    opt.optionId === "sc4_opt3" ? "Reprimanding both parties on compliance grounds shuts down dialogue, pushing the conflict underground." :
                                    "Changing assignments ignores the root friction, signaling that team disruption is resolved by structural separation."
                                  )
                                ) : "Expert consensus feedback."}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Footer controls */}
          <div className="pt-4 pb-12 text-center">
            <button
              onClick={() => {
                setSelectedHistoryResult(null);
                onClearActiveResult();
              }}
              className={`px-6 py-3 rounded-xl border text-xs font-mono font-bold tracking-wider uppercase transition-all select-none cursor-pointer active:scale-[0.98] ${
                isDarkMode
                  ? "bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-850"
                  : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm"
              }`}
            >
              Back to Dashboard
            </button>
          </div>

        </div>
      </div>
    );
  }

  if (currentReviewResult) {
    const percentage = Math.round((currentReviewResult.totalScore / currentReviewResult.maxScore) * 100);
    
    // Find the traits and average speed for this specific test
    const specificTraits: Record<string, { total: number; count: number }> = {};
    let totalMs = 0;
    currentReviewResult.responses.forEach(r => {
      totalMs += r.timestamp;
      if (!specificTraits[r.trait]) {
        specificTraits[r.trait] = { total: 0, count: 0 };
      }
      specificTraits[r.trait].total += r.score;
      specificTraits[r.trait].count += 1;
    });

    const specificTraitAnalysis = Object.entries(specificTraits).map(([name, data]) => ({
      name,
      percentage: Math.round((data.total / (data.count * 10)) * 100)
    })).sort((a, b) => b.percentage - a.percentage);

    const primaryTrait = specificTraitAnalysis[0]?.name || "Operational Maturity";
    const feedbackSummary = getFeedbackSummaryText(percentage, primaryTrait);
    const avgResponseTimeSec = Math.round((totalMs / currentReviewResult.responses.length) / 1000);

    return (
      <div id="results-dashboard" className={`min-h-screen transition-colors duration-200 ${isDarkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"} p-4 md:p-8 font-sans overflow-y-auto`}>
        <div className="max-w-4xl mx-auto space-y-6">
          
          {/* Breadcrumb / Return */}
          <div className="flex items-center justify-between">
            <button
              id="back-to-catalog"
              onClick={() => {
                setSelectedHistoryResult(null);
                onClearActiveResult();
              }}
              className={`flex items-center space-x-2 text-xs font-mono transition-colors cursor-pointer ${isDarkMode ? "text-slate-400 hover:text-slate-100" : "text-slate-600 hover:text-slate-900"}`}
            >
              <RotateCcw className="w-4 h-4" />
              <span>Back to Assessment Catalog</span>
            </button>
            <div className="flex items-center space-x-4">
              <button
                onClick={toggleTheme}
                className={`p-1.5 rounded transition-colors ${isDarkMode ? "bg-slate-900 hover:bg-slate-800 text-yellow-400" : "bg-white hover:bg-slate-200 text-slate-600 border border-slate-200 shadow-sm"}`}
                title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
              >
                {isDarkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              </button>
              <span className={`text-[10px] font-mono uppercase ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
                Assessor Report // Verified
              </span>
            </div>
          </div>

          {/* Core Score Banner */}
          <div className={`p-6 md:p-8 rounded-xl border flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden transition-colors duration-200 ${isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200 shadow-sm"}`}>
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/5 rounded-full blur-3xl -z-0"></div>
            <div className="space-y-3 z-10 text-center md:text-left">
              <span className={`px-2.5 py-1 text-[10px] font-mono rounded border uppercase font-bold ${isDarkMode ? "bg-indigo-950/80 text-indigo-400 border-indigo-800/40" : "bg-indigo-50 text-indigo-600 border-indigo-200"}`}>
                Verification Scorecard
              </span>
              <h2 className={`text-xl md:text-2xl font-bold tracking-tight ${isDarkMode ? "text-slate-100" : "text-slate-850"}`}>
                {currentReviewResult.testTitle}
              </h2>
              <p className={`text-xs leading-relaxed max-w-lg ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
                Your tactical responses have been processed through our business behavioral rubric. This profile maps your decision effectiveness and core leadership traits.
              </p>
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 pt-2 font-mono text-xs text-slate-400">
                <div className={`flex items-center space-x-1.5 px-2.5 py-1 rounded border transition-colors ${isDarkMode ? "bg-slate-950 border-slate-800" : "bg-slate-50 border-slate-200"}`}>
                  <Clock3 className="w-3.5 h-3.5 text-indigo-500" />
                  <span className={isDarkMode ? "text-slate-400" : "text-slate-600"}>Avg Speed: <strong className={isDarkMode ? "text-slate-200" : "text-slate-800"}>{avgResponseTimeSec}s</strong></span>
                </div>
                <div className={`flex items-center space-x-1.5 px-2.5 py-1 rounded border transition-colors ${isDarkMode ? "bg-slate-950 border-slate-800" : "bg-slate-50 border-slate-200"}`}>
                  <AwardIcon className="w-3.5 h-3.5 text-emerald-500" />
                  <span className={isDarkMode ? "text-slate-400" : "text-slate-600"}>Alignment Profile: <strong className={isDarkMode ? "text-slate-200" : "text-slate-800"}>{percentage}%</strong></span>
                </div>
              </div>
            </div>

            {/* Radial Percentage Visualizer */}
            <div className={`flex flex-col items-center justify-center space-y-1.5 shrink-0 z-10 p-6 rounded-lg border transition-colors duration-200 ${isDarkMode ? "bg-slate-950 border-slate-800/80" : "bg-slate-50 border-slate-200"}`}>
              <div className="relative flex items-center justify-center w-28 h-28">
                {/* SVG circular track */}
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle 
                    cx="50" cy="50" r="40" 
                    className={isDarkMode ? "stroke-slate-800" : "stroke-slate-200"} 
                    strokeWidth="8" 
                    fill="transparent" 
                  />
                  <circle 
                    cx="50" cy="50" r="40" 
                    className={`${
                      percentage >= 80 
                        ? 'stroke-emerald-500' 
                        : percentage >= 60 
                          ? 'stroke-indigo-500' 
                          : 'stroke-amber-500'
                    } transition-all duration-1000 ease-out`} 
                    strokeWidth="8" 
                    fill="transparent" 
                    strokeDasharray="251.2"
                    strokeDashoffset={251.2 - (251.2 * percentage) / 100}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute text-center">
                  <span className={`text-2xl font-bold ${isDarkMode ? "text-slate-100" : "text-slate-850"}`}>{percentage}%</span>
                  <span className={`block text-[9px] font-mono ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>EFFECTIVE</span>
                </div>
              </div>
              <span className={`text-xs font-bold font-mono pt-1 ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
                {currentReviewResult.totalScore} / {currentReviewResult.maxScore} PTS
              </span>
            </div>
          </div>

          {/* Trait Profile & Feedback Analysis Grid */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            
            {/* Personality Summary */}
            <div className={`col-span-1 md:col-span-7 p-5 rounded-lg border space-y-3 flex flex-col justify-between transition-colors duration-200 ${isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200 shadow-sm"}`}>
              <div>
                <h3 className={`text-xs font-mono font-bold uppercase tracking-wider mb-2 ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                  Aesthetic Behavioral Evaluation
                </h3>
                <h4 className="text-base font-bold text-indigo-500">
                  {feedbackSummary.title}
                </h4>
                <p className={`text-xs leading-relaxed pt-2 ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
                  {feedbackSummary.desc}
                </p>
              </div>
              <div className={`p-3 rounded border text-[11px] leading-relaxed transition-colors ${isDarkMode ? "bg-slate-950 border-slate-800/80 text-slate-400" : "bg-slate-50 border-slate-150 text-slate-650"}`}>
                <strong>Assessor Insight:</strong> A high score indicates you manage operational friction with balanced, systemic thinking rather than resorting to knee-jerk solutions or avoiding the problem.
              </div>
            </div>

            {/* Trait breakdown (Progress indicators) */}
            <div className={`col-span-1 md:col-span-5 p-5 rounded-lg border space-y-4 transition-colors duration-200 ${isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200 shadow-sm"}`}>
              <h3 className={`text-xs font-mono font-bold uppercase tracking-wider ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                Tactical Core Competencies
              </h3>
              <div className="space-y-3 pt-1">
                {specificTraitAnalysis.map(trait => (
                  <div key={trait.name} className="space-y-1">
                    <div className="flex justify-between text-xs font-mono">
                      <span className={`text-[11px] font-medium ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>{trait.name}</span>
                      <span className="text-indigo-500 font-bold">{trait.percentage}%</span>
                    </div>
                    <div className={`w-full rounded-full h-1.5 overflow-hidden ${isDarkMode ? "bg-slate-950" : "bg-slate-100"}`}>
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${
                          trait.percentage >= 80 
                            ? 'bg-emerald-500' 
                            : trait.percentage >= 50 
                              ? 'bg-indigo-500' 
                              : 'bg-amber-500'
                        }`}
                        style={{ width: `${trait.percentage}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Detailed Question Review List */}
          <div className="space-y-4">
            <h3 className={`text-xs font-mono font-bold uppercase tracking-wider flex items-center space-x-2 ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
              <BarChart2 className="w-4 h-4 text-indigo-500" />
              <span>Step-by-Step Tactical Logs</span>
            </h3>

            {/* Recover specific scenario info for listing */}
            {currentReviewResult.responses.map((resp, idx) => {
              // Find the scenario from our test catalog
              const matchedTest = tests.find(t => t.id === currentReviewResult.testId);
              const matchedScenario = matchedTest?.scenarios.find(s => s.id === resp.scenarioId);
              const selectedOption = matchedScenario?.options.find(o => o.id === resp.optionId);

              if (!matchedScenario || !selectedOption) return null;

              return (
                <div key={resp.scenarioId} className={`p-5 rounded-lg border space-y-3.5 transition-colors duration-200 ${isDarkMode ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200 shadow-sm"}`}>
                  <div className={`flex items-center justify-between border-b pb-2.5 flex-wrap gap-2 ${isDarkMode ? "border-slate-800/80" : "border-slate-100"}`}>
                    <div className="flex items-center space-x-2">
                      <span className={`font-mono text-xs border px-2 py-0.5 rounded font-bold ${isDarkMode ? "bg-slate-950 text-slate-400 border-slate-800" : "bg-slate-50 text-slate-500 border-slate-200"}`}>
                        {idx + 1}
                      </span>
                      <h4 className={`text-xs font-bold ${isDarkMode ? "text-slate-200" : "text-slate-800"}`}>
                        {matchedScenario.title}
                      </h4>
                    </div>
                    <div className="flex items-center space-x-3 text-xs">
                      <span className={`text-[11px] font-mono ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
                        Speed: {Math.round(resp.timestamp / 1000)}s
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                        selectedOption.score >= 8 
                          ? isDarkMode
                            ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-800/40' 
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : selectedOption.score >= 5 
                            ? isDarkMode
                              ? 'bg-amber-950/40 text-amber-400 border border-amber-800/40' 
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                            : isDarkMode
                              ? 'bg-rose-950/40 text-rose-400 border border-rose-800/40'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}>
                        Score: {selectedOption.score}/10
                      </span>
                    </div>
                  </div>

                  <div className={`text-xs leading-relaxed p-3 rounded border whitespace-pre-line font-sans ${isDarkMode ? "text-slate-400 bg-slate-950/40 border-slate-900/80" : "text-slate-600 bg-slate-50 border-slate-100"}`}>
                    <strong>Prompt:</strong> {matchedScenario.messageText}
                  </div>

                  <div className="space-y-2">
                    <div className={`p-3 rounded border text-xs ${isDarkMode ? "bg-slate-950 border-slate-850/80" : "bg-slate-50 border-slate-150"}`}>
                      <span className={`block text-[10px] font-mono uppercase mb-1 font-bold ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>Your Action Choice:</span>
                      <p className={`leading-relaxed font-sans ${isDarkMode ? "text-slate-200" : "text-slate-800"}`}>{selectedOption.text}</p>
                    </div>

                    <div className={`p-3.5 rounded border text-xs leading-relaxed font-sans ${isDarkMode ? "bg-indigo-950/10 border-indigo-900/20 text-indigo-200/90" : "bg-indigo-50 border-indigo-100/70 text-indigo-950"}`}>
                      <span className={`block text-[10px] font-mono uppercase mb-1 font-bold ${isDarkMode ? "text-indigo-400" : "text-indigo-650"}`}>Assessor Coaching Evaluation:</span>
                      {selectedOption.feedback}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Call to Action */}
          <div className="pt-4 flex justify-center">
            <button
              onClick={() => {
                setSelectedHistoryResult(null);
                onClearActiveResult();
              }}
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-bold rounded-lg transition-colors shadow-lg shadow-indigo-950/40 active:scale-95"
            >
              CLOSE REPORT & START ANOTHER TEST
            </button>
          </div>

        </div>
      </div>
    );
  }

  return (
    <div id="dashboard-catalog" className={`min-h-screen transition-colors duration-200 ${isDarkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"} p-4 md:p-8 font-sans overflow-y-auto`}>
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Top Header Row */}
        <header className={`flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-6 transition-colors duration-200 ${isDarkMode ? "border-slate-800" : "border-slate-200"}`}>
          <div className="space-y-1.5 text-left">
            <div className="flex items-center space-x-2">
              <div className="bg-indigo-650 p-1.5 rounded">
                <Cpu className="w-5 h-5 text-white" />
              </div>
              <h1 className={`text-lg md:text-xl font-black tracking-tight ${isDarkMode ? "text-slate-100" : "text-slate-900"}`}>
                SJT ASSESSMENT HUB
              </h1>
            </div>
            <p className={`text-xs leading-relaxed ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
              Practise enterprise Situational Judgement Tests modeled after real-world messaging stream alignments.
            </p>
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={toggleTheme}
              className={`p-2 rounded transition-colors cursor-pointer ${isDarkMode ? "bg-slate-900 hover:bg-slate-800 text-yellow-400" : "bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 shadow-sm"}`}
              title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <div className={`flex items-center space-x-4 p-2 rounded-lg border transition-colors duration-200 ${isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200 shadow-sm"}`}>
              <div className={`px-3 border-r text-center ${isDarkMode ? "border-slate-800" : "border-slate-200"}`}>
                <span className={`block text-[10px] font-mono uppercase ${isDarkMode ? "text-slate-500" : "text-slate-405"}`}>Assessments</span>
                <span className="text-base font-bold text-indigo-500">{totalTestsTaken} Completed</span>
              </div>
              <div className="px-3 text-center">
                <span className={`block text-[10px] font-mono uppercase ${isDarkMode ? "text-slate-500" : "text-slate-405"}`}>Avg Score</span>
                <span className="text-base font-bold text-emerald-500">{averagePercentage}%</span>
              </div>
            </div>
          </div>
        </header>

        {/* Global Dashboard stats & History panel */}
        {totalTestsTaken > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
            
            {/* Left Column: Comprehensive User Profile Evaluation */}
            <div className={`lg:col-span-12 p-6 rounded-xl border space-y-6 transition-colors duration-200 ${isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200 shadow-sm"}`}>
              <div className="flex items-center justify-between">
                <h3 className={`text-xs font-mono font-bold uppercase tracking-wider flex items-center space-x-1.5 ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                  <Sparkles className="w-4 h-4 text-indigo-500 animate-pulse" />
                  <span>Comprehensive Talent & Values Portrait</span>
                </h3>
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded uppercase font-bold ${
                  compProfile.completedCount === 4 
                    ? "bg-emerald-950/20 text-emerald-400 border border-emerald-900/30" 
                    : "bg-indigo-950/20 text-indigo-400 border border-indigo-900/30"
                }`}>
                  {compProfile.completedCount} / 4 Modules Completed
                </span>
              </div>

              {/* Dynamic Portrait Narrative */}
              <div className="space-y-3">
                <div className="space-y-1">
                  <span className={`text-[10px] font-mono uppercase tracking-wider ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>Synthesized Archetype</span>
                  <h4 className="text-xl md:text-2xl font-extrabold text-indigo-500 tracking-tight">
                    {compProfile.title}
                  </h4>
                  <p className={`text-xs font-medium font-mono ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
                    {compProfile.sub}
                  </p>
                </div>
                <p className={`text-xs leading-relaxed ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
                  {compProfile.description}
                </p>
              </div>

              {/* Profile Completion Tracking Track */}
              <div className="space-y-2 pt-2 border-t border-slate-850">
                <span className={`text-[10px] font-mono uppercase tracking-wider block ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>Assessment Footprint</span>
                <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-center">
                  {[
                    { id: "sjt-attitudes-behave", label: "SJT Judgment" },
                    { id: "bva-attitudes-behave", label: "Barrett Values" },
                    { id: "svq-attitudes-behave", label: "Schwartz Basic" },
                    { id: "mercer-attitudes-behave", label: "Mercer Culture" },
                    { id: "eq-attitudes-behave", label: "EQ-i 2.0 Behave" },
                    { id: "msceit-attitudes-behave", label: "MSCEIT EQ Ability" }
                  ].map(m => {
                    const isDone = history.some(h => h.testId === m.id);
                    return (
                      <div 
                        key={m.id} 
                        onClick={() => {
                          if (isDone) {
                            const result = history.find(h => h.testId === m.id);
                            if (result) setSelectedHistoryResult(result);
                          }
                        }}
                        className={`p-2 rounded border font-mono text-[10px] transition-all ${
                          isDone 
                            ? isDarkMode 
                              ? "bg-emerald-950/20 border-emerald-900/40 text-emerald-400 font-bold cursor-pointer hover:scale-[1.02] hover:bg-emerald-900/20" 
                              : "bg-emerald-50 border-emerald-200 text-emerald-700 font-bold cursor-pointer hover:scale-[1.02] hover:bg-emerald-100 shadow-sm"
                            : isDarkMode ? "bg-slate-950 border-slate-850 text-slate-500" : "bg-slate-50 border-slate-150 text-slate-400"
                        }`}
                      >
                        <div className="truncate">{m.label}</div>
                        <div className="mt-0.5 text-[8px] uppercase tracking-wider">{isDone ? "✓ Review Report" : "Pending"}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Specific Dimension breakdown cards (if completed) */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-3">
                {/* SJT Metric */}
                {compProfile.sjtItem && (
                  <div className={`p-3 rounded-lg border transition-colors ${isDarkMode ? "bg-slate-950/40 border-slate-850" : "bg-slate-50/50 border-slate-150"}`}>
                    <div className="flex justify-between items-center text-xs font-mono mb-2">
                      <span className={`text-[10px] uppercase font-bold ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>Tactical Judgment</span>
                      <span className="text-emerald-500 font-bold">{compProfile.sjtScorePct}% Fit</span>
                    </div>
                    <div className="space-y-1">
                      <span className={`block text-xs font-bold ${isDarkMode ? "text-slate-200" : "text-slate-855"}`}>{compProfile.sjtTrait}</span>
                      <div className={`w-full rounded-full h-1 overflow-hidden ${isDarkMode ? "bg-slate-900" : "bg-slate-200"}`}>
                        <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${compProfile.sjtScorePct}%` }}></div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Barrett values Metric */}
                {compProfile.bvaItem && (
                  <div className={`p-3 rounded-lg border transition-colors ${isDarkMode ? "bg-slate-950/40 border-slate-850" : "bg-slate-50/50 border-slate-150"}`}>
                    <div className="text-xs font-mono mb-2">
                      <span className={`text-[10px] uppercase font-bold ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>Core Values Category</span>
                    </div>
                    <div className="space-y-1">
                      <span className={`block text-xs font-bold text-indigo-500`}>{compProfile.bvaCategory} Dimension</span>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {compProfile.coreValWords.map(word => (
                          <span 
                            key={word} 
                            className={`text-[9px] font-mono px-1.5 py-0.5 rounded border ${isDarkMode ? "bg-slate-900 border-slate-800 text-slate-300" : "bg-white border-slate-200 text-slate-655"}`}
                          >
                            {word}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Schwartz values Metric */}
                {compProfile.svqItem && (
                  <div className={`p-3 rounded-lg border transition-colors ${isDarkMode ? "bg-slate-950/40 border-slate-850" : "bg-slate-50/50 border-slate-150"}`}>
                    <div className="text-xs font-mono mb-1">
                      <span className={`text-[10px] uppercase font-bold ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>Motivational Driver</span>
                    </div>
                    <div className="space-y-0.5">
                      <span className={`block text-xs font-bold ${isDarkMode ? "text-slate-200" : "text-slate-855"}`}>{compProfile.svqHighestDimLabel}</span>
                      <span className={`block text-[10px] leading-snug ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>You {compProfile.svqHighestDimDesc}.</span>
                    </div>
                  </div>
                )}

                {/* Mercer culture style Metric */}
                {compProfile.mercerItem && (
                  <div className={`p-3 rounded-lg border transition-colors ${isDarkMode ? "bg-slate-950/40 border-slate-850" : "bg-slate-50/50 border-slate-150"}`}>
                    <div className="text-xs font-mono mb-1">
                      <span className={`text-[10px] uppercase font-bold ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>Workplace Culture style</span>
                    </div>
                    <div className="space-y-0.5">
                      <span className={`block text-xs font-bold ${isDarkMode ? "text-slate-200" : "text-slate-855"}`}>{compProfile.mercerStyle}</span>
                      <span className={`block text-[10px] leading-snug ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>Thrives best with {compProfile.mercerStyleDesc}.</span>
                    </div>
                  </div>
                )}

                {/* EQ-i 2.0 Metric */}
                {compProfile.eqItem && (
                  <div className={`p-3 rounded-lg border transition-colors ${isDarkMode ? "bg-slate-950/40 border-slate-850" : "bg-slate-50/50 border-slate-150"}`}>
                    <div className="text-xs font-mono mb-1">
                      <span className={`text-[10px] uppercase font-bold ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>EQ Competency Anchor</span>
                    </div>
                    <div className="space-y-0.5">
                      <span className={`block text-xs font-bold ${isDarkMode ? "text-slate-200" : "text-slate-855"}`}>{compProfile.eqHighestDimLabel}</span>
                      <span className={`block text-[10px] leading-snug ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>Leads with {compProfile.eqHighestDimDesc}.</span>
                    </div>
                  </div>
                )}

                {/* MSCEIT EQ Ability Metric */}
                {compProfile.msceitItem && (
                  <div className={`p-3 rounded-lg border transition-colors ${isDarkMode ? "bg-slate-950/40 border-slate-850" : "bg-slate-50/50 border-slate-150"}`}>
                    <div className="text-xs font-mono mb-1">
                      <span className={`text-[10px] uppercase font-bold ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>EQ Consensus Alignment</span>
                    </div>
                    <div className="space-y-0.5">
                      <span className={`block text-xs font-bold ${isDarkMode ? "text-slate-200" : "text-slate-855"}`}>{compProfile.msceitItem.totalScore}% Expert Match</span>
                      <span className={`block text-[10px] leading-snug ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                        {compProfile.msceitItem.totalScore >= 85 ? "Masterful situational emotional intelligence." : compProfile.msceitItem.totalScore >= 65 ? "Proficient at managing team dynamics." : "Actively developing emotional reasoning."}
                      </span>
                    </div>
                  </div>
                )}

                {/* PEC Profile of Emotion Metric */}
                {compProfile.pecItem && (
                  <div className={`p-3 rounded-lg border transition-colors ${isDarkMode ? "bg-slate-950/40 border-slate-850" : "bg-slate-50/50 border-slate-150"}`}>
                    <div className="text-xs font-mono mb-1">
                      <span className={`text-[10px] uppercase font-bold ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>PEC Emotion Anchor</span>
                    </div>
                    <div className="space-y-0.5">
                      <span className={`block text-xs font-bold ${isDarkMode ? "text-slate-200" : "text-slate-855"}`}>{compProfile.pecHighestDimLabel}</span>
                      <span className={`block text-[10px] leading-snug ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>Excels with {compProfile.pecHighestDimDesc}.</span>
                    </div>
                  </div>
                )}

                {/* PPA Behavioral Profile Metric */}
                {compProfile.ppaItem && (
                  <div className={`p-3 rounded-lg border transition-colors ${isDarkMode ? "bg-slate-950/40 border-slate-850" : "bg-slate-50/50 border-slate-150"}`}>
                    <div className="text-xs font-mono mb-1">
                      <span className={`text-[10px] uppercase font-bold ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>PPA Behavioral Style</span>
                    </div>
                    <div className="space-y-0.5">
                      <span className={`block text-xs font-bold ${isDarkMode ? "text-slate-200" : "text-slate-855"}`}>{compProfile.ppaHighestDimLabel}</span>
                      <span className={`block text-[10px] leading-snug ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>Excels with {compProfile.ppaHighestDimDesc}.</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

          </div>
        )}

        {/* Test Selection Catalog */}
        <div className="space-y-4">
          <h2 className={`text-xs font-mono font-bold uppercase tracking-wider flex items-center space-x-2 ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
            <BookOpen className="w-4 h-4 text-indigo-500" />
            <span>Available Scenario Modules</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
            {tests.map(test => {
              const isCustomSjt = test.id === "sjt-attitudes-behave";
              const isDone = history.some(h => h.testId === test.id);
              return (
                <div 
                  key={test.id}
                  className={`p-6 rounded-xl border flex flex-col justify-between space-y-5 transition-all relative overflow-hidden group ${
                    isCustomSjt 
                      ? isDarkMode
                        ? "bg-slate-900 border-indigo-900/60 shadow-lg shadow-indigo-950/20 hover:border-indigo-500/80" 
                        : "bg-white border-indigo-200 shadow-md shadow-indigo-100/40 hover:border-indigo-500/80"
                      : isDarkMode
                        ? "bg-slate-900/75 border-slate-850 hover:border-slate-700/80"
                        : "bg-white border-slate-200 shadow-sm hover:border-slate-300"
                  }`}
                >
                  {isCustomSjt && (
                    <div className="absolute top-0 right-0 bg-indigo-600 text-[9px] font-mono font-bold uppercase text-white px-3 py-1 rounded-bl-lg tracking-wider">
                      PRIMARY ASSESSMENT
                    </div>
                  )}

                  <div className="space-y-3">
                    <div className="flex items-center space-x-2.5">
                      <span className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded border ${
                        test.difficulty === "Advanced" 
                          ? isDarkMode ? "bg-rose-950/20 text-rose-400 border-rose-900/40" : "bg-rose-50 text-rose-600 border-rose-200"
                          : isDarkMode ? "bg-indigo-950/20 text-indigo-400 border-indigo-900/40" : "bg-indigo-50 text-indigo-600 border-indigo-200"
                      }`}>
                        {test.difficulty}
                      </span>
                      <span className={`text-[10px] font-mono ${isDarkMode ? "text-slate-500" : "text-slate-300"}`}>•</span>
                      <span className={`text-[10px] font-mono uppercase tracking-wide ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                        {test.category}
                      </span>
                    </div>

                    <h3 className={`text-base font-bold leading-tight group-hover:text-indigo-600 transition-colors ${isDarkMode ? "text-slate-100" : "text-slate-855"}`}>
                      {test.title}
                    </h3>

                    <p className={`text-xs leading-relaxed font-sans ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
                      {test.description}
                    </p>

                    <div className={`flex items-center space-x-4 pt-1 text-[11px] font-mono ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
                      <span className="flex items-center space-x-1">
                        <Clock className={`w-3.5 h-3.5 ${isDarkMode ? "text-slate-600" : "text-slate-400"}`} />
                        <span>{test.estimatedTime}</span>
                      </span>
                      <span>•</span>
                      <span>
                        {test.id === "bva-attitudes-behave" ? "100 core values" :
                         test.id === "svq-attitudes-behave" ? "57 value statements" :
                         test.id === "mercer-attitudes-behave" ? "10 core workplace polarities" :
                         test.id === "eq-attitudes-behave" ? "15 emotional intelligence competencies" :
                         test.id === "msceit-attitudes-behave" ? "4 emotional scenarios with 16 options" :
                         `${test.scenarios.length} interactive thread scenarios`}
                      </span>
                    </div>
                  </div>

                  {isDone ? (
                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <button
                        onClick={() => {
                          const result = history.find(h => h.testId === test.id);
                          if (result) setSelectedHistoryResult(result);
                        }}
                        className={`py-2.5 rounded-lg text-[10px] font-mono font-bold tracking-wider uppercase transition-all flex items-center justify-center space-x-1 border cursor-pointer active:scale-[0.98] ${
                          isDarkMode
                            ? "bg-indigo-950/40 border-indigo-900/60 text-indigo-400 hover:bg-indigo-900/40"
                            : "bg-indigo-50 border-indigo-200 text-indigo-750 hover:bg-indigo-100"
                        }`}
                      >
                        <span>Review Report</span>
                      </button>
                      <button
                        onClick={() => {
                          const updated = history.filter(h => h.testId !== test.id);
                          saveHistory(updated);
                          if (selectedHistoryResult?.testId === test.id) {
                            setSelectedHistoryResult(null);
                          }
                          onSelectTest(test);
                        }}
                        className={`py-2.5 rounded-lg text-[10px] font-mono font-bold tracking-wider uppercase transition-all flex items-center justify-center space-x-1 border cursor-pointer active:scale-[0.98] ${
                          isDarkMode
                            ? "bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-900 hover:text-slate-200"
                            : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        <span>Retake</span>
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => onSelectTest(test)}
                      className={`w-full py-2.5 rounded-lg text-xs font-mono font-bold tracking-wider uppercase transition-all flex items-center justify-center space-x-2 border cursor-pointer active:scale-[0.98] ${
                        isCustomSjt
                          ? "bg-indigo-600 border-indigo-500 text-white hover:bg-indigo-500 shadow-md shadow-indigo-950/40"
                          : isDarkMode
                            ? "bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-900 hover:border-slate-700"
                            : "bg-slate-50 border-slate-200 text-slate-655 hover:bg-slate-100 hover:border-slate-300 shadow-sm"
                      }`}
                    >
                      <span>BEGIN ASSESSMENT SIMULATION</span>
                      <Play className="w-3.5 h-3.5 fill-current" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Informative coaching card */}
        <div className={`p-4 rounded-lg border flex items-start space-x-3 text-xs leading-relaxed font-sans transition-colors ${isDarkMode ? "bg-indigo-950/10 border-indigo-900/20 text-indigo-300/90" : "bg-indigo-50 border-indigo-100 text-indigo-900"}`}>
          <AlertCircle className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
          <div className="space-y-1 text-left">
            <strong className={isDarkMode ? "text-indigo-200" : "text-indigo-900 font-bold"}>How Situational Judgement Tests Operate:</strong>
            <p className={isDarkMode ? "text-indigo-300/90" : "text-indigo-900/80"}>
              In a modern assessment, response options are not strictly binary (i.e. 'correct' vs 'incorrect'). Instead, all options present superficially professional business approaches. Each approach represents different priority weights—ranging from immediate execution, diplomatic negotiation, consensus building, or ethical compliance. You are scored dynamically based on standard corporate governance expectations.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
