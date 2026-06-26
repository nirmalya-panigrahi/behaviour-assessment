export interface SJTOption {
  id: string;
  text: string;
  score: number; // 1 to 10 scale of effectiveness
  feedback: string; // Explains why this option has this effectiveness level
  trait: "Collaborative Consensus" | "Decisive Action" | "Ethical Compliance" | "Diplomatic Negotiation" | "Conflict Avoidance" | "Operational Optimization";
}

export interface SJTScenario {
  id: string;
  title: string;
  senderName: string;
  senderRole: string;
  senderAvatar: string; // Tailwind color classes for initials avatar
  timestamp: string; // Relative time (e.g. "9:15 AM", "Yesterday 4:20 PM")
  channel: string; // e.g. "#operations-crisis", "#hr-disputes", "#ethics-hotline"
  messageText: string; // The Slack/Teams message prompt
  contextDetails: string; // Detailed context for the split pane (budgets, compliance rules, email snippets)
  category: "Inter-personal Dispute" | "Budget Shortage" | "Ethical Compliance";
  options: [SJTOption, SJTOption, SJTOption, SJTOption]; // Exactly 4 actionable options
}

export interface SJTTest {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  estimatedTime: string;
  scenarios: SJTScenario[];
}

export interface UserResponseLog {
  scenarioId: string;
  optionId: string;
  score: number;
  trait: string;
  timestamp: number; // Milliseconds taken to answer
}

export interface BVAValue {
  id: string;
  word: string;
  definition: string; // 4-word explanatory tag
  category: "Relational" | "Achievement" | "Evolution" | "Survival" | "Alignment" | "Purpose";
}

export interface BVATestResult {
  testId: string;
  testTitle: string;
  coreValues: string[]; // up to 5 value IDs
  desirableValues: string[];
  irrelevantValues: string[];
  completedAt: string;
}

export interface SVQResponse {
  statementId: string;
  statementText: string;
  dimension: string;
  score: number; // -1 to 7
}

export interface SVQTestResult {
  testId: string;
  testTitle: string;
  dimensionScores: Record<string, number>; // dimension name -> averaged or scaled score
  responses: SVQResponse[];
  completedAt: string;
}

export interface MercerResponse {
  pairId: string;
  dimension: string;
  targetA: string;
  targetB: string;
  score: number; // -2 to +2 (or 1 to 5) indicating preference proximity
}

export interface MercerTestResult {
  testId: string;
  testTitle: string;
  dimensionScores: Record<string, number>; // dimension name -> percentage leaning (e.g. -100% to +100%, or 1 to 5 average)
  responses: MercerResponse[];
  completedAt: string;
}

export interface EQResponse {
  statementId: string;
  statementText: string;
  dimension: string;
  score: number; // 1 to 5
}

export interface EQTestResult {
  testId: string;
  testTitle: string;
  dimensionScores: Record<string, number>; // dimension name -> average score (1 to 5)
  responses: EQResponse[];
  completedAt: string;
}

export interface MSCEITOption {
  id: string;
  text: string;
  expertScore: number; // 1 to 5 (Highly Ineffective to Highly Effective)
  feedback: string;
}

export interface MSCEITScenario {
  id: string;
  title: string;
  vignette: string; // The situational vignette detailing workplace emotional states
  options: [MSCEITOption, MSCEITOption, MSCEITOption, MSCEITOption]; // Exactly 4 action options
}

export interface MSCEITOptionResponse {
  optionId: string;
  optionText: string;
  userRating: number; // 1 to 5
  expertRating: number; // 1 to 5
  deviation: number; // |userRating - expertRating|
  similarity: number; // (1 - deviation/4) * 100
}

export interface MSCEITScenarioResponse {
  scenarioId: string;
  vignetteText: string;
  optionResponses: MSCEITOptionResponse[];
}

export interface MSCEITTestResult {
  testId: string;
  testTitle: string;
  overallSimilarity: number; // average percentage similarity across all options
  scenarioResponses: MSCEITScenarioResponse[];
  completedAt: string;
}

export interface PECTestResult {
  testId: string;
  testTitle: string;
  dimensionScores: Record<string, number>; // dimension -> average score (1 to 5)
  responses: PECResponse[];
  completedAt: string;
}

