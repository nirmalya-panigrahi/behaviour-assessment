export interface CWBDimension {
  id: "absenteeism" | "safety" | "compliance";
  name: string;
  desc: string;
}

export interface CWBStatement {
  id: string;
  text: string;
  dimension: "absenteeism" | "safety" | "compliance";
}

export const CWB_DIMENSIONS: CWBDimension[] = [
  {
    id: "absenteeism",
    name: "Attendance Integrity (Absenteeism Tendencies)",
    desc: "Measures tendencies related to unauthorized extensions of breaks, unscheduled personal days, or leaving early without formal approval."
  },
  {
    id: "safety",
    name: "Workplace Safety Compliance",
    desc: "Measures adherence to safety briefings, protective gear requirements, and hazardous operations standards versus taking short-cuts."
  },
  {
    id: "compliance",
    name: "Operational Rule Compliance",
    desc: "Measures commitment to standard operating procedures, mandatory logging, procurement policies, and strict compliance guidelines under pressure."
  }
];

export const CWB_STATEMENTS: CWBStatement[] = [
  // Absenteeism (4 items)
  {
    id: "cwb-1",
    text: "I extend my designated break times beyond the official limit if I feel particularly fatigued.",
    dimension: "absenteeism"
  },
  {
    id: "cwb-2",
    text: "I take an unscheduled day off by calling in sick when I actually just need personal downtime.",
    dimension: "absenteeism"
  },
  {
    id: "cwb-3",
    text: "I leave the workplace a bit earlier than my shift schedule dictates if my primary tasks are already finished.",
    dimension: "absenteeism"
  },
  {
    id: "cwb-4",
    text: "I delay returning from lunch or scheduled breaks without proactively informing my direct supervisor.",
    dimension: "absenteeism"
  },

  // Safety (4 items)
  {
    id: "cwb-5",
    text: "I bypass safety protocols or hazard warnings if they seem redundant or slow down my current workflow.",
    dimension: "safety"
  },
  {
    id: "cwb-6",
    text: "I skip wearing mandated protective gear for quick tasks that take only a few minutes.",
    dimension: "safety"
  },
  {
    id: "cwb-7",
    text: "I ignore equipment pre-operation safety inspections if the tools have been functioning perfectly all week.",
    dimension: "safety"
  },
  {
    id: "cwb-8",
    text: "I handle minor machinery or specialized procedures without checking the official safety checklists first.",
    dimension: "safety"
  },

  // Compliance (4 items)
  {
    id: "cwb-9",
    text: "I skip mandatory documentation or logging steps if my schedule is busy and I am under high pressure.",
    dimension: "compliance"
  },
  {
    id: "cwb-10",
    text: "I bypass official procurement or software installation guidelines to get necessary tools faster.",
    dimension: "compliance"
  },
  {
    id: "cwb-11",
    text: "I choose to ignore strict company compliance policies if they interfere with hitting key project deadlines.",
    dimension: "compliance"
  },
  {
    id: "cwb-12",
    text: "I omit reporting minor policy compliance errors made by team members to avoid unnecessary interpersonal friction.",
    dimension: "compliance"
  }
];
