# Situational Judgement Testing (SJT) Suite

A professional, high-fidelity assessment platform to practice and master **Situational Judgement Tests (SJTs)**. This application is modeled after real-world corporate messaging systems (e.g., Slack or Microsoft Teams) to provide an immersive, modern testing interface.

---

## 🎨 Design Theme & Core Concept
Rather than displaying a dry, academic form, this application embeds the user directly inside an **Enterprise Communication Sandbox**:
- **Slack/Teams Split-Pane Interface (`layoutVariant="split_pane"`)**:
  - **Left Split-Pane**: A live chat-thread board showing the active scenario message from VPs, Directors, and Managers, with initials-colored avatars and custom channel labels (e.g., `#eng-delivery`, `#ops-finance`, `#ethics-compliance`).
  - **Right Split-Pane**: A split-screen context cabinet containing active "Reference Briefs" (system logs, internal emails, risk profiles) and the interactive "Impact Matrix".
- **Dynamic Reply Blocks**: Actionable choices are structured as clickable communication blocks resembling real chat draft replies. Clicking an option immediately updates the thread, triggering a realistic typing delay and a custom-crafted coaching response directly from the team lead.
- **Micro-animations**: Staggered chat bubble entries and active indicator pulses created using lightweight, performant `motion` animations.

---

## 📊 Core Features & Assessment Rubrics
1. **Comprehensive Talent & Values Portrait Hub**:
   - Replaces generic scorecards with a unified profile card that dynamically synthesizes results across all taken assessments (SJT, BVA, SVQ, Mercer).
   - Generates a bespoke **Synthesized Archetype Title** (e.g., "Evolutionary Decisive Archetype") and an in-depth deterministic narrative explaining your tactical judgment, core values, motivational drivers, and workplace culture style.
   - Displays a visual **Assessment Footprint** tracking completion states, with specific metric card grids for active dimensions.
   - Provides a modular evaluation board allowing you to click "View Report" to review details, or "Reset Evaluation" to clear any single module and retake it from scratch.
2. **"Custom SJTs: Attitudes & Behaviors" (6 Scenarios)**:
   - **Inter-personal Team Disputes**: Moderating API contract deadlocks, over-promised product release delays, and coordinating account executive communications.
   - **Operational Budget Shortages**: Slicing OPEX budgets under QBR duress and optimizing cloud infrastructure bill spikes without customer SLA degradation.
   - **Ethical Compliance Issues**: Quarantining competitor data leaks during public municipal bids and refusing to falsify SOC 2 security documents.
3. **"Barrett Values (BVA): Attitudes & Behaviors" (Interactive Card Sort)**:
   - **100 Standalone Professional Values**: A curated repository of 100 attributes (e.g., Accountability, Synergy, Discovery, Integrity), each tagged with a unique category and a **strictly 4-word explanation tag** (e.g., "Taking ownership of actions").
   - **Forced-Choice Kanban Interface**: Designed with `allocationMode="kanban_card_sort"`. Drag-and-drop category tracks organize items into "Core to Me", "Desirable", and "Irrelevant".
   - **Constraint Verification Overlay**: Restricts the critical "Core to Me" track to a strict limit of **exactly 5 cards**. Trying to allocate a 6th card immediately triggers an absolute modal warning and a micro-shake feedback animation.
   - **Dual Interaction Support**: Integrates high-fidelity drag-and-drop gestures supplemented by intuitive quick-sort click buttons for responsive execution in sandboxed environments or on mobile screens.
4. **"Schwartz Values (SVQ): Attitudes & Behaviors" (Linear Asymmetric Scale)**:
   - **57 Behavioral Motivators**: Ratings are based on 57 distinct self-direction and universal motivational statements (e.g., "Having new ideas and being creative is important to me").
   - **Linear Asymmetric Scale**: Deploys a customized `<LinearScaler/>` utilizing a non-linear 9-point scale ranging from `-1` (Opposed to my values) to `0` (Not important) up to `7` (Of supreme importance) using discrete radio-toggle segments.
   - **10 Basic Human Dimensions**: Processes responses to calculate averaged indices across Schwartz's 10 dimensions (Self-Direction, Stimulation, Hedonism, Achievement, Power, Security, Conformity, Tradition, Benevolence, and Universalism).
   - **Alignment Archetype Profiler**: Automatically determines your primary corporate value alignment archetype (e.g., *Autonomous Innovator*, *High-Beta Change Catalyst*, *Risk-Mitigating Stability Guardian*) based on your highest-scoring motivators.
5. **"Workplace Culture (Mercer): Attitudes & Behaviors" (Linear Bipolar Scale)**:
   - **10 Core Workplace Polarities**: Pairs of opposing workplace operational preference descriptions mapped across key culture dimensions (e.g., Autonomy vs. Governance, Collaboration vs. Individualism, Adaptability vs. Predictability).
   - **5-Point Bipolar Proximity Scale**: Deploys a customized `<LinearScaler/>` utilizing a 5-step bipolar scale ranging from `A++` (Strong preference for Left Option) to `Neutral / Balanced` to `B++` (Strong preference for Right Option) to measure proximity weighting.
   - **Polar-Boundary Rendering**: Displays descriptions at the far left and far right boundaries of the slider tracking view, complemented by a center-anchored tracking slider and a dynamic visual proximity indicator array.
    - **Culture Match Dashboard**: Automatically computes your overall Cultural Persona (e.g., *Sovereign Generalist Adaptability*, *Structured Process Execution*, *Balanced Hybrid Operator*), shows horizontal polarity tracks with sliding markers, and highlights your core operational pillars.