export interface PECResponse {
  statementId: string;
  statementText: string;
  dimension: "intrapersonal_regulation" | "interpersonal_empathy";
  score: number; // 1 to 5
}

export interface PPAQuartetResponse {
  quartetId: number;
  mostWord: string; // word selected as "Most Like Me"
  leastWord: string; // word selected as "Least Like Me"
}

export interface PPATestResult {
  testId: string;
  testTitle: string;
  dimensionScores: {
    D: { most: number; least: number; difference: number };
    I: { most: number; least: number; difference: number };
    S: { most: number; least: number; difference: number };
    C: { most: number; least: number; difference: number };
  };
  responses: PPAQuartetResponse[];
  completedAt: string;
}

export interface PXTResponse {
  itemId: string;
  type: "behavioral" | "aptitude";
  text: string;
  score: number; // for behavioral 1-5; for aptitude 1 or 0
  selectedOptionId?: string;
  isCorrect?: boolean;
  timeSpent?: number; // in milliseconds or seconds
}

export interface PXTTestResult {
  testId: string;
  testTitle: string;
  behavioralScores: Record<string, number>; // assertiveness, sociability, pace, conformity (1 to 5)
  aptitudeScore: number; // number correct
  aptitudeMaxScore: number; // 6
  responses: PXTResponse[];
  completedAt: string;
}

export interface TestResult {
  testId: string;
  testTitle: string;
  totalScore: number;
  maxScore: number;
  responses: UserResponseLog[];
  completedAt: string;
  bvaResult?: BVATestResult; // Added for containing BVA results
  svqResult?: SVQTestResult; // Added for containing SVQ results
  mercerResult?: MercerTestResult; // Added for containing Mercer results
  eqResult?: EQTestResult; // Added for containing EQ-i results
  msceitResult?: MSCEITTestResult; // Added for containing MSCEIT results
  pecResult?: PECTestResult; // Added for containing PEC results
  ppaResult?: PPATestResult; // Added for containing PPA results
  pxtResult?: PXTTestResult; // Added for containing PXT results
  cwbResult?: CWBTestResult; // Added for containing SACS CWB results
  reidResult?: ReidTestResult; // Added for containing Reid Report results
  giuntiResult?: GiuntiTestResult; // Added for containing Giunti Safety results
}

export interface GiuntiEventLog {
  id: string;
  quadrant: number; // 1 to 4
  x: number; // click pixel x relative to sandbox/quadrant
  y: number; // click pixel y relative to sandbox/quadrant
  targetX?: number; // actual target x coordinates
  targetY?: number; // actual target y coordinates
  eventType: "hit" | "miss" | "distractor_hit";
  latencyMs?: number; // millisecond delay between target generation and tap
  timestamp: string;
}

export interface GiuntiTestResult {
  testId: string;
  testTitle: string;
  safetyScore: number; // combined rating (0 to 100)
  completedAt: string;
  averageLatencyMs: number;
  targetsSpawned: number;
  targetsTapped: number;
  targetsMissed: number;
  distractorsTapped: number;
  logs: GiuntiEventLog[];
}

export interface ReidResponse {
  statementId: string;
  statementText: string;
  dimension: "theft" | "compliance" | "honesty";
  userChoice: "Agree" | "Disagree" | "Timed Out";
  isHonestResponse: boolean; // whether the response indicates high integrity/honesty
  timeSpentMs: number;
}

export interface ReidTestResult {
  testId: string;
  testTitle: string;
  totalIntegrityScore: number; // percentage of high-integrity choices
  dimensionScores: Record<string, number>; // percentage of honest choices in each dimension (0 to 100)
  responses: ReidResponse[];
  timeoutCount: number;
  completedAt: string;
}

export interface CWBResponse {
  statementId: string;
  statementText: string;
  dimension: "absenteeism" | "safety" | "compliance";
  score: number; // 1 to 5 (Never to Frequently)
  timeSpentMs: number; // elapsed milliseconds
}

export interface CWBTestResult {
  testId: string;
  testTitle: string;
  dimensionScores: Record<string, number>; // absenteeism, safety, compliance (1 to 5)
  responses: CWBResponse[];
  alertLogs: string[]; // telemetry alert logs
  completedAt: string;
}

