export interface ReidStatement {
  id: string;
  text: string;
  dimension: "theft" | "compliance" | "honesty";
  honestChoice: "Agree" | "Disagree"; // The choice indicating high integrity
}

export interface ReidDimension {
  id: "theft" | "compliance" | "honesty";
  name: string;
  description: string;
}

export const REID_DIMENSIONS: ReidDimension[] = [
  {
    id: "theft",
    name: "Workplace Theft Attitudes",
    description: "Evaluates attitudes towards unauthorized removal or misuse of company property and tolerance for coworker theft."
  },
  {
    id: "compliance",
    name: "Corporate Compliance",
    description: "Assesses commitment to organizational protocols, standards, and compliance procedures under stressful deadlines."
  },
  {
    id: "honesty",
    name: "Personal Honesty",
    description: "Measures standards of personal transparency, truthfulness under pressure, and accountability for personal errors."
  }
];

export const REID_STATEMENTS: ReidStatement[] = [
  {
    id: "reid_theft_1",
    text: "It is acceptable to take inexpensive office supplies home for personal use.",
    dimension: "theft",
    honestChoice: "Disagree"
  },
  {
    id: "reid_theft_2",
    text: "If an employee discovers a way to get extra merchandise without paying, they should keep it quiet.",
    dimension: "theft",
    honestChoice: "Disagree"
  },
  {
    id: "reid_theft_3",
    text: "Borrowing company tools or equipment for weekend personal use without asking is not really stealing.",
    dimension: "theft",
    honestChoice: "Disagree"
  },
  {
    id: "reid_theft_4",
    text: "An employee who sees a coworker taking small amounts of cash from the register should ignore it unless it becomes a pattern.",
    dimension: "theft",
    honestChoice: "Disagree"
  },
  {
    id: "reid_compliance_1",
    text: "It is perfectly fine to ignore minor company policies if you can get the work done faster.",
    dimension: "compliance",
    honestChoice: "Disagree"
  },
  {
    id: "reid_compliance_2",
    text: "Every employee should strictly report any compliance violation they witness, no matter how small.",
    dimension: "compliance",
    honestChoice: "Agree"
  },
  {
    id: "reid_compliance_3",
    text: "Some corporate rules are meant to be broken to keep the business running smoothly.",
    dimension: "compliance",
    honestChoice: "Disagree"
  },
  {
    id: "reid_compliance_4",
    text: "I would support a coworker who decides to bypass standard operating protocols to meet an urgent client need.",
    dimension: "compliance",
    honestChoice: "Disagree"
  },
  {
    id: "reid_honesty_1",
    text: "It is completely acceptable to exaggerate your past work experience on a resume if you know you can do the job.",
    dimension: "honesty",
    honestChoice: "Disagree"
  },
  {
    id: "reid_honesty_2",
    text: "If a cashier gives you too much change back, it is their mistake and you have no obligation to return it.",
    dimension: "honesty",
    honestChoice: "Disagree"
  },
  {
    id: "reid_honesty_3",
    text: "Being 100% honest with your supervisor at all times is unrealistic in a competitive workplace.",
    dimension: "honesty",
    honestChoice: "Disagree"
  },
  {
    id: "reid_honesty_4",
    text: "I would report an error I made even if it meant risking my reputation or job security.",
    dimension: "honesty",
    honestChoice: "Agree"
  }
];
