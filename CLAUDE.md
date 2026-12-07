# Life garden

An AI goal tracker shaped like a garden. You brain-dump about your goals, an AI turns that into structured goals, and each goal grows as a plant as you make progress. Full spec: the "Life garden" page in Annie's Notion Projects database.

See also `AGENTS.md` for Expo-specific rules (always check the versioned docs for SDK 58, and install with `npx expo install`).

## Product

- **Beds (life areas):** Body, Money, People, Travel, Work, Projects.
- **Goal types:** habit (spin 3x/week), target (save £2k, pay off debt), milestone (book a trip), project (side hustle).
- **Statuses:** `seed` (a loose idea, not a goal yet) → `growing` → `bloomed`. `composted` is a goal dropped on purpose: it's archived and shown as soil, never deleted.
- **Brain dump:** text goes to the `brain-dump` Edge Function, Claude returns proposals as structured output (a zod schema; current models reject forced tool use), and the user confirms, edits or discards each card. **Nothing saves before confirmation.**

## Garden rules

- Habits grow with consistency: each week the cadence is met adds a growth point.
- Targets grow with % progress. Milestones bloom when done. Projects grow one point per logged session.
- Missed check-ins pause growth. **Plants never shrink or die.**
- Growth stages are 0–4, derived from check-in history by pure functions in `src/domain/growth.ts` (unit tested). Stages are never stored.
  - The first check-in sprouts any plant (stage 1).
  - habit: met weeks within any rolling 4-week window, so 2/3/4 met weeks → stage 2/3/4.
  - target: positive progress, so 25/50/75% → stage 1/2/3 and 100% → bloom (4). Withdrawals show in the numbers but never shrink the plant.
  - milestone: done → bloom. project: 1/3/6/10 sessions → stage 1/2/3/4.
  - Adding any check-in can never lower a stage (a property test enforces this). Deleting a mistaken check-in is a correction and may lower one.

## Privacy

- RLS on every table (`user_id = auth.uid()`). Add a policy in the same migration as any new table.
- Money amounts are optional everywhere.
- The Anthropic key and model live only in Edge Function secrets (`ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL`), never in the app or the repo.
- Send the AI only what each request needs (the brain-dump text plus the area keys). Don't log user content.
- No analytics SDKs.

## Scope guard

- Phase 1 only: auth, brain dump, garden, check-ins, goal detail.
- Not yet: calendar, HealthKit, widgets, notifications, voice, journal, payments. The data model leaves room for them (`checkin.source`, `checkin.external_id`, `entry.kind`); don't build them.
- **Drift rule:** drift is a separate joint project. Don't copy its code or features. The 🔶 pending features in the Notion spec are off-limits until Annie approves them.

## Stack

Expo SDK 58 + TypeScript (strict) + expo-router (`src/app/`), Supabase (Postgres, RLS, Edge Functions), Zustand, react-native-reanimated, react-native-svg.

## Layout

- `src/app/`: routes only
- `src/domain/`: pure logic (growth), no React or IO
- `src/theme/`: design tokens (light/dark) and theme provider. **No raw colors outside the tokens.**
- `src/components/`: UI primitives
- `src/plants/`: placeholder SVG plants behind `<Plant area stage />`; swap the registry to use real art
- `src/lib/`: the Supabase client and generated DB types
- `supabase/`: migrations, tests and Edge Functions

## Commands

```bash
npm start              # Expo dev server
npm run check          # typecheck + lint + tests (run before every commit)
npm run typecheck
npm run lint
npm test               # app unit tests
npm run test:functions # Edge Function tests (Deno)
npx supabase start     # local Supabase (needs Docker)
npx supabase db reset  # re-apply migrations + seed
npx supabase test db   # RLS tests
npx supabase functions serve --env-file supabase/functions/.env
npx supabase gen types typescript --local > src/lib/database.types.ts
```

## How to work

- Tests import `describe`/`it`/`expect` from `@jest/globals` (TS 6 does not pick up Jest globals).
- React Compiler is on (`app.json` experiments). It memoises render-time work, so:
  - never call `localDay()` or `new Date()` during render; use `useToday()` (`src/hooks/useToday.ts`);
  - don't read a property of a nullable value inside a callback (`x!.id`): the compiler may evaluate it during render. Pass the id in instead.
- Small steps, one commit per step, with clear messages. Run `npm run check` before each commit.
- Ask Annie when something needs a decision instead of guessing.
