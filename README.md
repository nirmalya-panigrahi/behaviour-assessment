# Advanced Behaviour Assessments

![React](https://img.shields.io/badge/React-19-1e293b?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-1e293b?style=flat-square&logo=typescript)
![Vite](https://img.shields.io/badge/Vite-6-1e293b?style=flat-square&logo=vite)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-1e293b?style=flat-square&logo=tailwindcss)
![Vitest](https://img.shields.io/badge/Tests-Vitest-1e293b?style=flat-square&logo=vitest)

Client-side suite of 12 structured behavioural, values, emotional intelligence, integrity, and safety assessments with deterministic scoring and local reporting.

No external APIs or AI services are used. All scores and response histories are stored in browser `localStorage`.

---

## Modules

| Domain | Module | Format | Items |
| --- | --- | --- | --- |
| Judgment | Custom SJTs: Attitudes & Behaviors | Threaded message scenarios | 6 scenarios |
| Values | Barrett Values (BVA) | Drag-and-drop card sort (max 5 core) | 100 values |
| Values | Schwartz Values (SVQ) | 9-point scale (-1 to 7) | 57 items |
| Values | Workplace Culture (Mercer) | 5-point bipolar scale | 10 pairs |
| EQ | EQ-i 2.0 Attitudes / Behave | 5-point frequency scale | 15 items |
| EQ | MSCEIT (EQ Ability) | Vignette effectiveness rating | 4 vignettes |
| EQ | Profile of Emotion (PEC) | 5-point agreement scale | 8 items |
| Behaviour | Thomas International PPA | Forced-choice DISC quartets | 24 quartets |
| Behaviour | Profiles International PXT | Alternating rating and timed math | 12 items |
| Integrity & Safety | SACS Behavior (CWB) | 5-point frequency scale | 12 items |
| Integrity & Safety | Reid Report Integrity | Timed Agree/Disagree (5s limit) | 12 items |
| Integrity & Safety | Giunti Safety Test | Four-quadrant selective attention | 16 targets |

---

## Architecture

```mermaid
flowchart TD
    A[App.tsx] --> B[SJTDashboard]
    A --> C[Assessment Modules]
    B --> D[Domain Filter Bar]
    B --> E[Profile Summary]
    B --> F[Module Reports]
    C --> G[PacedMatrix / ForcedChoice / LinearScaler / BinaryTriage / InteractionSandbox]
    G --> H[Deterministic Scoring]
    H --> I[(localStorage)]
    I --> B
```

---

## Development

```bash
npm install
npm run dev
```

## Verification

```bash
npm run lint
npm run test
npm run build
```
