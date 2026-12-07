# Design review · round 2 · food module

Reviewer: design critic (visual, tone, consistency). Inputs: the twelve screenshots in this folder
(390×844 @2×; 01, 06–10, 12 light; 02–05, 11 dark), `docs/QUALITY_BAR.md`, `docs/review/round-1/design.md`
(5.8), `docs/review/round-2-plan.md`, and the source under `src/theme/tokens.ts`, `src/components`,
`src/features/food/components/**` and `src/app/(app)/food/**`. The "2:10 am" seed times are ignored
as instructed. Contrast figures below are WCAG ratios computed from the tokens.

Short version: round 2 did what the plan said and it shows. One voice, one chip, one link, one
formatter, one edge at the foot of every flow screen, no monogram, no spinner, no BACK pill. Tone
is now close to done and dark mode is, if anything, the better of the two. What keeps this from the
bar is craft on the two screens Annie will live on: the editor's item rows are a three-tier form
with fifteen outlined circles down the right, and the meal-type chips, the quick-add line, the
"still open" row and the pair of bar links all wrap or run together at 390pt. None of it is
structural. It is an afternoon of layout, and then a second afternoon on the week chart and the
macro row if the journal score is to move again.

## 1. Scores

| # | Dimension | Weight | Score | Why | vs round 1 |
|---|---|---|---|---|---|
| 1 | Tone compliance | 2 | **9** | No red, no warnings, over-target is a full hairline and a number ("241 / 200 g"), "five days written", "still open", "let it go", "~ rough guess", no "I" anywhere; the half point goes to "delete this meal" / "discard" being the only verbs in the module that aren't gentle, and to AI titles arriving in Sentence case. | 8 → 9 |
| 2 | Journal feel | 2 | **6.5** | Today finally reads as a diary (time in the margin, serif titles, air between rows); but the editor's rows are a form with fifteen pills, the macro row is still three gauges, the week is still a grey histogram with a legend, and on the editor mono outnumbers serif three to one. | 5 → 6.5 |
| 3 | Consistency | 1.5 | **7.5** | Lowercase everywhere, one `Chip`, one `LinkLabel`, one formatter, one stroke, no uppercase anywhere in the module; loses points for three bottom-bar implementations (`BottomBar`, `EntryBar`, and a hand-rolled one on targets with no hairline), "goals" link → "targets" page still, "Flat white" and "flat white" on the same screen, 52/160 defined three times. | 4 → 7.5 |
| 4 | Hierarchy | 1.5 | **7** | The photo is the headline on the editor and the week average on the week page; on Today the 44pt figure still outweighs the 44pt thumbnails, the kcal column breaks alignment whenever a row has a photo, the item row's right-hand cluster (kcal + macro line + pills) is heavier than the item's name, and the past-day page says its date twice in a row. | 6 → 7 |
| 5 | Logging speed | 1 | **8.5** | Photo → log it is three taps; ½ · 1 · 2 and the quick-adds are one tap; a favourite is one tap with undo and the barcode adds directly; still three taps to reach a favourite from Today. | 7 → 8.5 |
| 6 | One-handed use | 1 | **7.5** | Every confirm/cancel is in the bottom bar and the log sheet lifts from the bottom; week / goals / today links are still top-right only, "change" and the meal-type chips sit mid-screen, and the 32pt portion pills rely on hitSlop to reach 44. | 6 → 7.5 |
| 7 | Craft | 1 | **5.5** | Loading, empty and error states are designed and the disabled primary is right; but at 390pt the meal-type chips wrap with "snack" orphaned, "photo from 4:42 / pm" wraps, the quick-add line breaks mid-phrase with a dangling "·", "finish let it go" and "cancel describe" read as single phrases, meal titles truncate beside a thumbnail, the macro hairline track is invisible (1.11:1 light, 1.07:1 dark), and the 12pt label on the light-mode accent pill is 3.4:1. | 4 → 5.5 |

**Weighted overall: (18 + 13 + 11.25 + 10.5 + 8.5 + 7.5 + 5.5) / 10 = 7.4** (round 1: 5.8)

## 2. mustFix

Ordered by impact. Format: screen · element · problem · fix. Items 1–5 are what a designer friend
would point at within ten seconds of being handed the phone.

