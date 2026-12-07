# Round 2 decisions (design lead)

Round 1 scores: design 5.8, UX 7.4. Verdict: "a clean beige dashboard, not yet a journal."
These decisions are binding for round 2. Full critiques: round-1/design.md, round-1/ux.md.

## Voice and case
- **Lowercase everywhere in the food module**: eyebrows, labels, buttons, chips, chart day letters.
  Mechanism: a `Voice` context (`src/components/Voice.tsx`) with `labelCase: 'upper' | 'lower'`;
  `Text` (label variant) and `Button` read it. `food/_layout.tsx` wraps its stack in
  `<Voice labelCase="lower">`. The garden keeps its uppercase voice untouched.
- One eyebrow per page, lowercase, and it is the *date or context*, never the module name ("FOOD" goes).
- Copy: no counting of what's missing. "5 of 7 days logged" → "five days written". "unfinished" →
  "still open". The app never says "I": "we'll work it out from what you tell us" → "it'll be worked
  out from that". Buttons are verbs in a journal voice: "log it", "save", "write it down".

## One bottom bar
- The tab bar shows **only** on `/food` (today), `/food/week` and `/food/day/[day]`.
  Every other food route hides it (`tabBarStyle: { display: 'none' }` via the Tabs options
  pattern already used for `dump`) and owns its own single bottom bar.
- Flow screens' bottom bar: totals line on the left (where relevant), then one row:
  a quiet lowercase "cancel"/"discard" link on the left and the primary pill on the right
  (pill width hugs its label + 32pt padding, min 160, height 52). **No BACK pill anywhere.**
- Today: the "+ log a meal" pill becomes a compact right-aligned pill (height 48) sitting
  16pt above the tab bar, so the two no longer read as stacked full-width bars.

## Components (one of each)
- `Chip`: 44pt tall, lowercase mono label, hairline border, 8pt gap, selected = ink border +
  paperSunken fill. Replace both chip implementations.
- `LinkLabel` for all in-page navigation (back, week, goals, today, change). Never `Button` for navigation.
- `Hairline` gets one weight. Hairline dividers between rows at `line` colour only.
- Numbers: `src/features/food/format.ts` with `fmtKcal(n)` → "1,443" (thousands separator, no unit),
  `fmtG(n)` → "150 g", `fmtPair(a, b, unit)` → "62 / 120 g". Lists show bare kcal right-aligned in mono;
  the unit appears once per screen in a caption.
- Macro notation on item rows: one muted mono line "150 g · p 46 · c 0 · f 5". Macro hues appear
  **only** on the Today macro row and the week split.
- Loading: never `ActivityIndicator`. Use the breathing-opacity treatment from AnalyzingState
  (extract `Breathing` into src/components) on the element that is loading.

## Today
- Meal rows: leading time column (mono faint, width 64), serif title (max 2 lines), kcal right in mono.
  Photo meals show a 44×44 thumbnail at the far right after the kcal. **No monogram tile.**
- "still open" row for drafts: thumbnail if any, "photo from 12:40" caption, links "finish" and "let it go".
- Today accepts `?day=YYYY-MM-DD`; a new `/food/day/[day]` route renders the same page for a past day
  (title = formatDayLabel). Week rows and bars link to it. On a past day the log pill is hidden.

## Week
- Chart: lowercase day letters, no stub for empty days (just the letter, faint), target hairline drawn
  behind the bars, bars 24pt wide with 2pt radius, the current day's letter in ink. Chart geometry from tokens
  (space) not literals. The seven-row list stays but becomes tappable rows (→ day page) with the chart
  as its header, so they read as one list, not a duplicate.
- Headline caption: "a day, on average · five days written".

## Editor (results / confirm / edit)
- Photo full-width 4:3 at top; below it in confirm mode a quiet "eaten at 12:40 · change" line (change
  reveals the −1h/−5/+5/+1h chips as Chips, not circles); then meal-type Chips; then the items.
- Item row collapsed: name (serif), portion caption, muted macro line, and **inline portion chips
  ½ · 1 · 2 on the row** (small 32pt pills, right side) so one tap fixes a portion. Tapping the name
  expands the editor (grams, rename + re-estimate, delete).
- Quick-adds become one quiet mono line: "+ oil 1 tsp · + oil 1 tbsp · + butter 1 tsp · + add an item".
- A draft with photos and no items re-runs `analyze` on open (shows the breathing photo with
  "looking at your plate…", a "taking a while" line after 8s, and a cancel link).
- Camera mode: after the first photo, a "+ photo" chip on the strip (up to 4).
- Bottom bar: "612 · p 34 · c 58 · f 22" + "~ rough guess" when needed; row: "discard" link + "log it".

## Entry screens
- Re-log: tapping a favourite or recent logs it immediately (one tap) and shows a quiet inline
  confirmation line at the top for 5s with "undo" (deleteMeal). Order: favourites, then recent.
- Log sheet order: take a photo, choose from library, **recent & favourites**, describe it, scan a barcode.
- Barcode "add to today" confirms directly (relog-style) with an "undo" line; "edit first" is a secondary link.
- Scan miss "photograph the label" passes `hint: 'this is a nutrition label; read the values'`.

## Goals
- Label column fixed at 88pt so the fields share a left edge; Save pill at the bottom in the single
  bottom bar; fields select-all on focus; eyebrow "a day" → the date; "targets" stays.
