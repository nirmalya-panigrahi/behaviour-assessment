export interface PXTItem {
  id: string;
  type: "behavioral" | "aptitude";
  text: string;
  dimension?: "assertiveness" | "sociability" | "pace" | "conformity";
  options?: { id: string; text: string; isCorrect: boolean }[];
  timeLimit?: number; // Time limit in seconds for aptitude items
}

export interface PXTDimension {
  id: string;
  name: string;
  description: string;
  leftLabel: string;
  rightLabel: string;
}

export const PXT_DIMENSIONS: PXTDimension[] = [
  {
    id: "assertiveness",
    name: "Assertiveness",
    description: "Your natural drive to take charge, voice opinions, and influence others.",
    leftLabel: "Supportive & Consensual",
    rightLabel: "Forceful & Directing"
  },
  {
    id: "sociability",
    name: "Sociability",
    description: "Your preference for interpersonal interaction, networking, and team collaboration.",
    leftLabel: "Reserved & Task-Focused",
    rightLabel: "Outgoing & Relationship-Focused"
  },
  {
    id: "pace",
    name: "Pace / Patience",
    description: "Your preferred speed of execution, multitasking, and patience with repetitive tasks.",
    leftLabel: "Dynamic & Fast-Paced",
    rightLabel: "Deliberate & Methodical"
  },
  {
    id: "conformity",
    name: "Conformity",
    description: "Your orientation toward guidelines, standard operating procedures, and strict structure.",
    leftLabel: "Autonomous & Flexible",
    rightLabel: "Structured & Compliant"
  }
];

export const PXT_ITEMS: PXTItem[] = [
  {
    id: "pxt-1",
    type: "behavioral",
    text: "I prefer taking the lead on unassigned tasks and setting the team direction.",
    dimension: "assertiveness"
  },
  {
    id: "pxt-2",
    type: "aptitude",
    text: "A vendor offers a 15% discount on a $1,200 software subscription. What is the final discounted price of the subscription?",
    options: [
      { id: "a", text: "$1,020", isCorrect: true },
      { id: "b", text: "$1,050", isCorrect: false },
      { id: "c", text: "$1,080", isCorrect: false },
      { id: "d", text: "$980", isCorrect: false }
    ],
    timeLimit: 30
  },
  {
    id: "pxt-3",
    type: "behavioral",
    text: "I actively seek out team social gatherings and find it easy to network with cross-functional partners.",
    dimension: "sociability"
  },
  {
    id: "pxt-4",
    type: "aptitude",
    text: "A dev team completes 18 story points in a 2-week sprint. At this exact velocity, how many story points will they complete in 6 weeks?",
    options: [
      { id: "a", text: "36 points", isCorrect: false },
      { id: "b", text: "54 points", isCorrect: true },
      { id: "c", text: "72 points", isCorrect: false },
      { id: "d", text: "45 points", isCorrect: false }
    ],
    timeLimit: 30
  },
  {
    id: "pxt-5",
    type: "behavioral",
    text: "I prefer working on one task from start to finish rather than constantly juggling multiple shifting priorities.",
    dimension: "pace"
  },
  {
    id: "pxt-6",
    type: "aptitude",
    text: "If 3 servers can handle 4,500 requests per minute, how many requests can 5 identical servers handle in one minute?",
    options: [
      { id: "a", text: "6,000 requests", isCorrect: false },
      { id: "b", text: "7,500 requests", isCorrect: true },
      { id: "c", text: "8,000 requests", isCorrect: false },
      { id: "d", text: "9,000 requests", isCorrect: false }
    ],
    timeLimit: 30
  },
  {
    id: "pxt-7",
    type: "behavioral",
    text: "I find it comfortable to follow strict corporate protocols and stick strictly to standard operating procedures.",
    dimension: "conformity"
  },
  {
    id: "pxt-8",
    type: "aptitude",
    text: "An operations budget is reduced from $80,000 to $68,000. What is the exact percentage decrease of the budget?",
    options: [
      { id: "a", text: "12%", isCorrect: false },
      { id: "b", text: "15%", isCorrect: true },
      { id: "c", text: "18%", isCorrect: false },
      { id: "d", text: "20%", isCorrect: false }
    ],
    timeLimit: 40
  },
  {
    id: "pxt-9",
    type: "behavioral",
    text: "I voice my disagreement immediately during technical debates, even if it disrupts team consensus.",
    dimension: "assertiveness"
  },
  {
    id: "pxt-10",
    type: "aptitude",
    text: "If 4 developers can write a specific module in 6 days, how many days will it take 3 developers working at the exact same pace?",
    options: [
      { id: "a", text: "8 days", isCorrect: true },
      { id: "b", text: "7.5 days", isCorrect: false },
      { id: "c", text: "9 days", isCorrect: false },
      { id: "d", text: "5 days", isCorrect: false }
    ],
    timeLimit: 45
  },
  {
    id: "pxt-11",
    type: "behavioral",
    text: "I prefer resolving software defects independently in isolation rather than pairing or brainstorming with coworkers.",
    dimension: "sociability" // Low sociability indicates reserved/task-focused
  },
  {
    id: "pxt-12",
    type: "aptitude",
    text: "A software consulting contract pays $250 per hour. If a developer works 8 hours per day for 5 days, what is the total contract value?",
    options: [
      { id: "a", text: "$8,000", isCorrect: false },
      { id: "b", text: "$10,000", isCorrect: true },
      { id: "c", text: "$12,000", isCorrect: false },
      { id: "d", text: "$9,500", isCorrect: false }
    ],
    timeLimit: 35
  }
];
