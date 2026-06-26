export interface PPAAdjective {
  word: string;
  dimension: "D" | "I" | "S" | "C";
  desc: string;
}

export interface PPAQuartet {
  id: number;
  adjectives: PPAAdjective[];
}

export const PPA_DIMENSIONS = [
  { id: "D", name: "Dominance (D)", desc: "The urge to control, direct, and conquer challenges. High scorers are assertive, bold, and highly result-oriented." },
  { id: "I", name: "Influence (I)", desc: "The urge to interact, persuade, and inspire others. High scorers are outgoing, expressive, and highly relationship-driven." },
  { id: "S", name: "Steadiness (S)", desc: "The urge to support, stabilize, and harmonize. High scorers are calm, patient, supportive, and consistent." },
  { id: "C", name: "Compliance (C)", desc: "The urge to analyze, align, and conform to standards. High scorers are precise, logical, careful, and systematic." }
];

export const PPA_QUARTETS: PPAQuartet[] = [
  {
    id: 1,
    adjectives: [
      { word: "Bold", dimension: "D", desc: "Daring and prepared to take risks" },
      { word: "Expressive", dimension: "I", desc: "Vividly showing thoughts and feelings" },
      { word: "Accommodating", dimension: "S", desc: "Eager to help and work with others" },
      { word: "Precise", dimension: "C", desc: "Highly accurate and exact in details" }
    ]
  },
  {
    id: 2,
    adjectives: [
      { word: "Decisive", dimension: "D", desc: "Able to make decisions quickly and confidently" },
      { word: "Persuasive", dimension: "I", desc: "Good at influencing others through reasoning" },
      { word: "Patient", dimension: "S", desc: "Able to remain calm and tolerant over time" },
      { word: "Systematic", dimension: "C", desc: "Methodical and organized in approach" }
    ]
  },
  {
    id: 3,
    adjectives: [
      { word: "Assertive", dimension: "D", desc: "Confident and direct in self-expression" },
      { word: "Outgoing", dimension: "I", desc: "Friendly, socially energetic, and responsive" },
      { word: "Steady", dimension: "S", desc: "Reliable, consistent, and balanced" },
      { word: "Analytical", dimension: "C", desc: "Logically thorough and detail-oriented" }
    ]
  },
  {
    id: 4,
    adjectives: [
      { word: "Competitive", dimension: "D", desc: "Striving to win or be more successful than others" },
      { word: "Enthusiastic", dimension: "I", desc: "Showing intense and eager enjoyment" },
      { word: "Gentle", dimension: "S", desc: "Mild, kind, and diplomatic with others" },
      { word: "Careful", dimension: "C", desc: "Avoiding errors and paying close attention" }
    ]
  },
  {
    id: 5,
    adjectives: [
      { word: "Ambitious", dimension: "D", desc: "Strongly driven to achieve success and grow" },
      { word: "Charming", dimension: "I", desc: "Extremely pleasing, polite, and likeable" },
      { word: "Sympathetic", dimension: "S", desc: "Showing concern, care, and active support" },
      { word: "Conscientious", dimension: "C", desc: "Wishing to do what is right and thorough" }
    ]
  },
  {
    id: 6,
    adjectives: [
      { word: "Forceful", dimension: "D", desc: "Strong, powerful, and highly influential" },
      { word: "Poised", dimension: "I", desc: "Elegant, self-assured, and balanced in front of peers" },
      { word: "Amiable", dimension: "S", desc: "Displaying a friendly and pleasant manner" },
      { word: "Orderly", dimension: "C", desc: "Neat, disciplined, and structured" }
    ]
  },
  {
    id: 7,
    adjectives: [
      { word: "Daring", dimension: "D", desc: "Adventurous and willing to challenge status quo" },
      { word: "Inspiring", dimension: "I", desc: "Providing motivation and positive energy" },
      { word: "Stable", dimension: "S", desc: "Firmly established and mentally calm under pressure" },
      { word: "Accurate", dimension: "C", desc: "Free from error and adhering to standards" }
    ]
  },
  {
    id: 8,
    adjectives: [
      { word: "Self-reliant", dimension: "D", desc: "Confident in one's own capabilities and judgment" },
      { word: "Friendly", dimension: "I", desc: "Kind, pleasant, and easy to speak with" },
      { word: "Quiet", dimension: "S", desc: "Calm, unobtrusive, and reflective" },
      { word: "Diplomatic", dimension: "C", desc: "Tactful and sensitive in negotiating relationships" }
    ]
  },
  {
    id: 9,
    adjectives: [
      { word: "Persistent", dimension: "D", desc: "Continuing firmly in a course of action despite obstacles" },
      { word: "Warm", dimension: "I", desc: "Affectionate, approachable, and encouraging" },
      { word: "Good-natured", dimension: "S", desc: "Easygoing, cheerful, and cooperative" },
      { word: "Disciplined", dimension: "C", desc: "Showing a high degree of order and self-control" }
    ]
  },
  {
    id: 10,
    adjectives: [
      { word: "Restless", dimension: "D", desc: "Constantly searching for improvement or action" },
      { word: "Cheerful", dimension: "I", desc: "Noticeably happy, optimistic, and bright" },
      { word: "Peaceful", dimension: "S", desc: "Free from conflict, seeking harmony" },
      { word: "Exact", dimension: "C", desc: "Strictly correct, precise, and rigorous" }
    ]
  },
  {
    id: 11,
    adjectives: [
      { word: "Strong-willed", dimension: "D", desc: "Resolute, determined, and stubborn in goals" },
      { word: "Optimistic", dimension: "I", desc: "Looking on the favorable side of events" },
      { word: "Satisfied", dimension: "S", desc: "Content with work-life balance and stable pace" },
      { word: "Self-controlled", dimension: "C", desc: "Control over one's impulses and emotions" }
    ]
  },
  {
    id: 12,
    adjectives: [
      { word: "Dynamic", dimension: "D", desc: "Positive in attitude and full of energy" },
      { word: "Lively", dimension: "I", desc: "Full of life, active, and high-spirited" },
      { word: "Tolerant", dimension: "S", desc: "Willing to accept other opinions or behaviors" },
      { word: "Respectful", dimension: "C", desc: "Showing high regard for rules and colleagues" }
    ]
  },
  {
    id: 13,
    adjectives: [
      { word: "Determined", dimension: "D", desc: "Firmness of purpose; resolved to win" },
      { word: "Convincing", dimension: "I", desc: "Capable of winning agreement or belief" },
      { word: "Cooperative", dimension: "S", desc: "Eager to work together for common goals" },
      { word: "Neat", dimension: "C", desc: "Highly organized and clean-cut in work" }
    ]
  },
  {
    id: 14,
    adjectives: [
      { word: "Independent", dimension: "D", desc: "Free from outside control; self-governing" },
      { word: "Trusting", dimension: "I", desc: "Believing in the reliability or goodness of others" },
      { word: "Loyal", dimension: "S", desc: "Giving or showing firm and constant support" },
      { word: "High-principled", dimension: "C", desc: "Guided by strong ethical rules and standards" }
    ]
  },
  {
    id: 15,
    adjectives: [
      { word: "Inquisitive", dimension: "D", desc: "Eager for knowledge; curious and analytical" },
      { word: "Playful", dimension: "I", desc: "Lighthearted, creative, and fun-loving" },
      { word: "Calm", dimension: "S", desc: "Not showing or feeling anger or anxiety" },
      { word: "Logical", dimension: "C", desc: "Reasoning conducted according to strict principles" }
    ]
  },
  {
    id: 16,
    adjectives: [
      { word: "Pioneering", dimension: "D", desc: "Developing or using new ideas or methods" },
      { word: "Sociable", dimension: "I", desc: "Willing to talk and engage with others easily" },
      { word: "Easygoing", dimension: "S", desc: "Relaxed, tolerant, and easy to work with" },
      { word: "Restrained", dimension: "C", desc: "Moderate, prudent, and self-controlled" }
    ]
  },
  {
    id: 17,
    adjectives: [
      { word: "Venturous", dimension: "D", desc: "Willing to embark on bold, uncertain paths" },
      { word: "Popular", dimension: "I", desc: "Liked, admired, or supported by many people" },
      { word: "Contented", dimension: "S", desc: "Happy, satisfied, and comfortable in place" },
      { word: "Perfectionist", dimension: "C", desc: "Refusing to accept any standard short of perfect" }
    ]
  },
  {
    id: 18,
    adjectives: [
      { word: "Vigorous", dimension: "D", desc: "Strong, healthy, and full of energy or force" },
      { word: "Talkative", dimension: "I", desc: "Fond of making connections and verbalizing ideas" },
      { word: "Harmonious", dimension: "S", desc: "Pleasant, seeking unity, and avoiding discord" },
      { word: "Tactful", dimension: "C", desc: "Adept at handling difficult situations without offense" }
    ]
  },
  {
    id: 19,
    adjectives: [
      { word: "Courageous", dimension: "D", desc: "Brave; confident in facing difficult situations" },
      { word: "Interactive", dimension: "I", desc: "Facilitating communication and collaboration" },
      { word: "Sincere", dimension: "S", desc: "Free from pretense or deceit; genuine" },
      { word: "Structured", dimension: "C", desc: "Methodical, structured, and consistent" }
    ]
  },
  {
    id: 20,
    adjectives: [
      { word: "Original", dimension: "D", desc: "Highly creative and thinking independently" },
      { word: "Animated", dimension: "I", desc: "Lively, expressive, and spirited" },
      { word: "Mild", dimension: "S", desc: "Gentle, serene, and soft-spoken" },
      { word: "Precise", dimension: "C", desc: "Paying strict attention to standards and accuracy" }
    ]
  },
  {
    id: 21,
    adjectives: [
      { word: "Direct", dimension: "D", desc: "Straightforward and honest in speech or action" },
      { word: "Inspiring", dimension: "I", desc: "Providing motivation and positive energy" },
      { word: "Patient", dimension: "S", desc: "Quietly tolerant of delays or challenges" },
      { word: "Detailed", dimension: "C", desc: "Paying strict attention to fine structures" }
    ]
  },
  {
    id: 22,
    adjectives: [
      { word: "Assertive", dimension: "D", desc: "Confident in standing ground and putting views forward" },
      { word: "Enthusiastic", dimension: "I", desc: "Eager, responsive, and highly engaged" },
      { word: "Steady", dimension: "S", desc: "Composed, balanced, and consistent" },
      { word: "Conscientious", dimension: "C", desc: "Meticulous, thorough, and careful" }
    ]
  },
  {
    id: 23,
    adjectives: [
      { word: "Decisive", dimension: "D", desc: "Quick and firm in making judgments" },
      { word: "Outgoing", dimension: "I", desc: "Socially responsive and quick to build ties" },
      { word: "Supportive", dimension: "S", desc: "Providing encouragement, help, or emotional help" },
      { word: "Standard-focused", dimension: "C", desc: "Adhering perfectly to regulatory rules" }
    ]
  },
  {
    id: 24,
    adjectives: [
      { word: "Bold", dimension: "D", desc: "Daring and prepared to take risks" },
      { word: "Expressive", dimension: "I", desc: "Vividly showing thoughts and feelings" },
      { word: "Accommodating", dimension: "S", desc: "Polite, obliging, and service-oriented" },
      { word: "Precise", dimension: "C", desc: "Highly accurate and exact in details" }
    ]
  }
];
