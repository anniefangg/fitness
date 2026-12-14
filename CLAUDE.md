# Life garden + food log

One app with three tabs: goals, food, garden.

- **Goals** (the first tab; the code and the rules below still call it the garden): an AI goal tracker shaped like a garden. You brain-dump about your goals, an AI turns that into structured goals, and each goal grows as a plant as you make progress. Full spec: the "Life garden" page in Annie's Notion Projects database.
- **Food** (opens on today): a photo-based food log with the feel of a paper journal. You photograph a meal, an AI proposes the items, and you confirm them. Decisions: `docs/PRODUCT.md`. Quality bar and review loop: `docs/QUALITY_BAR.md`. Design review: `docs/DESIGN_REVIEW.md`.
- **Garden** (the third tab): the food journal's year, a plant for each day written.

This repo started as a copy of the `life-garden` repo with the food module added beside it. The two repos do not sync.

See also `AGENTS.md` for Expo-specific rules (always check the versioned docs for SDK 58, and install with `npx expo install`).

## Product

- **Beds (life areas):** Body, Money, People, Travel, Work, Projects.
- **Goal types:** habit (spin 3x/week), target (save £2k, pay off debt), milestone (book a trip), project (side hustle).
- **Statuses:** `seed` (a loose idea, not a goal yet) → `growing` → `bloomed`. `composted` is a goal dropped on purpose: it's archived and shown as soil, never deleted.
- **Brain dump:** text goes to the `brain-dump` Edge Function, Claude returns proposals as structured output (a zod schema; current models reject forced tool use), and the user confirms, edits or discards each card. **Nothing saves before confirmation.**

## Food

- **Flow:** the log pill opens the camera. A draft meal row is created, the photo is uploaded to the private `meal-photos` bucket, and the `analyze-meal` Edge Function returns proposed items as structured output. The user edits and confirms. **Nothing counts before confirmation**; an unfinished draft shows under "still open" on Today.
- **Other ways in:** today’s photos from the camera roll (tap the food ones; each becomes its own draft meal, timed by the photo; a toggle widens the grid from today to all loaded days), describe it in text, scan a barcode (Open Food Facts), photograph a nutrition label, or log a past or saved meal again.
- **Speed:** logging takes at most 3 taps after the photo. Don't add steps to the confirm path.
- **How many:** the editor has one line, `× 1 · 2 · 3 · other`, for a meal eaten several times over with one in the photo. The list stays written for one; the totals and what is saved are multiplied (`timesItem`). It sits at 1 and is never asked.
- **Days:** the food tab opens on today; swiping right goes to the day before, left to the day after, never past today. A day before the loaded 35-day window is fetched when opened (`ensureDay`).
- **Headline:** the weekly average, not the daily total. Today shows the day's figure against the target with one line about the week.
- **Tone, non-negotiable:** no red, no "over" or shame copy, no streaks or streak penalties, no good/bad food labels. Going past a target is stated as a number and nothing else.
- **Water:** one line on the day page, a glass (250 ml) per tap, with undo. `water_days` holds one total per local day. No target, no bar, no reminder.
- **The garden tab:** the year as a garden (`/days`). A day with a confirmed meal grows a plant, a day with nothing or still to come stays a dot. A count of written days is fine; streaks are not.
- **Widgets (iOS):** "the year" (medium, large), "today" (small) and "garden, lock screen" (rectangular, circular, inline), built with `expo-widgets` in `src/features/food/widgets/`. A widget cannot draw the plants itself, so the app draws the garden off screen (`GardenSnapshots`), saves PNGs to the shared widgets folder and passes paths, words and token colours as props. Widgets need a development build (`npx expo run:ios`); in Expo Go the sync is a silent no-op.
- **Targets:** kcal, protein, carbs, fat. Defaults live in `DEFAULT_GOALS` (`src/features/food/domain/types.ts`).
- **Days and time zones:** each meal stores `eaten_tz`. Which day a meal belongs to comes from `mealDay()`; never derive it from the device zone alone.
- **Provenance:** AI items keep `ai_original` and a confidence. A re-logged meal is a copy the user vouched for, so it carries neither.
- **Daily AI cap:** `food_ai_call_allowed` allows 60 analyses per user per local day. A call is counted only once the photos are fetched and it will reach the model.
- **Demo mode:** `EXPO_PUBLIC_DEMO=1` swaps Supabase for seeded in-memory data (`src/features/food/demo/`). `db.ts` and `demo/db.ts` share one shape; change them together.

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

## Hosting

- The hosted Supabase project is called "Apps" and is shared with Annie's other apps (the free plan allows two active projects). This app uses its `public` schema, the `meal-photos` bucket and the `analyze-meal` and `brain-dump` functions. A later app gets its own schema, bucket and function names.
- Migrations reach it through the Supabase connector (`apply_migration`), not `supabase db push`: the CLI on this Mac is signed in to a different organisation.

