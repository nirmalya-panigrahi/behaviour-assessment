export interface PECDimension {
  id: "intrapersonal_regulation" | "interpersonal_empathy";
  name: string;
  desc: string;
}

export interface PECStatement {
  id: string;
  text: string;
  dimension: "intrapersonal_regulation" | "interpersonal_empathy";
}

export const PEC_DIMENSIONS: PECDimension[] = [
  {
    id: "intrapersonal_regulation",
    name: "Intrapersonal Emotional Regulation",
    desc: "The capacity to manage, redirect, and constructively leverage your own emotional states and stress triggers to maintain focus and balance."
  },
  {
    id: "interpersonal_empathy",
    name: "Interpersonal Empathy State",
    desc: "The capability to tune into, mirror, and validate the emotional experiences, unspoken concerns, and vulnerabilities of your peers."
  }
];

export const PEC_STATEMENTS: PECStatement[] = [
  // Intrapersonal Emotional Regulation (4 items)
  {
    id: "pec-1",
    text: "During intense pressure, I can easily calm my physiological stress response and regain clear, focused thinking.",
    dimension: "intrapersonal_regulation"
  },
  {
    id: "pec-2",
    text: "I immediately recognize when my focus shifts or degrades due to an underlying internal irritation or emotional trigger.",
    dimension: "intrapersonal_regulation"
  },
  {
    id: "pec-3",
    text: "When I feel a surge of anger or frustration, I know exactly how to deploy cognitive reframing to see the issue objectively.",
    dimension: "intrapersonal_regulation"
  },
  {
    id: "pec-4",
    text: "I can intentionally shift my emotional state from frustration to curiosity when facing complex or repetitive software bugs.",
    dimension: "intrapersonal_regulation"
  },
  
  // Interpersonal Empathy State (4 items)
  {
    id: "pec-5",
    text: "When a colleague is upset, I naturally mirror and validate their emotional state rather than trying to fix it immediately.",
    dimension: "interpersonal_empathy"
  },
  {
    id: "pec-6",
    text: "I find it easy to support and comfort teammates when they are dealing with workplace disappointment or negative reviews.",
    dimension: "interpersonal_empathy"
  },
  {
    id: "pec-7",
    text: "I easily notice the subtle body language signals and expressions when a colleague feels unheard or excluded in a group discussion.",
    dimension: "interpersonal_empathy"
  },
  {
    id: "pec-8",
    text: "When listening to a peer's personal challenges, I stay emotionally present without letting my own thoughts drift to secondary tasks.",
    dimension: "interpersonal_empathy"
  }
];
