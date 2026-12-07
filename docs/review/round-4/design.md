# Design review · round 4 · food module

Reviewer: design critic (visual, tone, consistency). Inputs: the twelve screenshots in this folder
(01–09 light, 10–12 dark; 390×844, 01–05 and 07–12 at 1.2×, 06 at 2×), `docs/QUALITY_BAR.md`,
`docs/review/round-3/design.md` (8.0), `docs/review/round-4-plan.md`, and the source under
`src/theme/tokens.ts`, `src/components`, `src/features/food/components/**` and
`src/app/(app)/food/**`. Contrast figures are WCAG ratios computed from the tokens.

Short version: every round-3 fix landed and most of them landed well. The week stands on its
baseline, the list under it is gone, the dot is one dot everywhere, faint ink reads at 3.1:1, item
names are lowercase from the moment they are made, the steppers are closed and drawn as text, the
quick adds are two quiet lines, the bar never jumps when a link arms, the camera-off page says its
second path in the sentence, and dark mode has now been seen and is the same notebook at night.
Nothing regressed. The mustFix list is empty for the first time. What is left is three kinds of
thing: two spots where the plan was done to the letter and the letter was not quite enough (the
diary title column is still 134pt on any day with a photo, so Today's two rows both wrap; the
describe page became a raised card rather than a page), a handful of one-line inconsistencies
(mono 13 beside mono 14 on the editor, an always-filled "save", one instruction sentence on the
week), and two honest direction questions about empty paper on Today and the week. A designer
friend would now ask who made it; she would then point at "porridge oats + 2 / more".

## 1. Scores

| # | Dimension | Weight | Score | Why | vs round 3 |
|---|---|---|---|---|---|
| 1 | Tone compliance | 2 | **9.5** | "discard" is gone and the module has two leaving words; over-target is still "241 / 200 g" on a full hairline; names arrive as "olive oil" with "hidden" moved to the portion line; the half point stays off for "tap a day to open it", the module's only instruction, and for "Pret Chicken & Avocado Sandwich" arriving in Title Case because the brand rule protects the whole string. | 9 → 9.5 |
| 2 | Journal feel | 2 | **8.5** | The week is seven strokes standing on a rule with nothing repeated beneath; the editor has no outlined chip on it until an item is expanded; the quick adds read as two pencilled offers. Held back by the describe page being a 12pt-radius raised card inset from the title (a form, not a page), by Today's two diary lines both wrapping, and by the lower half of Today and of the week being blank paper with an instruction on one and a "still open" block on the other. | 7.5 → 8.5 |
| 3 | Consistency | 1.5 | **8.5** | One dot rule in `LinkLabel`, `MealTypeLine`, `QuickAddLine`, `UndoLine`, `InlinePortions`, `TimeLine`; the −4 lives in `LinkRow`; Re-log's two lists share one kcal vertical; the hairline weight is one constant. Loses points for mono 13 ("eaten at 1:05 pm · change") sitting directly above mono 14 ("breakfast · lunch · dinner · snack") on every editor, for "save" being filled before anything changed on the editor while Targets outlines it until dirty, for the dock pill at 48 and the bar pill at 52, and for a Title Case product name in a lowercase list. | 8 → 8.5 |
| 4 | Hierarchy | 1.5 | **8.5** | Figure, then macros, then rows on a day; figure, then strokes on the week; photo, then items on the editor; the past day says its date once. The diary title is still the narrowest column on the page whenever the day has a photo, which on a photo-first app is most days: "porridge oats + 2 more" and "fried eggs + 2 more" wrap at 134pt, so the two things you read on Today are both two lines under a one-line kcal. No ellipsis and no third line, which is what round 3 asked; but the eye still trips. | 7.5 → 8.5 |
| 5 | Logging speed | 1 | **8.5** | Unchanged on screen: photo → "log it" in three taps, ½ · 1 · 2 one tap, favourites first with undo, "done" gives way to "cancel" after an undo. | 8.5 → 8.5 |
| 6 | One-handed use | 1 | **9** | The dock on every journal page; day letters are 44pt-tall columns and the whole column above them is a target; portions and quick adds reach 44 through slop without overlapping; "describe it" sits in a sentence at the top of the camera-off page, which is fine for a second path when the bar holds the first. | 8.5 → 9 |
| 7 | Craft | 1 | **8** | Grounded bars with top-only arcs and a full-width target line; the caption slot always drawn so the bar never shifts; the thumb centred on the "still open" block; the footer `LinkRow` on the page edge; light `inkFaint` at 3.1:1; the one dot at word spacing. Still: two-line titles on photo days; the describe card's radius and 16pt inset; one instruction caption; the 13/14 mix; the "still open" caption writing a time in italic serif on a page whose other times are mono; logged bars at 2.0:1 in light. | 7 → 8 |

