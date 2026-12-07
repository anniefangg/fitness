# Round 3 decisions (design lead)

Round 2: design 7.4, UX 8.4. Both critics: structure is right; what remains is layout craft at
375–390pt, touch-target hygiene, and flow guards. Full lists: round-2/design.md, round-2/ux.md.
Everything listed under "Do not regress" in round-2/design.md §3 stays.

## Shared primitives (src/components)
- `EntryBar` moves to `src/components/EntryBar.tsx` and is **the only bottom bar** (editor
  BottomBar and goals' hand-rolled bar are replaced by it; keep a re-export at the old entry path).
  Hairline top, optional `line` slot (totals or the undo/notice line), links left, one pill right.
  Links in the bar are separated by `space.md` (16pt) hit-area gaps and never shrink/clip: if two
  links + a pill don't fit at 375pt, the second link drops to the `line` slot.
- `LinkRow`: a row of LinkLabels separated by a faint " · " with 16pt between hit areas. Use it
  for every pair of adjacent links (finish · let it go, save as favourite · delete, cancel · describe).
- `LinkLabel` text colour is `inkSoft` (never `inkFaint`: 2.4:1). `inkFaint` is for decoration only.
- `Button` light-mode accent must pass 4.5:1 for its label: change `palettes.light.accent` to a
  darker olive that passes against `accentInk` (compute it; keep the hue). Update dark if needed.
  The garden inherits this (contrast fix, not a restyle).
- Hairline track colour = `line` (the current paperSunken track is invisible, 1.1:1).
- Replace every literal spacing/size with tokens (ItemRow gap, PhotoStrip 160×120 → a `thumb`
  token set in tokens.ts: `size.thumb = 44`, `size.photoStripW = 160`, `size.photoStripH = 120`,
  `size.pillH = 52`, `size.pillMinW = 160`, `size.compactPillH = 48`, `size.fieldMinH = 200`).

## Today / day / week
- Navigation dock: on Today the bottom dock is `[week · targets]` LinkRow on the left and the compact
  "+ log a meal" pill on the right; on a past day `[today · week]` and no pill; on Week `[today · targets]`
  and no pill. The header's top-right links go away (no duplicate nav). The dock sits 16pt above the tab bar.
- "goals" is renamed "targets" everywhere (route file stays).
- Past-day header: no eyebrow; title is the full lowercase date ("saturday 5 december"). Today keeps
  eyebrow date + "today". Week keeps eyebrow span + "this week".
- MealCard: fixed columns — time 64 · title flex (up to 3 lines, then ellipsis) · kcal 48 right-aligned ·
  thumb slot 44 always reserved (empty for text meals) so kcal aligns on every row.
- Meal titles lowercase their first character (`mealTitle`), brand names keep their case; favourites as typed.
- "still open" row: single-line caption ("photo · 4:42 pm"); links via LinkRow; "let it go" is two-tap
  (arms to "tap again to let it go", 4 s), and after discarding show "let go · undo"? No: discard is final
  after the arm; keep it simple.
- Week chart: bars 12pt wide, radius 6 (strokes, not slabs), gap from `space`, split row as a 2pt hairline
  stack (same system as MacroRow), legend without dots: "protein 23% · carbs 41% · fat 36%". Error state.
- Targets: no eyebrow; EntryBar; the timezone caption stays.

## Editor
- Item row = two lines. Line 1: name (serif, ink) left, kcal (mono) right. Line 2: `150 g · p 46 · c 0 · f 5`
  (mono soft) left, `½ · 1 · 2` as mono text links right (active in ink, others soft, 44pt hit areas, no
  strokes). Portion description moves into the expanded editor. Low confidence keeps the faint "~" before kcal.
- Meal type = one mono line `breakfast · lunch · dinner · snack`; chosen word in ink with a 2pt rule under it.
  Must hold at 375pt. (Chips remain for grams presets and time steppers.)
- Quick-add: the separator lives inside the preceding Pressable; "+ add an item" on its own line; 36pt targets + hitSlop.
- "eaten at 10:41 pm · change": whole line in mono 13 soft, time in ink; no italic mix.
- Edit mode "cancel" is dirty-aware: untouched → back; dirty → arms "tap again to leave without saving".
- Confirm-mode "discard" and AnalyzingState "cancel" arm the same way (they delete the only copy of a photo).
- Keyboard: focused grams/name fields scroll into view above the keyboard (KeyboardAvoidingView + scrollTo on focus).
- Meal page while photos load: breathing skeleton, not blank paper.

## Entry screens
- Undo line goes into EntryBar's `line` slot, 8 s, persists until "done" or undo.
- text.tsx: keep the draft id in a ref and reuse it on retry; discard it on cancel; copy "nothing was saved"
  only when true.
- Scan overlay colours are fixed (paperRaised/ink from the light palette) regardless of scheme.
- "describe it instead" must never clip (EntryBar rule above).
- Re-log: favourites stay first; fine.
