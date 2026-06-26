export interface MercerPair {
  id: string;
  targetA: string;
  targetB: string;
  dimension: string;
  dimensionA: string;
  dimensionB: string;
}

export const MERCER_DIMENSIONS = [
  {
    id: "adaptability_predictability",
    name: "Adaptability vs. Predictability",
    desc: "Measures the preference for fast-paced agility and chaos tolerance versus highly structured, stable daily routines."
  },
  {
    id: "autonomy_governance",
    name: "Autonomy vs. Governance",
    desc: "Assesses preference for sovereign independent decision-making versus centralized compliance, standards, and rigorous governance."
  },
  {
    id: "collaboration_individualism",
    name: "Collaboration vs. Individualism",
    desc: "Evaluates preference for collective co-creation and constant pair-synchronization versus isolated focused ownership."
  },
  {
    id: "innovation_execution",
    name: "Innovation vs. Execution",
    desc: "Contrasts desire for exploratory, experimental prototyping versus high-yield, low-error scale execution."
  },
  {
    id: "people_task",
    name: "People-Centric vs. Task-Centric",
    desc: "Measures priority placed on employee well-being and moral safety versus performance metrics, speed, and hard output."
  },
  {
    id: "flat_hierarchical",
    name: "Decentralized vs. Hierarchical",
    desc: "Determines preference for bottom-up consensus in flat systems versus a clear formal top-down chain-of-command."
  },
  {
    id: "generalist_specialist",
    name: "Generalist vs. Specialist",
    desc: "Measures the desire to span multiple cross-functional disciplines versus mastering a single deep expertise."
  },
  {
    id: "asynchronous_synchronous",
    name: "Asynchronous vs. Real-Time",
    desc: "Evaluates preference for self-paced, deep documented writing versus rapid-fire huddles and live messaging."
  },
  {
    id: "risk_taking_mitigating",
    name: "Risk-Taking vs. Risk-Mitigating",
    desc: "Contrasts aggressive, high-stakes market disruption attempts against cautious corporate continuity and audits."
  },
  {
    id: "customer_technology",
    name: "Customer-Obsessed vs. Tech-Obsessed",
    desc: "Measures preference for user-driven research and empathy versus leading-edge technical craftsmanship and engineering perfection."
  }
];

export const MERCER_PAIRS: MercerPair[] = [
  {
    id: "mercer-p1",
    targetA: "Environments where tasks change hourly with high chaos, sudden shifts, and swift pivoting.",
    targetB: "Environments with clear, unshifting daily structured routines and high operational predictability.",
    dimension: "adaptability_predictability",
    dimensionA: "Dynamic Adaptability",
    dimensionB: "Structured Predictability"
  },
  {
    id: "mercer-p2",
    targetA: "Sovereign autonomy where you define your own guardrails, project scope, and engineering patterns.",
    targetB: "Rigorous corporate governance and central oversight with highly standardized operating procedures.",
    dimension: "autonomy_governance",
    dimensionA: "Sovereign Autonomy",
    dimensionB: "Rigorous Governance"
  },
  {
    id: "mercer-p3",
    targetA: "Interdependent co-creation through constant team pairing, brainstorms, and shared deliverables.",
    targetB: "Siloed, highly focused individual execution with independent ownership and distinct boundaries.",
    dimension: "collaboration_individualism",
    dimensionA: "Interdependent Collaboration",
    dimensionB: "Focused Individualism"
  },
  {
    id: "mercer-p4",
    targetA: "Exploratory experimentation celebrating rapid failures, radical prototyping, and research loops.",
    targetB: "High-yield execution focused on extreme scale optimization, incremental gains, and near-zero error rates.",
    dimension: "innovation_execution",
    dimensionA: "Exploratory Innovation",
    dimensionB: "Optimized Execution"
  },
  {
    id: "mercer-p5",
    targetA: "Empathetic employee-first culture where team wellness and moral safety guide deadlines.",
    targetB: "Performance-centric culture where metrics, delivery quotas, and objective speed drive recognition.",
    dimension: "people_task",
    dimensionA: "People-Centric Well-Being",
    dimensionB: "Task-Centric Performance"
  },
  {
    id: "mercer-p6",
    targetA: "Flat organizational network where consensus is built bottom-up regardless of formal seniority.",
    targetB: "Clear corporate chain-of-command where critical strategic decisions flow exclusively from top leadership down.",
    dimension: "flat_hierarchical",
    dimensionA: "Decentralized Consensus",
    dimensionB: "Hierarchical Command"
  },
  {
    id: "mercer-p7",
    targetA: "Generalist versatility where you wear multiple cross-functional hats and span diverse domains.",
    targetB: "Laser-focused specialist discipline where you master a single deep expert craft.",
    dimension: "generalist_specialist",
    dimensionA: "Generalist Agility",
    dimensionB: "Deep Specialization"
  },
  {
    id: "mercer-p8",
    targetA: "Asynchronous-first communication with deep, documented, self-paced written updates and specs.",
    targetB: "Real-time interactive synchrony with continuous huddles, video calls, and instant messaging.",
    dimension: "asynchronous_synchronous",
    dimensionA: "Asynchronous Writing",
    dimensionB: "Real-Time Synchrony"
  },
  {
    id: "mercer-p9",
    targetA: "Aggressive, high-beta bets aiming for bold industry disruption and innovative market creation.",
    targetB: "Conservative risk-mitigation prioritizing structural continuity, stability, and thorough audits.",
    dimension: "risk_taking_mitigating",
    dimensionA: "Disruptive Risk-Taking",
    dimensionB: "Stability Risk-Mitigation"
  },
  {
    id: "mercer-p10",
    targetA: "Customer-driven research focusing heavily on user empathy, feedback loops, and qualitative utility.",
    targetB: "Technology-driven engineering focusing on cutting-edge tech stacks, robust architecture, and code purity.",
    dimension: "customer_technology",
    dimensionA: "Customer-Centric Empathy",
    dimensionB: "Tech-Centric Craft"
  }
];