**Weighted overall: (19 + 17 + 12.75 + 12.75 + 8.5 + 9 + 8) / 10 = 8.7** (round 3: 8.0; round 2: 7.4; round 1: 5.8)

### Round-3 fixes, checked

| Round-3 item | Landed? | On its merits |
|---|---|---|
| mustFix 1 · per-list thumb slot + short title | Yes: `DayPage` computes `hasPhotos`, `Thumb` draws nothing when the list has none, `mealTitleShort` at `numberOfLines={2}`. | No third line, no ellipsis (03 "penne + 3 more", "apple + 1 more" are one line). But 01 and 03 both have a photo, so the column is still 134pt and "porridge oats + 2 more" / "fried eggs + 2 more" wrap. Half the win; see shouldFix 1. |
| mustFix 2 · Re-log kcal on one vertical | Yes: favourites take `thumb={null}` when any recent has a photo; 04 shows 446 / 170 / 509 and 446 / 339 / 657 on one x. | Done. Recents with a two-line title and a caption are three lines tall (shouldFix 1 again). |
| mustFix 3 · grounded bars, list dropped | Yes: `barPath` is square at the foot with two arcs at the top, the `Rule` sits directly under the SVG, the target line runs 0 → width, the list is gone. | Right. The page is now figure + chart + split and then 430pt of paper with "tap a day to open it" in it; see shouldFix 4 and §5. |
| mustFix 4 · lowercase names | Yes: `lowerFirst` in `aiItemToDraft` (via `splitAside`), `oilQuickAdd`, `barcodeItem`; parentheticals to `portion_desc`. | 05 and 06 read as one voice. The brand rule keeps a whole Title Case product name (04); see shouldFix 7. |
| mustFix 5 · one dot rule | Yes: `' ·'` inside the preceding `LinkLabel`, `columnGap` gone, the −4 inside `LinkRow`; `' · '` as a faint string in the meal-type, quick-add, portion, undo and time lines. | "week · targets" is now one phrase. Done. |
| mustFix 6 · faint lift, "still open" soft | Yes: `#8F877A` (3.1:1 on paper); the label is `soft`. | Meal times and day letters are readable without shouting. Done. |
| mustFix 7 · camera-off sentence link | Yes: "describe it" is the link inside the body sentence; the bar is cancel + allow the camera. `MissSheet` does the same with "type it". | Done, and it reads as prose. |
| mustFix 8 · quick adds in two lines | Yes: `+ oil 1 tsp · 1 tbsp · butter 1 tsp` / `+ something else`, slop to 44. | Done. "1 tbsp" without its noun is a small ambiguity I would live with. |
| mustFix 9 · steppers closed, drawn as text | Yes: closed in both modes; `−1h · −5 · +5 · +1h` as text; toggle "change" / "keep". | Done. Not shot open this round. |
| shouldFix 1 · describe field fills to the bar | Mostly: `flex: 1`, `borderWidth: 0`, italic placeholder while empty. | It kept `paperRaised`, `radius.md` and a 16pt inset, so it is a tall card, not the page; see shouldFix 2. |
| shouldFix 2 · three link sizes | Partly: `type.link` (mono 13) is the one `LinkLabel` face. | The editor's in-page lines are mono 14 and `TimeLine` uses `link`, so 13 sits over 14; see shouldFix 3. |
| shouldFix 3 · footer LinkRow −4 | Yes, inside `LinkRow`. | 07 "save as favourite" starts on "+ oil"'s edge. Done. |
| shouldFix 4 · sliver below the bar in 08 | Not visible in 06/07 this round. | Treat as gone unless it shows on device. |
| shouldFix 5 · "still open" thumb centred | Yes: `alignItems: 'center'`. | Done. |
| shouldFix 7 · 48 vs 52 pill | Not touched. | Still the one control with two heights (shouldFix 9). |
| shouldFix 8 · Targets | Not touched beyond `disabled={!changed}`. | Still 55% paper; low priority. |
| shouldFix 9 · target line width | Yes, 0 → `width`. | Done. |
| shouldFix 11 · dark mode shot | Yes: 10, 11, 12. | No regressions: accent pill with dark ink label, hairlines visible on `#1C1B19`, meal-type rule in ink, strokes at 3.1:1. The one dark-only note is that a photo with a pale background (11) is the brightest object on the page by a long way, which is the photo's doing, not ours. |
| shouldFix 12 · analyzing cancel | Yes: an `EntryBar` with "let it go" and no primary. | Not shot; the code is right. |

