export interface SVQDimension {
  id: string;
  name: string;
  description: string;
  color: string; // Tailwind text/bg color class for dashboard UI
  detailedDesc: string;
}

export interface SVQStatement {
  id: string;
  text: string;
  dimension: string; // matches SVQDimension.id
}

export const SVQ_DIMENSIONS: SVQDimension[] = [
  {
    id: "self_direction",
    name: "Self-Direction",
    description: "Independent thought and action; choosing, creating, and exploring.",
    color: "indigo",
    detailedDesc: "Your primary driver is intellectual and active autonomy. You place supreme importance on forming original concepts, expressing unique creativity, and retaining full control over your work stream."
  },
  {
    id: "stimulation",
    name: "Stimulation",
    description: "Excitement, novelty, and challenge in life.",
    color: "amber",
    detailedDesc: "You thrive on novelty, physical or intellectual risks, and highly dynamic projects. You prefer constant evolution and challenge over predictable operational routines."
  },
  {
    id: "hedonism",
    name: "Hedonism",
    description: "Pleasure and sensuous gratification for oneself.",
    color: "rose",
    detailedDesc: "You appreciate work-life balance, positive somatic states, and finding personal enjoyment in what you do. Fostering a rewarding and pleasurable career track is vital to you."
  },
  {
    id: "achievement",
    name: "Achievement",
    description: "Personal success through demonstrating competence according to social standards.",
    color: "emerald",
    detailedDesc: "You are highly motivated by demonstrating mastery, executing elite craft, and receiving objective peer or industry recognition for your functional contributions."
  },
  {
    id: "power",
    name: "Power",
    description: "Social status and prestige, control or dominance over people and resources.",
    color: "violet",
    detailedDesc: "You prioritize having systemic influence, administrative control, resource leverage, and steering authority. You aim to guide the organization's high-level direction."
  },
  {
    id: "security",
    name: "Security",
    description: "Safety, harmony, and stability of society, relationships, and self.",
    color: "blue",
    detailedDesc: "You seek stability, risk mitigation, operational predictability, and structural safety. For you, sustainable systems and clear organizational safety nets are paramount."
  },
  {
    id: "conformity",
    name: "Conformity",
    description: "Restraint of actions, inclinations, and impulses likely to upset others.",
    color: "orange",
    detailedDesc: "You value adhering to clear governance structures, respecting organizational hierarchies, and suppressing impulsive actions that could cause friction or undermine team harmony."
  },
  {
    id: "tradition",
    name: "Tradition",
    description: "Respect, commitment, and acceptance of cultural or organizational customs.",
    color: "teal",
    detailedDesc: "You respect historic practices, established professional standards, and cultural precedents. You believe in preserving institutional knowledge and time-tested methods."
  },
  {
    id: "benevolence",
    name: "Benevolence",
    description: "Preserving and enhancing the welfare of close working relations.",
    color: "pink",
    detailedDesc: "You focus heavily on the welfare of your direct team. Fostering helpfulness, loyalty, deep psychological safety, and reciprocal support in daily interactions is your core driver."
  },
  {
    id: "universalism",
    name: "Universalism",
    description: "Understanding, appreciation, tolerance, and protection for all people and nature.",
    color: "cyan",
    detailedDesc: "You prioritize systemic justice, broad ecological sustainability, open accessibility, and ethical fairness. You advocate for global social responsibility and equal opportunities."
  }
];

