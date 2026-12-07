# Design review · round 3 · food module

Reviewer: design critic (visual, tone, consistency). Inputs: the ten screenshots in this folder
(390×844 @1.2×, all light mode), `docs/QUALITY_BAR.md`, `docs/review/round-2/design.md` (7.4),
`docs/review/round-3-plan.md`, and the source under `src/theme/tokens.ts`, `src/components`,
`src/features/food/components/**` and `src/app/(app)/food/**`. Contrast figures are WCAG ratios
computed from the tokens. Dark mode was not re-shot this round; the dark palette is unchanged in
`tokens.ts`, so the round-2 dark findings stand, unverified.

Short version: round 3 did the plan and the plan was right. The editor is now a page: two-line
rows, bare-text portions, one meal-type line, "eaten at" in one face, totals and "some of this is
a guess" in the bar. One `EntryBar`, one `LinkRow`, a nav dock at the foot of every journal page,
no top-right links, no eyebrow on flows, past days titled once, the hairline track visible, the
accent at 4.5:1. Nothing regressed. What is left is smaller and more specific than last round, and
most of it is on Today: the always-reserved thumb slot has bought kcal alignment at the price of a
134pt title column, so every two-item meal is three serif lines and the longer ones still end in an
ellipsis. The same trade shows up on Re-log the other way round (favourites and recents put the
number on two different verticals). After that it is dots, one contrast value, one chart detail and
the two empty flow pages. A designer friend would now ask who made it, and then point at the
three-line titles.

## 1. Scores

| # | Dimension | Weight | Score | Why | vs round 2 |
|---|---|---|---|---|---|
| 1 | Tone compliance | 2 | **9** | No red, no warnings, over-target is still a full hairline and "241 / 200 g"; "some of this is a guess" and "tap again to let it go" are exactly the voice; the half point stays off for "discard" / "delete this meal" being the module's only blunt verbs and for AI names arriving as "Olive oil (hidden)". | 9 → 9 |
| 2 | Journal feel | 2 | **7.5** | The editor finally reads as a written page (serif names, one line of mono, no circles); the week is seven strokes with a hairline split. Held back by the week page still saying its seven numbers three times (figure, chart, list), bars that float as capsules above their baseline, four outlined stepper chips opening on every edit, and a describe page that is a bordered box on 55% of empty paper. | 6.5 → 7.5 |
| 3 | Consistency | 1.5 | **8** | One bar, one link row, one `size` table, "targets" everywhere, no literal 52/160 left; loses points for five different spacings of the same " · " (LinkRow 20pt a side, meal-type 8pt, quick-add 8pt, undo line 4pt, portions 2pt), Sentence-case item names on the editor beside lowercase titles on Today, Re-log's kcal column at two x positions on one page, and the footer `LinkRow` sitting 4pt right of the page edge. | 7.5 → 8 |
| 4 | Hierarchy | 1.5 | **7.5** | The kcal column is now one vertical and the past day says its date once; the photo is still the headline on the editor. But the diary title, the thing you read, has the narrowest column on the page (134pt) and wraps to three lines under a 44pt figure; and on the camera-off page a second path ("describe it instead") hangs alone above the bar like a caption. | 7 → 7.5 |
| 5 | Logging speed | 1 | **8.5** | Unchanged: photo → "log it" in three taps, ½ · 1 · 2 one tap, favourites first with undo; still three taps to a favourite from Today ("+ log a meal" → "recent & favourites" → row). | 8.5 → 8.5 |
| 6 | One-handed use | 1 | **8.5** | Navigation lives in a dock at the foot of Today / day / week; every link has a 44pt hit area; meal-type words and portions take hitSlop to 44. "change" and the steppers sit mid-screen, which is the nature of the page; the second link on camera-off is in the line slot rather than clipped, which is the right rule even if the drawing is wrong. | 7.5 → 8.5 |
| 7 | Craft | 1 | **7** | Every wrap from round 2 is gone ("snack", "pm", the dangling dot, "finish let it go"); the totals line and guess caption, the dirty-aware cancel, the skeleton, the keyboard scroll are all designed. Still: three-line titles with "…", capsule bars 4pt off their rule, light `inkFaint` at 2.4:1 carrying meal times and the "still open" label, quick adds as three 44pt rows, and in 08 a sliver of a second bar peeking below the real one. | 5.5 → 7 |

