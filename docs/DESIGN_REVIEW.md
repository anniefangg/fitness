# Design review · food module, rounds 1–6

For Annie. Everything below is drawn from `docs/PRODUCT.md`, `docs/research/competitors.md`,
`docs/QUALITY_BAR.md`, `docs/review-log.md`, the per-round critiques in `docs/review/round-N/`
and the decision sheets `docs/review/round-N-plan.md`. Image paths are relative to `docs/`.

## 1. what the app is and wants to be

**The thing.** A personal food log inside the combined life app (working name "Annie's Life OS",
built on the life-garden repo, Expo SDK 58, Supabase, strict TS). It replaces Cal AI for one
person: photograph a meal, Claude estimates items and macros, correct in one or two taps, confirm,
and see the day and the week against your own targets. It is not a product, a coach or a scoreboard.

**The feel.** A calm daily journal that happens to know nutrition. One Year is the north star:
warm paper, Newsreader serif headlines, IBM Plex Mono captions, lots of air, the day as a page,
the week as a quiet texture. Numbers sit in the background, the week is the headline, nothing is
red and nothing is owed. No rings, no streaks, no "remaining".

**The positioning (from the research).** "A private food journal, not a calorie counter. You take
a photo of what you ate; it quietly writes down a best guess at calories and macros that you can
nudge in a tap or two; the page for today looks like a page, the week looks like a gentle average,
and nothing in it is red, scored, or owed." It keeps the one thing Cal AI got right (photo in,
numbers out) and drops the ring, the streak and the paywall.

## 2. competitors

| App | Positioning | Logging | Style | Does well | Feels bad |
|---|---|---|---|---|---|
| Cal AI | Photo-first counter (being replaced) | Photo → sheet → save, 4–6 taps; correction = re-shoot | Calories-left ring, streak flame | Photo → numbers | Ring as verdict, portion errors, quiz-then-paywall |
| MacroFactor | Adaptive coach | Search/barcode/describe/photo | Dense, blue, charts | No red, weekly framing | Dashboard-heavy |
| Lose It! | Calorie budget | Snap It, voice, barcode | Orange budget bars | Fast casual logging | Budget framing, badges |
| MyFitnessPal | Biggest database | Search-heavy | Blue dashboard, red when negative | Database | Ads, price, UI churn |
| Yazio | Euro all-rounder + fasting | Photo/voice/text/barcode | Gradient rings | Intuitive daily view | Score dashboard, upsell |
| Foodnoms | Simplicity-first iOS indie | Tap-and-enter, label scan, AI | Native, quiet, widgets | No ads, no account | Numbers-first, little warmth |
| Cronometer | Micronutrients | Manual search only | Untouched since 2015 | Lab-grade data | Steep, overkill |
| Ate | Mindful photo diary | Photo + "how did it feel" | Warm photo timeline | Reflection over numbers | No macros at all |

- Adopted photo → estimate → confirm as the primary path; the photo is always larger than any number on the screen.
- Adopted one-tap portion scaling (½ · 1 · 2 inline on every item row) and "add a missing item" quick-adds: portion and hidden oil are the two biggest accuracy failures.
- Adopted MacroFactor's adherence-neutral week: the average is the headline, over-target is a plain fact ("241 / 200 g"), no carry-over.
- Adopted one-tap re-log with undo (favourites, recent) and describe-in-text as an equal citizen to the camera.
- Avoided the calories-remaining ring, red or "over" colour, streaks, confetti, food scores, dense charts as the default view, and any quiz or paywall.

## 3. what was weird, unusual, inconsistent or ugly in round 1

Round 1 scored 5.8 (design) and 7.4 (UX). The design critic's one-line verdict: "a clean, well-tokenised, tasteful beige dashboard. It is not yet a journal."

![today, round 1](review/round-1/01-today.jpg) ![today, round 6](review/round-6/01-today.jpg)

**weird**

- Today · a "P" monogram tile stood in for meals without a photo · it read as an avatar initial and was the ugliest element on the home page.
- Today · the draft row said "unfinished · *Meal* · finish" · the only capitalised word on the page was a placeholder, and it implied owed work.
- Camera-off · copy said "just tell me what you ate and I'll work it out" · the app spoke in the first person on one screen and nowhere else.
- Meal edit · item macros as "150g · 46p 0c 5f" in three macro hues · invented notation, colour-coded letters, telemetry rather than a kind friend.
- Meal edit · four circular steppers "−1h −5 +5 +1h" for the eaten-at time · looked like a remote control for a value that rarely changes.
- Week · "5 of 7 days logged" under the average · a score, counting what was missed, against principle 6 (missing a day changes nothing).
- Week · past days were dead ends · the seven-row list was plain text, so yesterday's meal could not be opened, re-timed or deleted.