1. **Draft results, Meal edit (06, 07, 08) · item row · three tiers per item (name + kcal / portion + macro line / ½ 1 2 pills), fifteen outlined circles on a five-item meal, and the macro line on the right squeezes the name into ~110pt so "Grilled chicken thigh" and "Grilled chicken breast" both wrap.** The portion pills are the right *affordance* and the wrong *drawing*: outlined circles are the heaviest mark on the page and they repeat on every row. → Two lines per item. Line 1: name (serif, full width) and bare kcal on the right. Line 2: "2 thighs, skin off · 160 g · p 38 · c 0 · f 14" in one soft mono/caption run on the left, and **½ · 1 · 2 as bare mono text links** on the right (the active one in ink, the others faint, each a 44pt hit area, no stroke, no fill). Same one-tap speed, no circles, name gets the width. Keep the five `Chip`s inside the expanded editor where they belong.

2. **Draft results, Meal edit (06, 07) · meal-type chips · four 44pt chips with 16pt padding and 1.2 tracking need ~367pt in a 342pt column, so "snack" drops to a second line alone.** → Drop the pill chrome for a single-choice row of four words: `breakfast · lunch · dinner · snack`, mono, the chosen one in ink with a 2pt rule beneath (or sunken paper behind it), the others soft; or if chips stay, four `flex: 1` columns at 40pt with 8pt padding (breakfast fits at 79pt). Either way one line at 390pt, tested at 375pt too.

3. **Today (01, 11) · "still open" row · the caption "photo from 4:42 pm" wraps "pm" onto its own line, and "finish" and "let it go" sit 4pt apart so they read as the sentence "finish let it go".** → Caption on one line (`numberOfLines={1}`, or "photo · 4:42 pm" so the break is never inside a time), and the two links separated the way the rest of the module separates phrases: `finish · let it go` with a faint dot, 16pt between the hit areas. The same separator rule fixes "cancel describe" on the camera-off bar (10) and belongs in `EntryBar`/`TodayHeader` so no screen can get it wrong.

4. **Meal edit (08) · quick-add line · wraps after "+ oil 1 tbsp ·" with the dot dangling at the line end, and because each phrase is a 44pt target the two lines sit 44pt apart and read as two unrelated rows.** → Put the separator *inside* the preceding phrase's Pressable so it can never end a line; 36pt targets with `hitSlop` so wrapped lines sit at body rhythm; and give "+ add an item" its own line under the three quick-adds ("something else" reads better than "an item"). Target: the line never wraps at 375pt, and if it does, it breaks between phrases only.