export const SVQ_STATEMENTS: SVQStatement[] = [
  // 1. Self-Direction (6 statements)
  { id: "svq-1", text: "Having new ideas, being creative, and inventing original solutions is highly important to me.", dimension: "self_direction" },
  { id: "svq-2", text: "I place great value on choosing my own goals and designing my own daily schedule.", dimension: "self_direction" },
  { id: "svq-3", text: "It is crucial for me to think things through independently and understand complex systems on my own.", dimension: "self_direction" },
  { id: "svq-4", text: "I seek full autonomy in executing my technical projects and hate micromanagement.", dimension: "self_direction" },
  { id: "svq-5", text: "I constantly look for original ways to approach existing, standard operational processes.", dimension: "self_direction" },
  { id: "svq-6", text: "Expressing my intellectual independence, even if it goes against the team consensus, is vital.", dimension: "self_direction" },

  // 2. Stimulation (5 statements)
  { id: "svq-7", text: "I enjoy taking calculated professional risks and steering into uncharted project territories.", dimension: "stimulation" },
  { id: "svq-8", text: "Having a highly dynamic, exciting, and constantly changing job is extremely important to me.", dimension: "stimulation" },
  { id: "svq-9", text: "I actively seek out novel tasks that push me out of my technical comfort zone.", dimension: "stimulation" },
  { id: "svq-10", text: "I quickly get bored with repetitive operational routines and need frequent shifts in scenery.", dimension: "stimulation" },
  { id: "svq-11", text: "I enjoy the rush of tackling high-stakes, unpredictable technical bottlenecks.", dimension: "stimulation" },

  // 3. Hedonism (5 statements)
  { id: "svq-12", text: "Having fun, enjoying my daily work activities, and keeping a positive mood is important to me.", dimension: "hedonism" },
  { id: "svq-13", text: "I prioritize maintaining a clean work-life boundary over working late hours just for promotion.", dimension: "hedonism" },
  { id: "svq-14", text: "I look for professional environments that actively promote physical and sensory comfort.", dimension: "hedonism" },
  { id: "svq-15", text: "Seeking out pleasurable micro-breaks and social humor with colleagues is highly valued by me.", dimension: "hedonism" },
  { id: "svq-16", text: "I believe that professional success is meaningless if the daily journey isn't personally enjoyable.", dimension: "hedonism" },

  // 4. Achievement (6 statements)
  { id: "svq-17", text: "Showing high competence, expert mastery, and executing elite-level craft is a key driver for me.", dimension: "achievement" },
  { id: "svq-18", text: "It is important to me that my supervisor and peers recognize me as an outstanding expert.", dimension: "achievement" },
  { id: "svq-19", text: "I set highly ambitious performance targets for myself and thrive on achieving them.", dimension: "achievement" },
  { id: "svq-20", text: "Winning technical competitions, receiving awards, or gaining public recognition is important to me.", dimension: "achievement" },
  { id: "svq-21", text: "I want to constantly expand my professional credentials and climb the technical ladder.", dimension: "achievement" },
  { id: "svq-22", text: "Outperforming standard company expectations and delivering high-impact metrics motivates me.", dimension: "achievement" },

  // 5. Power (5 statements)
  { id: "svq-23", text: "Being in charge, leading large initiatives, and directing team operations is important to me.", dimension: "power" },
  { id: "svq-24", text: "I value having authority over budgets, tools, and technical resource allocation.", dimension: "power" },
  { id: "svq-25", text: "Attaining high corporate status, title authority, and professional prestige is a goal of mine.", dimension: "power" },
  { id: "svq-26", text: "I prefer to sit at the primary decision-making table rather than just implementing others' plans.", dimension: "power" },
  { id: "svq-27", text: "I find satisfaction in possessing institutional influence and steering the company's direction.", dimension: "power" },

  // 6. Security (6 statements)
  { id: "svq-28", text: "Maintaining high job security, legal stability, and predictable income is deeply important to me.", dimension: "security" },
  { id: "svq-29", text: "I value working in a company with robust financial health and zero risk of sudden layoffs.", dimension: "security" },
  { id: "svq-30", text: "I prioritize rigorous risk assessment and thorough safety audits over rapid, untested deploys.", dimension: "security" },
  { id: "svq-31", text: "Maintaining data security, corporate privacy, and information safety standards is paramount.", dimension: "security" },
  { id: "svq-32", text: "I value clear, standardized emergency guidelines and business-continuity disaster recovery plans.", dimension: "security" },
  { id: "svq-33", text: "A structured, stable workplace environment where policies are clear is where I perform best.", dimension: "security" },

  // 7. Conformity (6 statements)
  { id: "svq-34", text: "It is important to me to always respect the established chain of command and executive authority.", dimension: "conformity" },
  { id: "svq-35", text: "I avoid actions or statements that could upset my team or cause corporate friction.", dimension: "conformity" },
  { id: "svq-36", text: "Strictly following all corporate rules, legal bylaws, and compliance policies is non-negotiable.", dimension: "conformity" },
  { id: "svq-37", text: "I prefer to align my communication style to fit standard corporate norms and etiquette.", dimension: "conformity" },
  { id: "svq-38", text: "I believe in honoring company consensus over pursuing my own individual, conflicting agendas.", dimension: "conformity" },
  { id: "svq-39", text: "I actively check my behavior to ensure I do not violate professional expectations or standards.", dimension: "conformity" },

  // 8. Tradition (6 statements)
  { id: "svq-40", text: "Honoring long-standing team customs, rituals, and cultural values is important to me.", dimension: "tradition" },
  { id: "svq-41", text: "I believe in preserving time-tested technical architectures over adopting unproven hype-driven tech.", dimension: "tradition" },
  { id: "svq-42", text: "I respect and uphold the legacy systems and foundational codebases established by my predecessors.", dimension: "tradition" },
  { id: "svq-43", text: "I place value on institutional knowledge and learning from the senior, experienced elders of the firm.", dimension: "tradition" },
  { id: "svq-44", text: "Upholding professional codes of honor and traditional business ethics is crucial for me.", dimension: "tradition" },
  { id: "svq-45", text: "I appreciate standard, formal onboarding methodologies and structured legacy ceremonies.", dimension: "tradition" },

  // 9. Benevolence (6 statements)
  { id: "svq-46", text: "Helping my close colleagues succeed and supporting them during tough sprint cycles is crucial to me.", dimension: "benevolence" },
  { id: "svq-47", text: "Fostering authentic loyalty, deep trust, and transparent friendship at work is highly important.", dimension: "benevolence" },
  { id: "svq-48", text: "I actively mentor junior engineers and share my knowledge without expecting anything in return.", dimension: "benevolence" },
  { id: "svq-49", text: "I place high value on psychological safety and keeping a kind, warm, supportive team tone.", dimension: "benevolence" },
  { id: "svq-50", text: "I would willingly slow down my own delivery velocity to help a teammate who is struggling.", dimension: "benevolence" },
  { id: "svq-51", text: "Forgiving team mistakes, learning together, and maintaining unconditional support is important.", dimension: "benevolence" },

  // 10. Universalism (6 statements)
  { id: "svq-52", text: "Ensuring equal opportunities, systemic fairness, and diverse representation is a core value.", dimension: "universalism" },
  { id: "svq-53", text: "I care deeply about our company's ecological carbon footprint and green sustainability policies.", dimension: "universalism" },
  { id: "svq-54", text: "Advocating for accessible user interfaces and digital inclusion for all disabled users is vital.", dimension: "universalism" },
  { id: "svq-55", text: "I believe corporate power should always be wielded ethically to protect vulnerable populations.", dimension: "universalism" },
  { id: "svq-56", text: "Fostering tolerance, open-mindedness, and global cross-cultural appreciation is crucial to me.", dimension: "universalism" },
  { id: "svq-57", text: "I support company investments in community service, pro-bono work, and social impact projects.", dimension: "universalism" }
];
