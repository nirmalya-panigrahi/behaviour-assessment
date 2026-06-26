export interface EQDimension {
  id: string;
  name: string;
  desc: string;
}

export interface EQStatement {
  id: string;
  text: string;
  dimension: string;
}

export const EQ_DIMENSIONS: EQDimension[] = [
  {
    id: "empathy",
    name: "Empathy",
    desc: "The capacity to perceive, understand, and respect the emotions, perspectives, and unexpressed experiences of team members."
  },
  {
    id: "stress_tolerance",
    name: "Stress Tolerance",
    desc: "The ability to withstand adverse events, intense workloads, and fast-shifting situations without crumbling or making impulsive choices."
  },
  {
    id: "emotional_awareness",
    name: "Emotional Self-Awareness",
    desc: "The skill of identifying, naming, and understanding your own emotional states, physiological triggers, and subsequent professional impact."
  }
];

export const EQ_STATEMENTS: EQStatement[] = [
  // Emotional Self-Awareness
  { id: "eq-1", text: "I can accurately identify what triggered my current frustration, anxiety, or excitement in real time.", dimension: "emotional_awareness" },
  { id: "eq-2", text: "I am aware of how my non-verbal body language and tone of voice affect others during tense team discussions.", dimension: "emotional_awareness" },
  { id: "eq-3", text: "I recognize the early warning signs of professional burnout or cognitive strain in my own body and mind.", dimension: "emotional_awareness" },
  { id: "eq-4", text: "I understand how my personal biases, mood, or stress can cloud my objective evaluations of teammates.", dimension: "emotional_awareness" },
  { id: "eq-5", text: "I can clearly articulate the specific emotion I am experiencing, rather than feeling a general, vague state of being 'stressed'.", dimension: "emotional_awareness" },

  // Stress Tolerance
  { id: "eq-6", text: "I maintain clear, rational, and strategic decision-making even when project deadlines are suddenly accelerated.", dimension: "stress_tolerance" },
  { id: "eq-7", text: "I can intentionally calm my physiological stress response (like shallow breathing or a racing heart) when under high scrutiny.", dimension: "stress_tolerance" },
  { id: "eq-8", text: "I view unexpected system outages, critical bug reports, or major code reviews as solvable challenges rather than personal failures.", dimension: "stress_tolerance" },
  { id: "eq-9", text: "I actively avoid making impulsive commitments or architecture choices when feeling overwhelmed or highly pressured.", dimension: "stress_tolerance" },
  { id: "eq-10", text: "I recover quickly from major setbacks, negative stakeholder reviews, or failed deployments without losing operational momentum.", dimension: "stress_tolerance" },

  // Empathy
  { id: "eq-11", text: "I can accurately sense the unspoken frustration or anxiety of colleagues in remote and in-person syncs.", dimension: "empathy" },
  { id: "eq-12", text: "I deliberately adjust my feedback and delivery style depending on the emotional receptivity and personality of the recipient.", dimension: "empathy" },
  { id: "eq-13", text: "I prioritize actively listening to a peer's structural difficulties or concerns before proposing technical or organizational fixes.", dimension: "empathy" },
  { id: "eq-14", text: "I notice when a quieter team member is feeling excluded or overshadowed and proactively create space for them to speak.", dimension: "empathy" },
  { id: "eq-15", text: "I naturally weigh how organizational change or architectural shifts will affect the psychological safety of our engineering staff.", dimension: "empathy" }
];