**Weighted overall: (18 + 15 + 12 + 11.25 + 8.5 + 8.5 + 7) / 10 = 8.0** (round 2: 7.4; round 1: 5.8)

## 2. mustFix

Ordered by impact. Format: screen · element · problem · fix. Nothing here violates a non-negotiable;
these are the things that stop the module reading as finished.

1. **Today, Past day (01, 03) · `MealCard` title · the always-reserved thumb slot leaves the title 134pt at 390 (119 at 375): 342 − 68 time − 48 kcal − 44 slot − 3×16 gaps. Every two-item meal wraps to three serif lines ("porridge oats, / semi-skimmed / milk + 1 more") and the longer ones still end "+ 3 …". Five rows on sat 5 dec carry one photo; four rows pay 60pt for it.** The alignment was worth having; the per-row reservation was not. → Reserve the slot **per list, not per row**: `DayPage` computes `hasPhotos = daysMeals.some(m => m.photo_paths[0])` and `MealCard` takes `thumb: string | null | undefined` as `DiaryRow` already does (undefined = no column). Days without a photo get a 194pt title; days with one still align. And shorten the *diary* form of the title: `mealTitle(meal, 'short')` → "porridge oats + 1 more" (first name + count; the two-name form stays for Re-log, whose column is wider), `numberOfLines={2}`. A diary line should not need a third line or an ellipsis.

2. **Re-log (05) · kcal column · favourites have no thumb column, recents do, so "446" sits at x≈424 in the top list and x≈350 in the one beneath it: the misalignment fixed on Today in round 2, reintroduced on the next page.** → The same per-list rule: when any recent has a photo, `FavouriteRow` passes `thumb={null}` so both lists share the column; when none does, neither reserves it. One rule in one place (`DiaryRow` could take `reserveThumb` from the page).

3. **Week (02) · chart · `rx={6}` rounds both ends of a 12pt bar and the bars stop 4pt (`gap: xs`) above the `Rule`, so the strokes float as capsules over a baseline they never touch; the shortest day is a pill. The seven-row list beneath repeats the chart's seven numbers (round 2 shouldFix 16, still both).** → Ground the strokes: round the top only (draw each `Rect` `radius` taller than needed with `y + radius` clipped at the baseline, or a `Path` with two top arcs) and put the `Rule` directly under the SVG with no gap, so every bar stands on the line. Then pick one: the columns already open the day, so drop the list and let the chart be the navigation, or keep the list and drop the chart. Not both.

4. **Draft results, Meal edit (06, 07, 08) · item names · "Grilled chicken thigh", "Basmati rice", "Mixed salad" in Sentence case on the one page where everything else, including the same items' titles on Today, is lowercase; a quick-add arrives as "Butter" / "Olive oil" beside them.** `mealTitle` lowercases; `ItemRow` does not. → Apply `lowerFirst` (brand-aware, as in `summary.ts`) where the name is *stored* (`aiItemToDraft`, `oilQuickAdd`, `barcodeItem`) so no screen transforms, and ask the analyser for lowercase names. Strip parentheticals like "(hidden)" into `portion_desc`.

5. **Every screen · the dot · one mark, five spacings: `LinkRow` puts 16pt gap + 4pt padding on each side (≈20pt, so "week  ·  targets" reads as three items), `MealTypeLine` and `QuickAddLine` use " · " inside the text (≈8pt), `UndoLine` 4pt, `InlinePortions` 2pt + margins.** → One rule: the separator is the string " · " in `inkFaint`, set in the preceding element's text, at the text's own word spacing; hit areas may touch (44pt *tall* is the rule that matters; adjacent horizontal targets are how every tab bar works). `LinkRow` becomes `columnGap: 0` with the dot inside the previous `LinkLabel` (a `trailingDot` prop), and `UndoLine` / `InlinePortions` use the same. The nav dock will then read "week · targets" as one quiet phrase.

