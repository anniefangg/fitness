# Quality bar and review loop

Every iteration is scored by independent review agents. The build is "done" only when **two
independent reviewers in the same round both score ≥ 9.5 overall and list no must-fix items**.

## Rubric (0–10 each, weighted)

| # | Dimension | Weight | What a 10 looks like |
|---|---|---|---|
| 1 | Tone compliance | 2 | No red, no warnings, no "over", no good/bad food, no streaks. Over-target reads as plain fact. |
| 2 | Journal feel | 2 | Reads as a warm paper page, not a dashboard. Serif headlines, airy spacing, gentle motion, no rings or gauges. |
| 3 | Consistency | 1.5 | Every colour, size, radius and font comes from tokens. Same component for the same job on every screen. |
| 4 | Hierarchy | 1.5 | One thing is the headline per screen. Week average > day total > meal > item. Eye lands where it should. |
| 5 | Logging speed | 1 | Photo → confirmed meal in ≤ 3 taps. Portion chips and re-log are one tap. |
| 6 | One-handed use | 1 | Primary actions in the bottom 40% of the screen. Targets ≥ 44pt. No top-right only actions. |
| 7 | Craft | 1 | Baseline rhythm, optical alignment, type scale, states (empty, loading, error) all designed. |

Overall = weighted mean. Reviewers must also return `mustFix: string[]` (anything that violates a
non-negotiable) and `shouldFix: string[]` with screen + element + what to change.

## Reviewers
- **Design critic** (visual, tone, consistency; sees screenshots and the Figma frames).
- **UX critic** (flows, tap counts, one-handed reach, states; drives the app in the browser).
- **Code reviewer** (strict TS, no `any` in the data layer, tests, RLS) — pass/fail gate, not scored.

## Loop
build → run app (Expo web, 390×844) → screenshot every screen → both critics score → fixes → repeat.
Scores and notes are appended to `docs/review-log.md` per round.
