import { MSCEITScenario } from "../types";

export const MSCEIT_SCENARIOS: MSCEITScenario[] = [
  {
    id: "msceit-1",
    title: "Reorganization Anxiety",
    vignette: "An employee feels both blindsided and anxious about an upcoming corporate reorganization. They have been with the company for three years and have consistently delivered high results, but they now worry their specialized role might be redundant or demoted under the new operational structure. This has led to noticeable withdrawal during sprint planning and team meetings.",
    options: [
      {
        id: "msceit-1-opt-a",
        text: "Acknowledge their anxiety in private. Explain that reorganization is normal and they should focus on their core day-to-day work, as high performance is the best insurance against corporate shifts.",
        expertScore: 2,
        feedback: "Ineffective. This dismisses their specific anxiety and fails to address the blindsided feeling or provide actionable clarity regarding their role."
      },
      {
        id: "msceit-1-opt-b",
        text: "Schedule a 1-on-1 session. Validate their feelings of being blindsided, explain the high-level goals of the restructure transparently, and invite them to co-create a transition plan highlighting how their specialized skills can align with the new structure.",
        expertScore: 5,
        feedback: "Highly Effective. Active validation combined with co-creation addresses both the acute emotional state and practical alignment, restoring agency."
      },
      {
        id: "msceit-1-opt-c",
        text: "In the next team sprint planning, publicly highlight their past achievements and declare that their role is safe, in order to boost their confidence in front of peers and squash any organizational rumors.",
        expertScore: 1,
        feedback: "Highly Ineffective. This breaches confidentiality, risks embarrassing the employee publicly, and makes promises that you as a manager may not be able to guarantee."
      },
      {
        id: "msceit-1-opt-d",
        text: "Suggest they meet with the HR transition lead to discuss their career anxieties, while you focus on facilitating the sprint meetings to keep the team's delivery velocity stable.",
        expertScore: 3,
        feedback: "Neutral. Providing official HR resources is helpful, but abdicating your personal leadership and direct support leaves the employee feeling isolated."
      }
    ]
  },
  {
    id: "msceit-2",
    title: "Public Presentation Friction",
    vignette: "During a high-stakes client presentation, a senior engineer is interrupted and corrected by a junior developer regarding a technical database constraint. The senior engineer feels deeply embarrassed, defensive, and slighted, leading to a chilly, tense atmosphere for the rest of the meeting. The client notices the friction and asks if the team is aligned on the architecture.",
    options: [
      {
        id: "msceit-2-opt-a",
        text: "Address the tension immediately in front of the client by saying, 'We love lively debate here! Our team is fully aligned on the target; we are just hashing out the final technical schema. Let's proceed with the presentation and deep-dive into the database design later.'",
        expertScore: 4,
        feedback: "Effective. Gracefully de-escalates public client-facing friction, maintains team professionalism, and deferred deep technical details to a later session."
      },
      {
        id: "msceit-2-opt-b",
        text: "Ignore the disruption during the call. After the presentation, schedule separate meetings with both developers to reprimand the junior for disrespecting seniority and the senior for showing defensiveness in front of a client.",
        expertScore: 2,
        feedback: "Ineffective. Focuses purely on punitive measures rather than emotional regulation, failing to salvage the active presentation or build a constructive resolution."
      },
      {
        id: "msceit-2-opt-c",
        text: "Intervene to support the senior engineer immediately. Overrule the junior's comment in the meeting to re-establish the senior's authority, saying 'We will stick to the senior's architecture for this proposal as it is tried and tested.'",
        expertScore: 1,
        feedback: "Highly Ineffective. Shuts down technical accuracy, harms psychological safety, and fails to reassure the client about the team's alignment."
      },
      {
        id: "msceit-2-opt-d",
        text: "Request a 5-minute break in the presentation to align. In a private breakout, validate the senior's embarrassment, thank the junior for their precision, and agree on a unified, diplomatic message to present to the client.",
        expertScore: 5,
        feedback: "Highly Effective. Actively manages the acute emotional states, ensures accurate technical alignment, and rescues the client presentation."
      }
    ]
  },
  {
    id: "msceit-3",
    title: "Security Delay Conflict",
    vignette: "A product launch has been delayed due to an unforeseen security vulnerability. The product manager is highly frustrated and angry at the QA team for discovering it 'too late' in the cycle, while the QA lead feels demoralized and unappreciated for raising a critical risk that saved the company from a compliance catastrophe. The resulting team tension is paralyzing product development.",
    options: [
      {
        id: "msceit-3-opt-a",
        text: "Hold a joint retro meeting. Refocus the conversation strictly on technical timeline recovery, warning both parties that blaming each other is unprofessional and that the launch date must be met.",
        expertScore: 2,
        feedback: "Ineffective. Suppresses active emotions and avoids addressing the underlying division, which will lead to prolonged passive-aggressive behavior."
      },
      {
        id: "msceit-3-opt-b",
        text: "Meet with each lead separately first to listen to their frustrations. During the joint alignment, publicly commend the QA team for protecting the brand's security, validate the PM's launch pressure, and collaborate on a realistic phased rollout that prioritizes safety.",
        expertScore: 5,
        feedback: "Highly Effective. Validates both opposing emotional drivers (launch anxiety vs. quality pride) and channels them into a structured collaborative solution."
      },
      {
        id: "msceit-3-opt-c",
        text: "Sponsor a team lunch to relieve stress. Encourage everyone to put work arguments aside and socialize, hoping that rebuilding social bonds will naturally resolve the operational tension.",
        expertScore: 3,
        feedback: "Neutral. Helpful for social warmth but fails to address the systemic professional conflict, leaving the core operational bottleneck unaddressed."
      },
      {
        id: "msceit-3-opt-d",
        text: "Side with the QA lead. Tell the product manager that security is paramount, and instruct them to issue a formal apology to the QA team for questioning their timing.",
        expertScore: 1,
        feedback: "Highly Ineffective. Creates winning and losing factions, exacerbates the PM's frustration, and fails to foster an integrated, cooperative team dynamic."
      }
    ]
  },
  {
    id: "msceit-4",
    title: "Emergency Overflow Backlog",
    vignette: "An extremely capable senior designer is coping with a severe personal family emergency. They are trying to maintain their full workload but are clearly exhausted, irritable, and making uncharacteristic errors in high-visibility deliverables. Team members are quietly absorbing their overflow work but are starting to express resentment about the unequal distribution of labor.",
    options: [
      {
        id: "msceit-4-opt-a",
        text: "Gently schedule a private conversation. Express deep care for their personal situation, offer to coordinate a temporary redistribute-and-recover plan for their deliverables, and actively connect them with company mental health and leave resources.",
        expertScore: 5,
        feedback: "Highly Effective. Combines strong empathy with structured support, preserving both the designer's dignity and the team's workload equity."
      },
      {
        id: "msceit-4-opt-b",
        text: "Avoid bringing up their personal issues to respect their privacy. Adjust their assignments silently in Jira without discussing it, hoping their family situation resolves soon.",
        expertScore: 3,
        feedback: "Neutral. Respects privacy but leaves both the designer and the team in a state of ambiguity and unresolved operational strain."
      },
      {
        id: "msceit-4-opt-c",
        text: "Confront them about their declining quality of work. Explain that while family comes first, the team cannot continue to subsidize their performance drop, and suggest they take a formal unpaid leave of absence.",
        expertScore: 2,
        feedback: "Ineffective. Lacks empathy, creates high friction, and risks alienating a key contributor during an acute crisis."
      },
      {
        id: "msceit-4-opt-d",
        text: "In a team-wide meeting, explain the designer's personal emergency to everyone and ask for volunteers to officially split their remaining backlog for the next two weeks to alleviate team resentment.",
        expertScore: 1,
        feedback: "Highly Ineffective. Violates the designer's privacy, exposes sensitive personal issues without consent, and places subtle pressure on team peers."
      }
    ]
  }
];