6. **Today, Past day, Week (01, 02, 03) · light `inkFaint` (#A39B8E, 2.4:1) still carries content: every meal time, the "still open" label, the macro labels, the day letters and short dates.** The plan made links `inkSoft`; the rest of the faint text is not decoration. → Light `inkFaint` ≈ `#8F877A` (3.0:1, still clearly quieter than soft at 5.1:1); dark stays (3.1:1). And "still open" is a section label like "favourites" / "recent", which are `soft`: make it soft.

7. **Camera off (10) · bar · "describe it instead" in the `line` slot is a lone 12pt link floating 44pt above "cancel", left-aligned, with nothing to belong to; it reads as a stray caption, not a choice.** The rule (second link drops to the line rather than clipping) is right; this page should not need it. → The body copy already says it: make the sentence carry the link ("you can allow it, or **write it down instead**." in ink, serif, the words tappable) and the bar is `cancel · allow the camera`. The same move removes the `lineLink` hack from `MissSheet` ("type it" in the sheet's title sentence).

8. **Meal edit (08) · quick adds · three lines at ~44pt pitch ("+ oil 1 tsp · + oil 1 tbsp" / "+ butter 1 tsp" / "+ add an item") read as three list rows, not one quiet offer; the repeated "+" is what makes them not fit.** → Two lines: `+ oil 1 tsp · 1 tbsp · butter 1 tsp` (35 mono-14 chars ≈ 294pt, fits at 375) with each phrase its own target, then `+ something else` beneath. Targets `minHeight` = line height with `hitSlop` to 44, so the two lines sit at body rhythm (the current `minHeight: 36` is what makes the pitch).

9. **Meal edit (07) · time steppers · `defaultOpen={!confirm}` opens four 44pt outlined chips (−1h −5 +5 +1h) on every edit, the heaviest marks on a page that just lost its circles, for a field most edits don't touch.** → Closed by default in both modes ("change" is one tap away and sits at the top of the page), and when open, draw the four nudges in the portion grammar: `−1h · −5 · +5 · +1h` as mono text links, no strokes. Chips then exist only in the expanded item editor (grams presets), which is where a chip belongs.

## 3. shouldFix

1. **Describe (09) · field · a 200pt bordered box, then 55% empty paper, then the bar: the one field floats.** → Let the page *be* the field: no border, no raised paper, the text area fills from under the title to the bar (`flex: 1`), placeholder in `note` (italic serif) so the prompt reads as a pencilled example, cursor on paper. The void becomes writing room. (Keyboard-up, which is how the page is actually used, the bar rises and the remaining space is the field.)

2. **Draft results, Meal edit (06–08) · links · three link sizes on one page: "discard" / "cancel" in `label` 12 tracked, "change" in mono 13, "½ · 1 · 2" in mono 14.** → Two faces at most: `label` for bar and dock links, `mono` 14 for in-page links (portions, meal types, "change", quick adds). "change" moves to 14 and the "eaten at" line with it.

3. **Meal edit (08) · footer `LinkRow` ("save as favourite · delete this meal") · starts 4pt right of "+ add an item" because `LinkLabel` pads 4pt and this row, unlike the dock and bar, has no `marginLeft: -xs`.** → Put the negative margin inside `LinkRow` once, so no caller can forget it; delete the three copies in `EntryBar`, `Dock` and `DraftRow`.

4. **Meal edit (08) · bottom edge · below the bar a sliver of a second "cancel … save" shows (y ≈ 1005).** Probably the web ScrollView's content scrolling behind a bar that ends at `insets.bottom = 0`; it does not appear in 06/07. → Verify on device; if it reproduces, the editor's outer `View` needs `overflow: 'hidden'` or the bar a paper background that extends into the safe area.

5. **Today (01) · "still open" row · the 44pt thumb is top-aligned to a 22pt caption; the link row hangs below the thumb's bottom edge, so the block is thumb + two unequal lines with the thumb visually attached to the caption only.** → Centre the thumb on the two-line block (`alignItems: 'center'`), or put the caption and links on one line ("photo · 5:08 pm · finish · let it go" is 34 label chars, fits).

6. **Week (02) · list · blank days ("tue 1 dec", "thu 3 dec") are 44pt rows with nothing on the right, which look like rows that failed to load.** If the list survives mustFix 3: show only written days, or a faint "–" like the figure does for an empty week.

7. **Today vs flows (01 vs 04–10) · the primary pill is 48pt in the dock and 52pt in the bar; the dock has no hairline and the bar has one.** Defensible (the tab bar is the dock's edge), but it is the one place two heights exist for one control. → Either make both 48 (the pill then matches the tab bar's own rhythm) or document the rule in `size` so it reads as intended.

8. **Targets (04) · page · still 55% empty with a disabled pill at the foot** (round 2 shouldFix 10). Lower priority now that it is the same bar as every flow; if touched, hide "save" until something changes and let "cancel" read as "done".

9. **Week (02) · chart target line · spans `xOf(0)` to the last bar's right edge, so it starts 18pt in from the first column and stops 18pt short of the last; the day letters below span the full width.** → Full width (0 → `width`) so the line, the rule and the letters share one edge.

10. **Code · literals outside tokens, the last few:** `Chips` `minHeight: 44` / `32`, `Button` `block: { minHeight: 44 }` (→ `size.row`), `TextField` and `Card` `borderWidth: 1` (→ `STROKE`), `Tabs` `GLYPH_SIZE 20` / `GLYPH_STROKE 1.5` (fine as named constants), `scan.tsx` `lineHeight: 26` on the × glyph.

11. **Dark mode · not re-shot.** The accent change was light-only (`#5F7A4E`, label 4.52:1); dark accent stays `#9DBA88` at 8.0:1 and nothing else in the dark palette moved, so no regression is expected; but the meal-type underline (ink), the inline portions and the new chart strokes (`inkSoft` today / `barLogged` = `inkFaint` in dark, 3.1:1 on paper) have never been seen at night. Shoot 01, 02, 06 dark next round.

12. **Analyzing (not shot) · the "cancel" link is centred under the breathing photo.** Every other quiet link in the module is left-aligned or in a bar. → Left under the caption, or in an `EntryBar` with no primary, so the only screen with a centred link is not this one.

13. **Draft results (06) · "some of this is a guess" · right copy, right place; one nit: when an item's kcal is "~105" the tilde is faint but the caption is soft, two weights for one hedge.** Leave it unless the bar's line is touched; if so, caption in faint too.

## 4. Do not regress

Everything in round 2 §4 still holds (one voice, one edge, the diary row, formatting, breathing
states, the editor's opening, over-target as fact, dark mode, the log sheet, targets). New this round:

- **The item row.** Name in serif on its own line, bare kcal on the right, one soft mono line beneath, `½ · 1 · 2` as text with the chosen one in ink. No circles on a collapsed row, ever. Portion description lives in the expanded editor.
- **The meal-type line.** Four mono words, one 2pt rule under the chosen one, one line at 375pt.
- **"eaten at 5:09 pm · change"** in one face and one size, time in ink.
- **The bar's line slot.** Totals in ink mono, then "some of this is a guess" / "tap again to …" as a soft caption beneath; never a right-aligned tag.
- **One `EntryBar`, one `LinkRow`, one `size` table.** Targets uses the same bar as every flow; no screen hand-rolls a bar; 52/160/44/48 exist once.
- **The dock.** Links at the foot of Today, a day and the week; no navigation at the top of any page; "targets", never "goals".
- **Past-day title.** The full date in serif, once; no eyebrow on past days or flows; Today and Week keep theirs.
- **Kcal on one vertical** on Today and past days (keep this when fixing mustFix 1: the per-list rule, not per-row).
- **The accent at 4.5:1** in light; the hairline track in `line`; the figure in `serifMedium`.
- **Two-tap on anything that throws something away** ("tap again to let it go / discard / leave without saving / delete"), 4s, the armed label in ink.
- **Week chart as strokes** with the target line behind, today in `inkSoft`, the split as a 2pt hairline stack with a dotless legend.
- **The editor skeleton** and the keyboard scroll-into-view.

## 5. The three changes that add the most score per effort

1. **Per-list thumb reservation and the short diary title** (mustFix 1, 2). Two components (`MealCard`, `DiaryRow`), one flag computed in `DayPage` / `relog.tsx`, one extra form of `mealTitle`. Today's rows go from three lines to one or two, Re-log's two lists share a column. Expected: hierarchy +0.5, craft +0.5, journal +0.5.

2. **One dot rule, lowercase names, one faint** (mustFix 4, 5, 6; shouldFix 3). The separator becomes a `trailingDot` on `LinkLabel` and `LinkRow` loses its gap; `lowerFirst` moves to where items are made; light `inkFaint` → `#8F877A`; the −4pt lives in `LinkRow`. All deletions or one-line changes. Expected: consistency +0.5–1, craft +0.5.

3. **Ground the week and quiet the editor's remaining chrome** (mustFix 3, 8, 9; shouldFix 1). Round the bar tops only and close the gap to the rule, drop the day list; quick adds on two lines; steppers closed by default and drawn as text; the describe page becomes an unbordered field that fills to the bar. Expected: journal +1, hierarchy +0.5.

After those, the remaining distance to 9.5 is the camera-off sentence link (mustFix 7), a dark-mode pass with screenshots, and the small list in shouldFix 2–7; a half-day round.