**inconsistent**

- Headers · eyebrow was "FOOD" in uppercase on three screens and a lowercase date on four · the same `label` variant, half the call sites undoing its uppercase.
- Buttons · "SAVE", "LOG IT", "CANCEL", "DELETE THIS MEAL" uppercase, "+ log a meal" lowercase · the loudest thing in the app said "CANCEL" on a 56pt green pill.
- Navigation · a "BACK" pill top-left, a "today" link top-right, a "cancel" button at the bottom · three ways to leave a page; and the link said "goals" while the page said "targets".
- Editor · two chip components on one screen (26pt meal-type chips, 44pt quick-add chips), a dashed "+ ADD AN ITEM" that looked like a Figma placeholder · 26pt targets under the ≤3-tap rule.
- Numbers · "446 kcal", "446", "150g", "62 / 120 g", "1900" with no separator · no single formatter.
- Lines · three visible hairline weights on the draft-results screen alone; `gap: 12` and `HEIGHT = 112` literals outside the token set.

**ugly**

- Every flow screen · the editor's fixed totals bar stacked on top of the tab bar · ~160pt of chrome, two hairlines, two paper tones at the thumb.

  ![draft results, round 1](review/round-1/05-draft-results.jpg) ![draft results, round 6](review/round-6/06-draft-results.jpg)

- Week · uppercase "T W T F S S M" letters, empty days drawn as 2px stubs like broken underlines, the target line drawn in front of the bars edge to edge like an axis, flat grey slabs, then a seven-row list repeating the same values with "yesterday" and "today" breaking a list of dates.

  ![week, round 1](review/round-1/02-week.jpg) ![week, round 6](review/round-6/02-week.jpg)

- Today · the day's kcal at 44pt above three thin progress bars, thumbnails at 56pt · the number won by weight and position; the week average was not visible from Today at all.
- Targets · four number fields with ragged left edges because the 72pt label column overflowed for "protein" · the first thing the eye landed on.
- Loading · a stock `ActivityIndicator` · the one element that could have been from any app.
- Draft results · a disabled "LOG IT" at 0.4 opacity · a pale sage slab was the dominant object on an empty draft.

Before/after, one sentence each. Today: a number-first summary with a monogram tile and two bars is now a page of serif titles with the time pencilled under each, photos in one right-hand column, the draft as an ordinary row, "this week · 1,443 a day" as a caption, one dock (`week · other ways` + pill). Draft results: BACK pill, uppercase chips, dashed placeholder and faded slab are now photo → "eaten at 5:48 pm · change" → one mono meal-type line → two-line item rows with inline ½ · 1 · 2 → totals and "let it go / log it" in one bar. Week: histogram, axis, stubs and duplicate list are now seven strokes on a rule, anchored low, each day's kcal under its lowercase letter, a one-line split beneath.

## 4. what changed, round by round

**Round 2 (`round-2-plan.md`).** One voice: a `Voice` context sets lowercase labels on every food route (the garden keeps uppercase); eyebrows are dates, never "FOOD"; copy drops "I" and counting. One bottom bar: the tab bar hides on every flow route, flow screens own a single bar (quiet link left, one pill right), the BACK pill goes. Diary rows replace the monogram tile; past days get a route; portion pills move inline; re-log becomes one tap with undo.

**Round 3 (`round-3-plan.md`).** `EntryBar` is the only bottom bar; `LinkRow` handles adjacent links; a dock (`[week · targets]` + pill) replaces top-right links. Item rows become two lines with ½ · 1 · 2 as text links; meal type becomes one mono line with a rule under the chosen word. Light accent darkened to pass 4.5:1, `inkFaint` restricted to decoration, every literal size moved into `size` tokens. Cancel and discard arm ("tap again") before destroying anything.