## 2. mustFix

Empty. Nothing on these twelve screens violates a non-negotiable (no red, no warnings, no
"over", no streaks, no rings, no top-right action), and nothing now stops the module reading as
finished. The items below are ordered by how much they would move the score.

## 3. shouldFix

Format: screen · element · problem · fix.

1. **Today, Past day, Re-log (01, 03, 04, 10) · diary title column · still 134pt (119 at 375) on any day or list that has one photo, which on a photo-first journal is the normal case; "porridge oats + 2 more" (22 serif-17 chars ≈ 165pt) and "fried eggs + 2 more" wrap, and a recent row with a caption becomes three lines.** The per-list rule paid on photo-less days only. Two ways out; the first is a direction change and the one I would take. (a) **One diary row for Today and Re-log**: the time leaves its 68pt column and becomes the row's caption line in the place Re-log already puts "today" / "yesterday": `porridge oats + 2 more` over `8:10 am` in `caption`, kcal 48, thumb 44. The title column becomes 342 − 48 − 44 − 32 = 218pt (278 without photos; 203 at 375), every short title in this data set fits one line, `MealCard` becomes a `DiaryRow` call and the module has one row component for one job. It costs the left-hand time column, which was a nice diary mannerism, and gains a page whose titles are the widest thing on it, which is the diary mannerism that matters. (b) Stay in the grammar and buy 24pt: time in `label` 12 (56pt column), `kcalColumn` 44, `sm` gap before the thumb; title 158pt. "fried eggs + 2 more" then fits; "porridge oats + 2 more" still does not. I would not do (b) alone.

2. **Describe (08) · field · the brief was "the page is the field"; what shipped is a 780pt `paperRaised` card with `radius.md` corners, inset 16pt from the title's left edge, with the placeholder starting 19pt right of the "d" of "describe it".** It reads as a very tall form field. → No radius, no inset: either drop the raised fill altogether and let the cursor sit on `paper` under the title (text aligned to the title's left edge, `paddingHorizontal: 0`), or keep the raised fill but bleed it to the page edges (`marginHorizontal: -lg`, `paddingHorizontal: lg`, `borderRadius: 0`) so it is a sheet of raised paper from under the title to the bar, not a box on the page. The italic placeholder is right and should stay.

3. **Draft results, Meal edit (05, 06, 07, 11) · mono sizes · `TimeLine` sets "eaten at 1:05 pm · change" in `link` (mono 13) and the line directly under it, `MealTypeLine`, is `mono` 14, as are the macro line, the portions and the quick adds; the bar's "cancel" / "let it go" is `link` 13 and the pill is `label` 12.** Three mono sizes on one page, two of them 20pt apart. The plan's "all LinkLabels mono 13" was done; the body's text links were never LinkLabels. → Rule: `link` 13 is for bars and docks; everything written in the page body is `mono` 14. `TimeLine` → `variant="mono"` (one word, and `slop` recomputed from `mono.lineHeight`). Then the editor body is one mono size and 13 lives only at the edges.