## Privacy

- RLS on every table (`user_id = auth.uid()`). Add a policy in the same migration as any new table.
- Money amounts are optional everywhere.
- The Anthropic key and models live only in Edge Function secrets (`ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL` for brain-dump, `FOOD_MODEL` for analyze-meal), never in the app or the repo. The same goes for `SUPABASE_SERVICE_ROLE_KEY`, which `analyze-meal` uses to read photos.
- Send the AI only what each request needs (the brain-dump text plus the area keys; the meal's photos plus any text or hint). Don't log user content, photo bytes or the model's answer.
- Meal photos sit in a private bucket under `{user_id}/{meal_id}/`. The app shows them through short-lived signed URLs. `analyze-meal` must check every path is in the caller's own folder before reading it.
- No analytics SDKs.

## Scope guard

- Garden, phase 1 only: auth, brain dump, garden, check-ins, goal detail.
- Food: today, past days, week, the days garden (the whole year), home and lock screen widgets of that garden, targets, photo / text / barcode logging, saved meals and log-it-again, water.
- Not yet: calendar, HealthKit, notifications, voice, journal, payments, exercise or weight tracking, recipes, social features. The data model leaves room for them (`checkin.source`, `checkin.external_id`, `entry.kind`); don't build them.
- **Drift rule:** drift is a separate joint project. Don't copy its code or features. The 🔶 pending features in the Notion spec are off-limits until Annie approves them.

## Stack

Expo SDK 58 + TypeScript (strict) + expo-router (`src/app/`), Supabase (Postgres, RLS, Edge Functions), Zustand, react-native-reanimated, react-native-svg.

## Layout

- `src/app/`: routes only. `(app)/_layout.tsx` is the three-tab shell (goals, food, garden); food routes are under `(app)/food/`, the year garden is `(app)/days.tsx`
- `src/domain/`: pure garden logic (growth), no React or IO
- `src/features/food/`: the food module
  - `domain/`: pure logic (nutrition, day, summary, barcode, water) and the shared types, no React or IO
  - `store.ts`: the Zustand store. Screens talk only to this; it talks to Supabase through `db.ts`
  - `components/`: food UI, with `log/` (editor) and `entry/` (text, scan, log again)
  - `demo/`: the in-memory database and seed for demo mode
- `src/theme/`: design tokens (light/dark) and theme provider. **No raw colors or sizes outside the tokens.**
- `src/components/`: UI primitives shared by both tabs. Food pages use lowercase labels through `<Voice labelCase="lower">`; the garden keeps uppercase
- `src/plants/`: placeholder SVG plants behind `<Plant area stage />`; swap the registry to use real art
- `src/lib/`: the Supabase client and generated DB types
- `supabase/`: migrations, tests and Edge Functions

## Commands

```bash
npm start              # Expo dev server
EXPO_PUBLIC_DEMO=1 npx expo start --web   # food tab on seeded data, no Supabase
EXPO_PUBLIC_DEMO=1 npx expo run:ios        # development build with the widgets (needs Xcode; ios/ is generated, not committed)
./scripts/phone-hosted.sh   # Expo Go on a phone against the hosted "Apps" project (reads .env.hosted, not committed)
./scripts/phone-local.sh    # Expo Go on a phone against the Supabase running on this Mac
npm run check          # typecheck + lint + tests (run before every commit)
npm run typecheck
npm run lint
npm test               # app unit tests
npm run test:functions # Edge Function tests (Deno), brain-dump and analyze-meal
npx supabase start     # local Supabase (needs Docker)
npx supabase db reset  # re-apply migrations + seed
npx supabase test db   # RLS tests (garden and food)
npx supabase functions serve --env-file supabase/functions/.env
npx supabase gen types typescript --local > src/lib/database.types.ts
```

## How to work

- Tests import `describe`/`it`/`expect` from `@jest/globals` (TS 6 does not pick up Jest globals).
- React Compiler is on (`app.json` experiments). It memoises render-time work, so:
  - never call `localDay()` or `new Date()` during render; use `useToday()` (`src/hooks/useToday.ts`);
  - don't read a property of a nullable value inside a callback (`x!.id`): the compiler may evaluate it during render. Pass the id in instead.
- Mono type follows one rule (see the comment in `src/theme/tokens.ts`): 14 for statements, 13 for links and subordinate lines, 12 for tracked labels.
- Food UI changes are judged against the rubric in `docs/QUALITY_BAR.md`.
- Small steps, one commit per step, with clear messages. Run `npm run check` before each commit.
- Ask Annie when something needs a decision instead of guessing.