**Round 4 (`round-4-plan.md`).** The one-dot rule (" · " belongs to the preceding text). Light `inkFaint` lifted to #8F877A because it carries content. Two leaving words: "cancel" loses nothing, "let it go" loses something. Thumb slot per list; `mealTitleShort` ("porridge oats + 1 more"); item names lowercased at creation with brand case kept. Week bars round at the top and sit on the rule; the seven-row list is dropped. False-dirty cancel and the ProductSheet keyboard trap fixed.

**Round 5 (`round-5-plan.md`).** The direction change: one `DiaryRow` for Today, past days and both re-log lists, time as a caption under the title, so the title gets ~218pt. Docks navigate (`dismissTo` / `navigate`) instead of popping. Week letters carry each day's kcal; the "tap a day" caption goes. The describe field becomes the page. "save" is quiet until dirty; one pill height.

**Round 6 (`round-6-plan.md`).** The pill photographs directly; long-press or "other ways" in the dock opens the sheet, so photo → results is one tap plus the shutter. The draft becomes a `DiaryRow` ("a photo, not written up yet"). The week's chart block is anchored low so the letters land at 60–70%. The mono rule is written beside `type.link`. Today gains "this week · 1,443 a day". VoiceOver duplicates, favourites loading rows and the dock's overflow `Rule` are fixed.

## 5. scores

| Round | Commit | Design | UX | Must-fix (D / U) |
|---|---|---|---|---|
| 1 | caa4a2e | 5.8 | 7.4 | 9 / 7 |
| 2 | 8dcd2a2 | 7.4 | 8.4 | 9 / 5 |
| 3 | bf0c51d | 8.0 | 9.0 | 8 / 2 |
| 4 | b1014a5 | 8.7 | 9.4 | 0 / 1 |
| 5 | 55ef3f7 | 9.1 | 9.56 | 0 / 0 |
| 6 | 39cbfc6 | **9.5** | **9.78** | 0 / 0 |

The bar (`QUALITY_BAR.md`) is two independent reviewers ≥ 9.5 in the same round with no must-fix items. UX reached it in round 5; design was 0.4 short, with the critic naming the pill-opens-a-sheet flow as the ceiling on logging speed. Round 6 addresses exactly that.

## 6. design system changes

**Tokens added or changed** (`src/theme/tokens.ts`)

- `macro: { protein, carbs, fat }` hues in both schemes, used only on Today's macro row and the week split; never on item rows.
- `chart: { bar, barLogged, target }`; light `barLogged` is `inkFaint` (3.1:1) so strokes read on paper.
- `size`: `thumb 44`, `photoStripW 160`, `photoStripH 120`, `pillH 52`, `pillMinW 160`, `fieldMinH 200`, `row 44`, `sheetRow 52`, `chipSm 32`, `tabBar 56`, `kcalColumn 48`, `labelColumn 88`, `chartBar 12`, `chartH 160`. `compactPillH` was added in round 3 and removed in round 5.
- Light `inkFaint` lifted from ≈2.4:1 to #8F877A (≈3.0:1) because it carries meal times, day letters and macro labels.
- Light `accent` darkened to #5F7A4E so the pill label passes 4.5:1 against `accentInk`; the garden inherits it.
- `type.link` (mono 13) with the mono rule written beside it: 14 is a statement in the body, 13 is a link or a subordinate line (diary captions, week kcal), 12 is a tracked label and is never untracked. `type.figure` (serif 44) for the big quiet numbers.
- `Voice` context: `labelCase: 'upper' | 'lower'`, set to lower on the food stack; `Text` and `Button` read it.

**Primitives created**

| Primitive | Job | Rule |
|---|---|---|
| `Chip` (`Chips.tsx`) | Selectable option (grams presets) | 44pt, lowercase mono, hairline border, 8pt gap; selected = ink border on sunken paper. One chip component. |
| `LinkRow` | Adjacent text links | " · " at word spacing; 16pt between hit areas; last link `minWidth: size.row`. |
| `LinkLabel` | Every in-page navigation and quiet action | Mono 13 in `inkSoft`, 44pt hit area; never `Button` for navigation; never `inkFaint`. |
| `EntryBar` | The only bottom bar on flow screens | Hairline top, always-rendered `line` slot (totals, undo, arming), links left, one `pillH` pill right. |
| `Dock` (`LogButton.tsx`) | Bottom navigation on Today, past day, week | `LinkRow` left, log pill right on Today only; a `Rule` above it only when content overflows. |
| `DiaryRow` | Every meal row, including the open draft | Serif title ≤ 2 lines, mono-13 caption beneath, kcal in `kcalColumn`, thumb slot per list; the whole row is the target. |
| `Breathing` | Loading, on the element that loads | Opacity breathing; never `ActivityIndicator`. |
| `Rule` (`Hairline.tsx`) | Row and section dividers | One weight, `line` colour; `stroke` width only for interactive outlines. |
| `Hairline` | Underlying hairline | Single weight; week baseline and macro splits are 2pt stacks of it. |