4. **Week (02, 12) · "tap a day to open it" · the module's only instruction, in a caption face otherwise used for figures' captions, on a page that is otherwise statement.** Is it needed? No. The day letters are `faint` and so look like axis labels; make them read as the links they are and the sentence can go. → Letters in `soft` (the tone of every other link in the module), today's in ink as now; delete the caption. If discoverability still worries you, the better cue is content, not copy: the day's kcal under its letter in `label` faint ("1,443" under "w"), which says the numbers once (the figure is an average, not a repeat), gives a reason to look at the row and makes the columns self-evidently rows. That is a small direction change (§5).

5. **Meal edit (06, 07, 11) · "save" pill · filled accent before anything has changed, while Targets outlines its save until `changed`.** One rule for one control. → In edit mode `kind={dirty ? 'primary' : 'quiet'}` with `disabled={!dirty || nothingNamed}`; confirm mode stays filled (there is always something to log). "cancel" already does the leaving.

6. **Today (01, 10) · "still open" caption · "photo · 5:29 pm" in `note` (italic serif 15) on a page where every other time is mono 14 faint.** Two faces for one kind of fact on one page. → The caption in `mono` soft ("photo · 5:29 pm"), the links beneath unchanged; or keep the serif and drop the time ("a photo, not written up yet"). The first is one word.

7. **Re-log (04) · "Pret Chicken & Avocado Sandwich" · `lowerFirst` keeps a whole name when any capital follows the first letter, so a barcode product arrives in Title Case between "flat white" and "porridge oats + 2 more".** → Protect the brand, not the sentence: Open Food Facts gives `brand` separately, so `barcodeItem` can lowercase the product name word by word and keep only tokens that match the brand (or contain an internal capital / apostrophe: "McVitie's"). "Pret chicken & avocado sandwich" is how a person would write it.

8. **Week (02) · logged bars · `chart.barLogged` `#B5A98F` is 2.0:1 on light paper, under the 3:1 that a meaningful graphic should carry; dark is 3.1:1.** Now that `inkFaint` has been lifted to 3.1:1, it can be the bar colour too. → `chart.barLogged = inkFaint` in both schemes (one fewer token; letters, times and strokes share one faint ink), today's stays `inkSoft`.