6. **"EQ-i 2.0 (EQ Behave): Attitudes & Behaviors" (Emotional Competency Assessment)**:
   - **15 Emotional Competency Prompts**: Map self-regulation, empathy, and stress resilience behaviors.
   - **5-Point Competency Scale**: Deploys `<LinearScaler/>` with `scaleSteps="eq"` ranging from *Never* to *Always*.
   - **EQ-i Competency Anchor Dashboard**: Automatically computes your primary emotional anchor points and lists detail cards with tailored growth advice.
7. **"MSCEIT (EQ Ability): Attitudes & Behaviors" (Emotional Intelligence Ability Assessment)**:
   - **4 Situational Workplace Tension Case Scenarios**: Users analyze complex scenarios involving conflicting team emotions, passive-aggressive friction, burnout, and inter-departmental standoffs.
   - **Multi-Row Stacked Slider Matrix**: Deploys `<LinearScaler/>` with `scaleSteps="msceit"`, letting users independently rate the performance effectiveness of 4 distinct management responses on a 5-step scale from *Highly Ineffective* to *Highly Effective*.
   - **Compound Scoring Engine**: Computes user alignment against a consensus-expert key matrix, calculating precise percentage-based similarity scores.
   - **Expert Consensus Match Dashboard**: Reviews results with beautiful radial indicators, performance bands (*Expert Consensus Leader*, *Proficient Emotional Facilitator*, *Developing Coordinator*), and expert rationales explaining each option.
8. **"Profile of Emotion (PEC): Attitudes & Behaviors" (Emotional Competence & Empathy Assessment)**:
   - **8 Behavioral Self-Reflection Prompts**: Directly tracks intrapersonal emotional regulation (identifying, controlling, and redirecting stress triggers) and interpersonal empathy states (mirroring and supporting peers).
   - **5-Point Agreement Scaler**: Deploys a customized `<LinearScaler/>` with `scaleSteps="pec"` rendering standard, clean, non-colored choice bars from *Strongly Disagree* to *Strongly Agree*.
   - **Competency Anchor Dashboard**: Automatically computes your highest emotional competence anchor (Intrapersonal Regulation vs. Interpersonal Empathy), displays horizontal progress tracking segments, and provides a comprehensive detailed statement analysis block.
9. **"Thomas International PPA (DISC): Attitudes & Behaviors" (Behavioral Profile & Compliance Assessment)**:
   - **24 Forced-Choice Adjective Quartets**: Features a balanced catalog of 24 statement quartets. Each quartet contains exactly 4 professional adjectives representing distinct DISC dimensions (Dominance, Influence, Steadiness, and Compliance) with equal social desirability.
   - **Ipsative Choice-Clearing Controller**: Deploys a vertical card stack of adjectives with dual plus (+) and minus (-) icons next to each word. Selecting a word as "Most Like Me" (+) or "Least Like Me" (-) dynamically clears and manages conflicting inputs to ensure strict single-choice constraints per quartet.
   - **Triple-Profile Behavioral Analysis**: Calculates three distinct behavioral profiles matching the authentic Thomas PPA methodology: Self-Image (MOST choices), Work Mask (LEAST choices), and Core Behavior (MOST - LEAST difference).
   - **DISC Competency & Archetype Dashboard**: Spotlights your primary natural behavioral style (The Challenger, The Influencer, The Supporter, or The Analyzer) using horizontal bipolar scale segments, detailed competency descriptions, and a full forced-choice audit trail.
10. **"Profiles International PXT: Attitudes & Behaviors" (Cognitive & Behavioral Integrated Assessment)**:
    - **12 Alternating Hybrid Sequence Items**: Integrates a seamless, multi-domain sequence alternating between 5-point Likert behavioral style statements and strict timed cognitive aptitude estimation word problems.
    - **Dynamic Layout & Pacing Manager**: Installs a hybrid component that dynamically switches layouts. It serves behavioral statements using an agreement-based `<LinearScaler/>` and instantly transforms the screen into a timed, paced input card with a ticking down visual progress bar when an aptitude problem is served.
    - **State Preservation & Timeout Engine**: Protects user context by preserving index, answers, and intervals. If the countdown timer hits zero on a timed math question, it logs a "timeout" (0 score) and auto-advances, providing clear feedback without blocking flow.
    - **Bipolar Scales & Cognitive Precision Dashboard**: Renders four horizontal visual sliders for behavioral dimensions (Assertiveness, Sociability, Pace, and Conformity) alongside a radial accuracy dial charting your numerical problem-solving quotient and average answer pacing.