## 7. open design proposals

Not done. Each one names who raised it.

- **Targets page: four outlined boxes vs the rest** (design critic, round 5 shouldFix 6). The only boxes left in the module; the journal version is a right-aligned mono number on a `Rule` with label left and unit right.
- **Today's lower half** (design critic, rounds 4–5). The "this week" caption landed in round 6; whether the page should carry anything else below the list is still open.
- **Week "most written" sentence** (design critic, round 5 shouldFix 4b). One extra caption under the split, e.g. "most written on saturday · 2,151"; the critic would try it and be willing to delete it.
- **Favourites reach** (UX critic, deferred since round 3). Favourites sit at 17–38% of the re-log page; the one-tap path is still in the top half.
- **Eaten-at in the undo state** (UX critic, round 2 shouldFix 6, still open). Re-log and barcode guess the meal type and time from the clock and show no "eaten at" line until you open the meal.
- **Dark-mode re-verification on device** (both critics, carried as "verify"). Dark screenshots are from web only.
- **Swipe between today and week** (UX critic, round 1 mustFix 6 and "three flow changes"). Days as pages you turn; the dock solved reach, the gesture was never built.
- **Hand-made marks** (design critic, round 1 proposal 4). An ink tick drawn with a 300ms stroke when a meal saves, a slightly wobbly pen rule for the target line, the new row fading in from 2pt below.
- **Widgets, later** (research §4). Today's plate and the week on the home screen, not a ring.
- **Last week's door** (UX critic, round 5). The 14-day window loads but only seven days are reachable.

## 8. what annie must do by hand

**Supabase.** The project `nbwanqfzfevdkvtzfmey` (London) is paused and the free plan allows two active projects; "Portfolio world" is one of them. Either pause one project so "Life garden" can be restored, or move to a paid plan. Then, from the repo root:

1. `npx supabase db push` (applies `supabase/migrations/20261207000000_food.sql`).
2. `npx supabase test db` (runs `supabase/tests/food_rls.test.sql`; needs Docker running locally).
3. Set the function secrets `ANTHROPIC_API_KEY`, `FOOD_MODEL` (defaults to `claude-sonnet-5-5` if unset) and `SUPABASE_SERVICE_ROLE_KEY`.
4. Deploy `analyze-meal` (`npx supabase functions deploy analyze-meal`).
5. Verify the `meal-photos` bucket is private (the migration creates it with `public = false`, 5 MB limit, jpeg/png/webp only).

**Figma.** In Figma desktop: Plugins → Development → Import plugin from manifest, choose `~/.figma-bridge/plugin/manifest.json`; open the target file; run Figma Bridge. Once it is connected the agent can import every screen from the running demo app (`EXPO_PUBLIC_DEMO=1 npx expo start --web`) and write the token collection from `docs/figma/tokens.json`.

**Device checks** (the critics could not drive a phone): the `ProductSheet` keyboard on an absolutely positioned sheet with the iOS "done" accessory; swipe-back from the results page discarding a draft; Android keyboard mode on `EntryPage`, targets and the editor; tapping the active tab; dark mode as rendered on device.

## 9. how to run it

- Demo mode (seeded in-memory data, no Supabase): `EXPO_PUBLIC_DEMO=1 npx expo start --web`, then view at 390×844.
- Full check: `npm run check` (typecheck, lint, jest, and `deno test` for both edge functions). Individually: `npm run typecheck`, `npm test`, `npm run test:functions`.
- Screenshots per round: `docs/review/round-N/*.jpg` (01-today, 02-week, draft results, meal edit, text, scan denied, and dark variants where shot).
- Critiques: `docs/review/round-N/design.md` and `ux.md`; decisions for the following round in `docs/review/round-N-plan.md`; scores in `docs/review-log.md`; the rubric in `docs/QUALITY_BAR.md`.