9. **Today vs flows · 48pt dock pill, 52pt bar pill, no hairline on the dock, one on the bar.** Carried from round 3; still the one control with two heights. → 48 everywhere (the bar's `minHeight: pillH` then relaxes too) or write the rule down beside `compactPillH` so it reads as intended.

10. **Week (02, 12) · chart height · 112pt (`xxl*2 + md`) on a page with 430pt free; the strokes are the page's content and are shorter than the title block above them.** → A `size.chartH` of 160; the figure, chart and split then hold the top two thirds and the paper below reads as margin rather than as missing content.

11. **Draft results (05) · "~105" · tilde faint, caption soft; two weights for one hedge.** Carried; fold into whatever touches the bar next.

12. **Targets (04 in round 3, not re-shot) · still half a page of paper under four fields.** Low; if touched, the note "days turn over at midnight…" could sit in the bar's line slot and the fields breathe at `lg`.

13. **Review loop · 06 was shot at 2× and the rest at 1.2×.** Not a design fault, but it makes 06 and 07 look like two apps side by side in this folder; shoot one scale.

## 4. Do not regress

Everything in round 3 §4 still holds (one voice, one edge, the item row, the meal-type line,
"eaten at … · change", the bar's line slot, one `EntryBar` / `LinkRow` / `size`, the dock, the
past-day title, kcal on one vertical, the accent at 4.5:1, two-tap on anything that throws
something away, the week as strokes, the skeleton and keyboard scroll). New this round:

- **The thumb slot is per list, never per row.** `hasPhotos` is computed once on the page (`DayPage`, `relog.tsx`) and passed down; a list without a photo reserves nothing.
- **`mealTitleShort` on diary rows, `mealTitle` on the editor.** Two lines at most, no ellipsis.
- **One dot.** The separator is `' ·'` (or `' · '`) in faint ink inside the preceding text at the text's own word spacing. No `gap`, `margin` or padding ever stands in for it. `LinkRow` owns the −4.
- **Light `inkFaint` is `#8F877A` (3.1:1).** It may carry content. Section labels ("still open", "favourites", "recent") are `soft`.
- **The week chart stands on its rule.** Top arcs only, the shortest bar a half-circle on the line, the target line full width, the day letters 44pt-tall links, and nothing beneath the chart that repeats its numbers.
- **Item names are lowercase where they are made** (`aiItemToDraft` via `splitAside`, `oilQuickAdd`, `barcodeItem`); no screen transforms case; parentheticals live in `portion_desc`.
- **Two leaving words.** "cancel" loses nothing; "let it go" loses something and takes two taps. "discard" does not come back.
- **Steppers closed by default, drawn as text when open;** "change" / "keep", never "done" beside "save". Outlined chips exist only in the expanded item editor.
- **Quick adds are two lines at body rhythm**, targets reach 44 through slop, not `minHeight`.
- **The bar's caption slot is always drawn** (a blank line keeps its height) so arming a link never moves the pill.
- **A second path lives in the sentence** (camera-off "describe it", MissSheet "type it"); the bar is one link and one pill.
- **Dark mode** as shot in 10–12: accent `#9DBA88` with `accentInk` label, strokes at 3.1:1, the meal-type rule in ink, hairlines in `#3A3731`.

## 5. The three changes that add the most score per effort

1. **Four one-liners** (shouldFix 3, 4, 5, 8): `TimeLine` to `mono`; day letters to `soft` and the instruction caption deleted; the editor's "save" quiet until dirty; `barLogged = inkFaint`. Each is a word or a line; together they remove the last visible inconsistencies on the editor and the week. Expected: consistency +0.5, craft +0.5, tone +0.25. Not a direction change.

2. **The describe page as a page** (shouldFix 2): one style object (`borderRadius: 0`, `marginHorizontal: -lg`, text on the title's edge, or no fill at all). Expected: journal +0.5. Not a direction change; it is the round-3 intent finished.

3. **One diary row** (shouldFix 1a): `MealCard` becomes a `DiaryRow` with the time as its caption, title column 218pt, one component for Today, past days and Re-log. **This is a direction change**: the left-hand time column, which has been the diary row's signature since round 1, moves under the title. I think it is the right trade; the title is what a diary line is for, and the time as a quiet second line is how Things and One Year write a timestamp. Expected: hierarchy +0.5, craft +0.5, journal +0.25. If the team wants to keep the time column, do 1b and accept that the longest short titles wrap.

Two further direction questions, which I would answer like this:

- **Today's empty lower half** (01, 10): with two meals and a draft, 300pt of paper sits between "still open" and the dock. Do not put a photo strip there; a second visual headline would compete with the figure, and the page is meant to fill as the day does. If anything, one caption line at the end of the day's flow, not pinned: `this week · 1,443 a day`, in `caption` soft, which is the one number the rubric ranks above the day's total and gives the eye somewhere to land without adding a component. I would try it and be willing to delete it.
- **The week's empty lower half** (02, 12): a taller chart (shouldFix 10) and the letters as links solve most of it. The kcal under each letter (shouldFix 4, second half) is the one addition that is content rather than decoration; it does not bring the list back because it says each number once, in the place the chart already points to.

After those, the remaining distance to 9.5 is the product-name case rule, the 48/52 pill, the
"still open" caption face and the targets page: a short round, and the first one in which the
mustFix list would start empty.