11. **"SACS Behavior (CWB): Attitudes & Behaviors" (Counterproductive Work Behavior Assessment)**:
    - **12 Target Non-compliance Statements**: Formulates 12 key behavior markers investigating unauthorized absenteeism, safety shortcuts, and rule omissions under stressful or busy conditions.
    - **Dual Input Interface**: Fully implements the high-contrast `<LinearScaler/>` 5-step controller with `scaleSteps="cwb"` alongside a prominent **Frequency Button Controller** for responsive clicking.
    - **Real-time Alert Telemetry System**: Monitors answer velocities and compliance flags. If an answer is selected too rapidly (<1.5 seconds) or indicates elevated compliance shortcuts (e.g. "Often" or "Frequently" on a CWB item), it streams instant alert warning notifications into a visual Telemetry Console.
    - **Integrity Index & Risk Diagnostic Report**: Displays an interactive circular Compliance Index gauge mapping safe workplace alignment, prints 3 horizontal hazard dimensions (Absenteeism, Safety, Compliance) with risk ranges, delivers a professional coaching insight strategy, and outlines the complete telemetry audit logs.
12. **"Reid Report Integrity: Attitudes & Behaviors" (Pre-Employment Integrity & Honesty Assessment)**:
    - **Point-Blank Integrity Prompts**: Formulates 12 direct, point-blank statements evaluating workplace theft, policy compliance, and personal honesty.
    - **`<BinaryTriage/>` Control System**: deploys a fast-turnaround card slider container that captures absolute Agree/Disagree selections with `itemTimeoutMs="5000"` and `backtrackingAllowed="false"`.
    - **Auto-Advance & Timeout Pipings**: Dynamically tracks 5.00s countdown thresholds. If a question times out, the system flags the response state as "Timed Out" and instantly slides the next card into view.
    - **Real-time Integrity Telemetry Monitor**: Audits decision velocities and safety flag signals, streaming live security telemetry logs to a visible triage sidebar.
    - **Integrity Compliance Report**: Renders a dynamic circular SVG Compliance Index gauge, horizontal score tracking bars for each dimension, professional coaching alignment recommendations, and an itemized triage audit trail.
13. **"Giunti Safety Test" (Reaction Latency & Distraction Reflex Assessment)**:
    - **Vigilance Hazard Monitoring**: Implements a four-quadrant interactive monitor simulating hazard tracking fields.
    - **`<InteractionSandbox/>`**: Configured with `sandboxType="canvas_physics"`, presenting responsive grid overlays and high-speed target/distractor spawning sequences.
    - **Latency Clock Tracking**: Measures pixel-level pointer coordinates and tracks response latencies down to the millisecond.
    - **Live Hazard Streams Telemetry**: Audits incorrect taps on distractor blocks and measures cognitive vigilance drift dynamically, displaying a live real-time console feedback feed.
    - **Reflex Score Reports**: Visualizes a circular safety quotient gauge, separate horizontal score tracking bars (Selective Attention, Reaction Velocity, Spatial Accuracy), and tailored professional safety recommendations.
14. **User Action Tracking Layer (Telemetry)**:
   - Tracks response choices.
   - Logs specific elapsed time metrics (seconds to reply) for every scenario.
   - Assesses the corresponding professional trait on submission.
15. **Comprehensive Score Reports**:
    - Displays a dynamic circular percentage progress bar for standard SJT tests.
    - Renders a bespoke profile report for BVA, detailing the Top 5 Core Values with their explanation tags, mapping density across Barrett's Consciousness Levels.
    - Computes a full Schwartz Values Dashboard profile illustrating the 10-dimension hierarchy with custom progress fill segments, coaching guidance notes, and a supreme motivator list (items rated +6 or +7).
16. **Adaptive Dark & Light Modes**:
    - Responsive, fluid background color transitions supporting both a modern Slate Dark Mode and a crisp, high-contrast Slate Light Mode.
    - Accessible sun/moon toggle switch placed on both the landing catalog page and individual scorecard dashboards.
17. **No AI Overhead & Evaluative Anonymity**:
   - Evaluative transparency is optimized by keeping selection paths clean of gamey labels (e.g., hiding key trait categories during choice steps so as not to skew authentic inputs).
   - Adhering to strict instructions, all scenario evaluations are fully client-side and deterministic. There is **no live AI API consumption**, maintaining maximum privacy and 100% predictable, high-value expert coaching.

---

## 🛠️ Tech Stack & Architecture
- **Framework**: React 19, TypeScript, Vite.
- **Styling**: Tailwind CSS (loaded modernly via `@import "tailwindcss";`).
- **Icons**: Lucide React.
- **Animations**: Motion React.
- **Test Framework**: Vitest (checks BVA value structures, 4-word metadata constraint validation, and SJT difficulty categories).

---

## 🚀 Execution & Verification Commands

### Development Server
Starts the application on port `3000`:
```bash
npm run dev
```

### Build & Compilation
Compiles the static build assets into the `/dist` directory:
```bash
npm run build
```

### Lint Checks
Checks type safety and structural integrity:
```bash
npm run lint
```

### Run Tests
Executes the Vitest unit tests:
```bash
npm run test
```
All scenarios, drag-and-drop constraints, and metadata boundary rules are fully verified via these tests.