5. **Today, Past day (01, 03, 11) · meal row · the kcal column does not align: rows without a photo put the number at the right edge, rows with a photo push it 60pt left; and the serif title truncates to two lines with "…" beside a thumbnail because the time column (72) + kcal + thumb (44) + three 16pt gaps leave ~130pt for text.** → Fixed columns in `MealCard`: time 64 · title (flex) · kcal (fixed 48, right-aligned) · thumb slot (44 always reserved, blank when there's no photo), so every number sits on the same vertical and every title gets the same width. Alternatively swap the thumb to the left of the title where a blank slot is invisible. Allow three lines before truncating; a diary line should not end in an ellipsis.

6. **Targets, Describe, Camera-off, Editor, Re-log (04, 09, 10, 06–08, 05) · bottom bar · three implementations of one bar: `log/BottomBar` (gap md), `entry/EntryBar` (gap sm), and `goals.tsx` rolling its own with no top hairline and no paper edge, so Targets is the one flow screen whose bar floats.** → One `EntryBar` for every flow screen; `BottomBar` becomes a thin wrapper that passes `line={<TotalsLine/>}` or is deleted; Targets uses it. One hairline, one gap, one pill height, defined once (`PILL_HEIGHT`/`PRIMARY_HEIGHT`/`Button.pill` currently define 52 and 160 three times).

7. **Past day (03) · header · eyebrow "saturday 5 december" above title "sat 5 dec": the same fact twice, four lines apart.** → On a past day the eyebrow says *distance* ("two days ago", "last saturday") and the title says the date in full ("saturday 5 december" in serif), or the eyebrow is dropped and the title carries the date. Never both.

8. **Re-log (05), Today (01) · meal titles · "Flat white" (recent, Sentence case from the AI) and "flat white" (favourite, user-named) are both on screen, 60pt apart, for the same drink.** Carried over from round 1 (#10); the Voice fix lowercased labels but not content. → Decide once: either titles are sentences (capital first letter everywhere, including favourites on save) or the whole module is lowercase and `mealTitle` lowercases the first character. The prompt to the analyser should return the chosen case so no screen has to transform it.

9. **Today, Editor, Camera-off (01, 06, 10) · the accent pill in light mode · 12pt tracked mono (`label`) in `accentInk` on `accent` is 3.4:1, below AA for small text; the same pill in dark is 8:1.** → Either a darker light accent (≈ `#5F7F4B` reaches 4.5:1 with `#FBF8F2`) or the pill label at the `mono` size (14) in a darker ink; 12pt is also simply small for a 52pt primary.

## 3. shouldFix

1. **Today, Past day (01, 03, 11) · macro row · the hairline *track* is `paperSunken` on `paper` (1.11:1 light, 1.07:1 dark), so "62 / 120 g" over a bar whose end you cannot see reads as a coloured dash of arbitrary length; the fraction the bar is meant to show isn't legible.** → Track in `line` (1.3–1.5:1 is still quiet but visible), or drop the track and let the coloured segment end with a faint tick at the target. Then the three columns are marks, not gauges.

2. **Week (02) · chart · bars are 24pt flat slabs with 2pt radius (invisible at 24 wide), so this is still a histogram; `barLogged` in dark is literally `inkFaint`.** → Narrower marks (12–14pt, radius 6 so the top is a soft cap), a hairline baseline under the letters instead of nothing, and today's bar in `inkSoft` so the eye finds today without the bold letter doing all the work. The target line at 35% ink behind the bars is right; keep it.

3. **Week (02) · macro split · a 4pt bar with 2pt gaps and three legend dots under a 2pt hairline system on Today: two weights of the same idea, and legend dots are a chart convention, not a page one.** → 2pt to match `HAIRLINE_HEIGHT`, no dots: the three labels take their hue in the text ("protein 23%" in the protein hue, soft).

4. **Every flow screen (04, 05, 09, 10) · eyebrow · "monday 7 december" sits above targets, describe it, log it again and the camera is off.** On Today it is the page's date; here it is noise, and on Targets it is wrong (targets aren't for a day). → No eyebrow on flow screens (the title is enough: these are sheets, not pages), or the eyebrow says what the screen is *for*: "for today" on describe/re-log, "every day" on targets.

5. **Today (01) · "goals" link → "targets" page.** The plan said "targets stays"; the link didn't follow. → `targets`.

6. **Editor (06, 07) · "eaten at 10:41 pm · change" · italic serif 13 beside mono 14: the time visibly outsizes its own sentence.** → One size for the line: caption 13 italic with the time in mono 13 (`fontSize: t.type.caption.fontSize`), or the whole phrase in `note` 15 with the time in `monoMedium` 14. Also, "change" is a `LinkLabel` at 12pt tracked mono next to 13pt italic: three faces on one line.

7. **Today, Week (01, 02) · figure · `figure` is Newsreader *regular* 44 under a `display` title in Newsreader *medium* 30; the number looks lighter than its own title.** The serif numerals themselves are right (lining, elegant, "1,443" sits well); it is the weight. → `figure` in `serifMedium`, or `display` in regular. One weight per column of type.

8. **Light mode · `inkFaint` (#A39B8E) on paper is 2.4:1.** It carries the meal times, the macro labels, the day letters, "still open", and in the editor's bottom bar the **discard** link. Dark's faint is 3.1:1 and reads fine. → Light `inkFaint` ≈ `#8F877A` (3.0:1) and bar links in `soft`, not `faint`; a destructive link should never be the least legible text on the screen.

9. **Today, Week, Past day · header links · "week", "goals", "today" are top-right only (rubric 6).** The stack has native swipe-back, but Today → Week has no bottom-reachable route. → Keep the links, and add the week average as a tappable colophon at the foot of Today's entries ("the week is averaging 1,443"), which also answers hierarchy (week average visible from Today).

10. **Targets (04) · page · 55% void with the bar pinned to the bottom; the first thing on the page is a *disabled* save pill.** → Fields at the top are right; the bar can sit directly under the caption (not pinned) on a non-scrolling page, and "save" can be hidden until something changes (the cancel link then reads as "done").

11. **Log sheet (12) · modal · no grab handle, rows 52pt with `minHeight: 52` as a literal, and on native the sheet should push the page down 4pt and dim it over 180ms (plan §One bottom bar) rather than `animationType="slide"` over a static scrim.** The 25% ink scrim is right.

12. **Editor (06) · "~ rough guess" · right-aligned caption on the totals line while the "~" on the item sits before its kcal; two places say the same thing in two grammars.** → Keep the per-item tilde; the bar's note becomes "some of this is a guess" only when `anyRough`, left under the totals, not a right-aligned tag.

13. **Code · literals outside tokens.** `ItemRow` `gap: 2` ×2; `PhotoStrip` 160×120 strip tiles; `ProductSheet` `width: 96`; `EntryBar` `marginLeft: -4`; `text.tsx` `minHeight: 200`; `PortionChips` `hitSlop 6`; `BarcodeFrame` `borderWidth: 2`; `Card`/`TextField` `borderWidth: 1` instead of `STROKE`; `Tabs` `minHeight: 56`; `LogButton` sheet rows `minHeight: 52`; 52/160 in `Button`, `BottomBar`, `EntryBar`. → `theme.control = { row: 44, sheetRow: 52, pill: 52, pillMinWidth: 160, compact: 48, thumb: 44 }` and `space.xxs = 2`.

14. **Code · `textTransform: 'lowercase'` overrides survive in `LinkLabel`, `Tabs`, `EntryPage`, `relog.tsx`, `ProductSheet`, `scan.tsx` although `Voice` now does this.** Harmless today; the next uppercase section will fight them. → Delete them; `Tabs` reads `Voice` like everything else.

15. **Relog (05) · recent rows · no thumbnails where Today's rows have them; the same meal looks different on two pages.** → `DiaryRow` takes an optional `thumb` and the recent list passes the first photo.

16. **Week (02) · list · seven rows under a seven-column chart still show the same seven numbers; now that rows are tappable the chart is decoration.** The plan kept both; fine for round 2, but the next round should pick one (the shelf of day cards from round-1 proposal 3 is still the best answer here).

## 4. What is now genuinely good and must not be regressed

- **One voice.** Lowercase through the whole module via `Voice`; the garden keeps uppercase. No "FOOD" eyebrow, no BACK pill, no uppercase button. The copy is the best thing in the build: "still open", "let it go", "five days written", "nothing written that day.", "these are yours to change whenever.", "looking at your plate…".
- **One edge.** Flow screens hide the tab bar and own a single hairline-topped bar with a quiet link left and one hugging pill right. The disabled primary is an outlined pill with faint text, never a faded slab. Keep `FOOD_TAB_BAR_ROUTES` as the single source of truth.
- **The diary row.** Time in the margin, serif title, bare mono kcal, 44pt photo at the far right, nothing for meals without a photo. The monogram tile is gone and must stay gone.
- **Formatting.** "1,900", "150 g", "62 / 120 g", "p 46 · c 0 · f 5" in one colour; the unit once per screen ("kcal" as an italic caption over the re-log list is exactly right).
- **Loading and states.** `Breathing` everywhere, no `ActivityIndicator`; the two breathing diary lines on Today; the photo breathing with "looking at your plate…" and the 8s "taking a while…"; the logged · undo line; the empty-day sentence.
- **The editor's opening.** Photo full-width 4:3, then "eaten at · change", then the items. The photo is the headline and nothing competes with it.
- **Over-target as plain fact.** On sat 5 dec carbs and fat are full hairlines next to "241 / 200 g": no colour change, no word.
- **Dark mode.** The night palette is better balanced than the day one (soft 6.9:1, faint 3.1:1, accent 8:1); every screen holds up. Do not "fix" dark to match light; fix light toward dark.
- **The log sheet.** Five serif rows on raised paper over a 25% ink scrim, "recent & favourites" third. Right order, right tone.
- **Targets.** The 88pt label column and one shared left edge; "1,900" at rest, bare digits while editing; "days turn over at midnight, chicago time".

## 5. The three changes that add the most score per effort

1. **Rebuild the item row as two lines with bare-text portions** (mustFix 1) and **make the meal-type row one line** (mustFix 2). One component each, no data changes, and together they take the editor from "form" to "page". Expected: journal feel +1, craft +1, hierarchy +0.5.

2. **A separator rule for adjacent links and a no-wrap rule for phrases** (mustFix 3, 4; fixes "finish let it go", "cancel describe", the quick-add dangle, "photo from 4:42 / pm"), plus fixed columns in `MealCard` (mustFix 5). Two components (`EntryBar`/`LinkLabel` row, `MealCard`) and `QuickAddLine`. Expected: craft +1.5, hierarchy +0.5.

3. **One bar, one word, one eyebrow rule**: Targets uses `EntryBar`, `BottomBar` folds into it (mustFix 6); "goals" → "targets" (shouldFix 5); no date eyebrow on flow screens and no duplicated date on past days (mustFix 7, shouldFix 4). Mostly deletions. Expected: consistency +1, tone +0.5.

After those three, the remaining distance to 9.5 is the week chart and macro row (shouldFix 1–3) and the light-mode contrast pass (mustFix 9, shouldFix 8): a second, smaller round.
