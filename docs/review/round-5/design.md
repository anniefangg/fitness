# Design review · round 5 · food module

Reviewer: design critic (visual, tone, consistency). Inputs: the twelve screenshots in this folder
(01–10 light, 11–12 dark; 390×844, all at 1.2× except 07 at 2×), `docs/QUALITY_BAR.md`,
`docs/review/round-4/design.md` (8.7), `docs/review/round-5-plan.md`, and the source under
`src/theme/tokens.ts`, `src/components`, `src/features/food/components/**` and
`src/app/(app)/food/**`. Pixel figures below are read off the 1.2× shots and divided back to points.

Short version: the direction change landed and it was the right one. `DiaryRow` is one component
for Today, a past day and both Re-log lists; the title is the widest thing on every diary page;
the time is a quiet second line in the place Things and One Year put a timestamp; the week's
instruction is gone and each day's number sits under its letter; the describe page is a page;
the editor body is one mono size; "save" waits until something changed; there is one pill height
and `compactPillH` no longer exists; the logged bars read at 3.1:1; "Pret chicken & avocado
sandwich" is how a person writes it; dark mode is the same notebook at night. Nothing regressed
and the mustFix list is empty again. The bar question was "is it there?" Not quite. Two things
were done to the letter and not to the intent (the Re-log "kcal" caption was moved onto the kcal
column in the comment and onto the thumb slot in the layout; the week's kcal under the letters is
a fourth mono size made by zeroing a label's tracking), one grammar is still split (the "still
open" draft has its photo on the left of the page while the row above it has its photo on the
right), and the written type rule from round 4 ("13 only in bars and docks") is now contradicted
by the row that every page is built from. All of it is a short round. A designer friend would
ask who made it; she would then put her thumb on "kcal" and ask why it is not over the numbers.

## 1. Scores

| # | Dimension | Weight | Score | Why | vs round 4 |
|---|---|---|---|---|---|
| 1 | Tone compliance | 2 | **10** | Both reasons for last round's half point are gone: "tap a day to open it" is deleted (02, 12) and the barcode product arrives as "pret chicken & avocado sandwich" (04). Over-target is still "241 / 200 g" on a full hairline (03); the module's two leaving words hold on every bar; no red, no warning, no streak, no instruction anywhere on twelve screens. I cannot point at a word. | 9.5 → 10 |
| 2 | Journal feel | 2 | **9** | The diary line is now a title with a pencilled time beneath it (01, 03, 04, 11); the describe page is a cursor on paper under a serif title (09); the week is a figure, seven strokes and the day's numbers where the chart points (02, 12). Held back by two photo positions on one page (01, 11: the draft's photo at x = 24, the meal rows' at x = 322), by the week's kcal row reading as a small table in the middle of 280pt of paper, and by the targets page still being four outlined boxes on a module that has otherwise given up boxes. | 8.5 → 9 |
| 3 | Consistency | 1.5 | **9** | One row (`DiaryRow`) for one job on four lists; one pill height (`pillH` 52 on the dock and every bar; `compactPillH` grepped out); one editor mono (`TimeLine` at 14 beside `MealTypeLine` at 14); `barLogged = inkFaint` in both schemes; the brand rule protects a token, not a sentence. Loses points for: the Re-log "kcal" caption set in italic serif on a page whose other headers are mono labels, and placed over the thumb slot rather than the numbers; the week kcal in `label` 12 with `letterSpacing: 0`, a size that exists nowhere in `type`; and the diary caption in `link` 13 in the page body while the round-4 rule, repeated in this round's plan, says 13 is for bars and docks. The rule or the row is wrong; I think the rule is. | 8.5 → 9 |
| 4 | Hierarchy | 1.5 | **9** | On a day the eye goes figure → macros → titles → times → kcal, and every short title in this data set that fits 218pt is one line; the three-line "grilled chicken breast / + 4 more / 1:05 pm" (01, 04) is the honest cost of a 31-character first item and wraps where the NBSP says it should. On the week, figure → strokes → numbers; the average is said once and each day once. The one place the eye still trips is Today's draft: its thumb is the brightest object on the page (11) and it sits on the opposite edge from the thumbs above it. | 8.5 → 9 |
| 5 | Logging speed | 1 | **8.5** | Unchanged on screen. Portions and re-log are one tap; a favourite is one tap with undo. From Today a photo is still four taps (pill, "take a photo", shutter, "log it") because the pill opens a sheet, which is why this dimension has sat at 8.5 for three rounds. A flow note for the UX critic, not a visual one. | 8.5 → 8.5 |
| 6 | One-handed use | 1 | **9** | The dock on every journal page; day columns and 44pt letter blocks; the last link in any line widened to 44 (`lastInRow`, `TimeLine`'s `last`); nothing top-right. The editor's "change" and meal-type line live in the top 40% under a 300pt photo, which is the structural reason this is not a 10. | 9 → 9 |
| 7 | Craft | 1 | **8.5** | A 160pt chart; the shortest bar a half-circle on the rule; one pill; the describe field's `padding: 0` on the title's edge; the thumb slot per list giving every Re-log row the same 60pt height whether or not it has a caption (a happy accident worth writing down); `TimeLine`'s slop computed from `mono.lineHeight`. Still: the "kcal" caption 60pt right of its column; the untracked-label hack on the week; the draft row's own grammar; 06 shot with a web scrollbar in it and 07 at 2× for the second round running. | 8 → 8.5 |

**Weighted overall: (20 + 18 + 13.5 + 13.5 + 8.5 + 9 + 8.5) / 10 = 9.1** (round 4: 8.7; round 3: 8.0; round 2: 7.4; round 1: 5.8)

### Round-5 plan, checked

| Plan item | Landed? | On its merits |
|---|---|---|
| One `DiaryRow` for Today, past days, Re-log | Yes: `DiaryRow.tsx` (title `body` ×2 lines, `caption` in `link` soft, kcal `mono` soft in `kcalColumn` 48, per-list `ThumbSlot`); `DayPage` calls it directly; `MealCard`, `FavouriteRow`, `RecentMealRow` are thin wrappers over it. | 01, 03, 04, 11 read as one page. Title column is 342 − 48 − 44 − 32 = 218pt with a thumb, 278 without; "porridge oats + 2 more" fits (01), "fried eggs + 2 more" fits (03). Done, and done well. |
| NBSP before "more" | Yes: `mealTitleShort` joins `+ N more` with U+00A0. | "grilled chicken breast / + 4 more" (01, 04): the count hangs as its own line, which is the right of the two ways it could wrap. |
| "still open" caption in mono 13 | Yes: `DraftRow` sets `link` soft. | "photo · 5:47 pm" (01) and "photo · 5:48 pm" (11) now share a face with the diary captions. Done; the block's shape is the open question (shouldFix 2). |
| `lowerFirst` protects one leading brand token | Yes: `brandWord` on the rest, the lead kept. | "pret chicken & avocado sandwich" (04). Note the lead is kept as given, so "Pret" survives; the shot shows it lowercase because the fixture was. Fine either way. |
| Dock "today" via `dismissTo`, day↔week `navigate` | Yes: `nav.ts`. | Not a visual item; no `back()` in any dock. |
| Week: letters `soft`, caption deleted, kcal under letters, `chartH` 160 | Yes: `WeekChart` as described; `size.chartH = 160`. | The strokes are now taller than the title block; "1,386 · 1,126 · 2,151 · 1,768 · 785" says each day once. The kcal face is `label` 12 with `letterSpacing: 0` (shouldFix 3). |
| Targets: fields disabled until loaded, save quiet until dirty | Yes: `GoalField disabled={!loaded}`, `kind={changed ? 'primary' : 'quiet'}`. | 05 shows the outlined "save". Done. |
| Editor "save" quiet until dirty, confirm filled | Yes: `canSave = !nothingNamed && (confirm \|\| dirty)`. | 07, 08 outlined "save"; 06 filled "log it". One rule for one control. Done. |
| `TimeLine` mono 14; 13 only in bars/docks | Half: `TimeLine` is `mono` throughout. | The editor is one body mono (06, 07, 08). But `DiaryRow`'s caption and `DraftRow`'s caption are `link` 13 in the page body, so the rule as written is false the moment Today loads. The row is right and the rule needs rewriting (shouldFix 3). |
| Last link in any line ≥ 44 wide | Yes: `lastInRow` in `LinkRow`/`LinkLabel`; `last` in `TimeLine`. | Not visible; correct in code. |
| Describe page is the page | Yes: `padding: 0`, `borderWidth: 0`, `borderRadius: 0`, transparent; italic placeholder while empty. | 09: title, a pencilled example on the title's left edge, paper to the bar. This is what round 3 asked for. Done. |
| One pill height | Yes: `size.pillH` 52 everywhere; `compactPillH` gone. | 01 vs 06: the same pill. Done. |
| `chart.barLogged` light = `inkFaint` | Yes: `#8F877A`. | Bars read on paper (02). Done. |
| Re-log: `LoadingRows`; "kcal" over the kcal column | Half: `LoadingRows` yes. The caption's box is `kcalColumn + thumb + md` wide and right-aligned, so the word sits over the thumb slot. | 04: "kcal" right edge at x ≈ 365, the numbers' right edge at x ≈ 305. The comment says one thing and the layout does the other (shouldFix 1). |

## 2. mustFix

Empty. Nothing on these twelve screens violates a non-negotiable, and nothing stops the module
reading as finished. The items below are ordered by how much they would move the score.

## 3. shouldFix

Format: screen · element · problem · fix.

1. **Re-log (04) · "kcal" caption · sits over the thumb slot, 60pt right of the column it names, and is the only column header in the module, set in a face (italic serif `caption`) that no other header on the page uses.** `DiaryRow`'s own comment says the unit is said once per page and never on the row; on Today it is said by "of 1,900 kcal", on Re-log by nothing, so a header was added. Two fixes, pick one. (a) **Delete it.** Nobody reads "446" beside "post-spin lunch" in a calorie journal and wonders; the number's meaning was established on Today, and the row's accessibility label already says "kcal". The section line becomes "favourites" alone, as "recent" already is. (b) If it stays, put it where the comment says: `width: t.size.kcalColumn` and `marginRight: hasPhotos ? t.size.thumb + t.space.md : 0`, and set it in `label` soft so it is the same voice as "favourites" on the same line. I would do (a).

2. **Today (01, 11) · the "still open" block · the one row on the page that is not a `DiaryRow`: photo on the left at x = 24 while the meal rows' photos are on the right at x = 322, caption and two links stacked beside it, no kcal column.** With one row component now in hand, the draft should be a row in it: `DiaryRow` with `title` "a photo, not written up" (or "a note…", "a barcode…"), `caption` the time, the kcal cell empty, the thumb in the thumb column, `onPress` → finish. "let it go" is already in the editor's bar (and is two taps there, as the rule requires), so the row needs no second link; if the team wants it on Today, it fits in the caption as "5:47 pm · let it go" in the `UndoLine` grammar. The "still open" label stays over the list as a section label. The page then has one grammar top to bottom and one place for photos. This is the item that moves journal and hierarchy together.

3. **Week (02, 12), Today (01), Re-log (04) · the fourth mono size and the rule that contradicts the rows · `WeekChart` sets the day's kcal in `label` 12 with `letterSpacing: 0` (a size and tracking that exist in no `type` entry) because a tracked "2,151" would not sit in a 49pt column; meanwhile `DiaryRow` and `DraftRow` set their captions in `link` 13 in the page body, which the plan's own rule ("13 only in bars/docks") forbids.** The rows are right; the week hack and the rule are wrong. → Rewrite the rule once, beside `type.link` in `tokens.ts`: *mono 14 is a statement in the body ("eaten at 1:05 pm · change", "62 / 120 g", a kcal); mono 13 is a link or a subordinate line (every `LinkLabel`, a diary caption, the still-open caption); label 12 is tracked and never untracked.* Then the week kcal becomes `variant="link" tone="soft"` and the `letterSpacing: 0` override goes ("2,151" at mono 13 is ≈ 39pt, inside the 49pt column). One line of code, one fewer face, and the module's mono sizes are 12 tracked / 13 / 14 with a reason for each.

4. **Week (02, 12) · the lower half · content ends at ≈ 454pt, the dock begins at ≈ 733; 280pt of paper under a chart that is now the right height.** The round-4 instinct still holds: do not bring the list back. But the page now has a reason to end where it ends only if the macro split is the last thing on it, and the split is a 2pt line and one caption. Two honest options. (a) Accept it: it is a weekly page on a phone and the paper is margin. (b) Let the figure block carry one more sentence that only the week can say, in `caption` soft under the split: `most written on saturday · 2,151`, or `protein 23% · carbs 41% · fat 36%` moved down to sit with the chart and the figure's caption extended to "a day, on average · five days written · 1,900 the target". I would try (b)'s first form and be willing to delete it, as round 4 said of Today's. Not a score-mover on its own; listed because the caller asked.

5. **Today (01, 11) · the lower half with two meals and a draft · ≈ 165pt of paper between "finish · let it go" and the dock.** Smaller than round 4 (the taller rows absorbed some) and the page is meant to fill as the day does. If anything goes there it is the one line round 4 proposed, `this week · 1,443 a day`, in `caption` soft at the end of the flow, not pinned. Try it after shouldFix 2, since the draft-as-row shortens the page again.

6. **Targets (05) · four outlined fields · `TextField`'s default is a `paperRaised` box with a 12pt radius and a 1pt stroke; now that the describe page has shed its box, these are the only boxes left in the module.** Low priority and defensible (a numeric field wants an edge), but the journal version is a right-aligned mono number on a `Rule`, with the label at the left and the unit at the right, which is what the row already is minus the box. If touched: `backgroundColor: 'transparent'`, `borderWidth: 0`, a `Rule` under each row, and the four rows breathe at `lg`. The note "days turn over at midnight, chicago time" could then sit in the bar's line slot. Direction question; not needed for 9.5.

7. **Today, Re-log (01, 04, 11) · three-line rows · "grilled chicken breast + 4 more" is 31 characters, ≈ 226pt at serif 17, so it wraps even at 218 and the row is 84pt under a 60pt row.** This is a data fact, not a layout fault, and the NBSP makes the wrap read as intended. Nothing to do unless `mealTitleShort` wants a rule for first names over ~22 characters (drop the count onto the caption: "grilled chicken breast" / "1:05 pm · 5 things"). I would not do it this round; note it so nobody "fixes" it with an ellipsis.

8. **Review loop · 07 at 2× again (round-4 shouldFix 13), 06 with a 4px web scrollbar down its right edge.** Not the product, but in this folder 06/07 look like two apps and the scrollbar reads as a stroke. Shoot one scale, hide the scrollbar (`showsVerticalScrollIndicator={false}` on web only, or crop).

9. **Describe (09) · quiet pill label · "write it down" in `inkFaint` on an outlined pill is 3.1:1 and the longest disabled label in the module (the pill is ≈ 210pt wide against "save" at 160).** Acceptable; if the team ever shortens it, "write it" matches "log it" and the pill returns to `pillMinW`. Cosmetic.

## 4. Do not regress

Everything in round 4 §4 still holds (per-list thumb slot, `mealTitleShort` on diary rows, one dot,
light `inkFaint` 3.1:1, the week standing on its rule, lowercase at the source, two leaving words,
steppers closed, quick adds at body rhythm, the bar's caption slot always drawn, a second path in
the sentence, dark mode as shot). New this round:

- **One diary row.** `DiaryRow` is the only row on Today, a past day and both Re-log lists: `body` title up to two lines, a `link`-face caption beneath (time / day label / nothing), `mono` kcal right-aligned in `size.kcalColumn`, then the per-list thumb. No time column comes back. `MealCard`, `FavouriteRow`, `RecentMealRow` wrap it and add nothing visual.
- **The count never orphans.** `mealTitleShort` joins `+ N more` with NBSPs; a long title wraps as "name / + N more".
- **One pill height.** `size.pillH` 52 on the dock and every `EntryBar`; `compactPillH` does not exist. `DOCK_HEIGHT = pillH + DOCK_LIFT`.
- **Save is quiet until dirty** in edit mode and on Targets; confirm mode's "log it" is always filled. `kind={canSave ? 'primary' : 'quiet'}`, never a faded slab.
- **The editor body is mono 14.** `TimeLine`, `MealTypeLine`, the macro line, portions, quick adds, totals. `link` 13 is for `LinkLabel`s and captions (see shouldFix 3 for the rule to write down).
- **The describe page is the page.** `TextField` with `padding: 0`, no stroke, no radius, no raised fill; placeholder in the note face while empty; text on the title's left edge.
- **The week says each number once.** No instruction caption; letters `soft`, today's in ink; the day's kcal under its letter, blank when nothing was written; `chartH` 160; `barLogged = inkFaint` in both schemes.
- **The brand rule protects a token.** `lowerFirst` keeps the leading word and any word with an internal capital; everything else is lowercased.
- **Navigation words mean what they say.** "today" is `dismissTo('/food')`; day ↔ week is `navigate`.
- **Re-log rows are one height.** With a thumb slot reserved, every row is 60pt whether or not it has a caption. If the slot is ever dropped from a list, give the row a `minHeight` that keeps this.

## 5. Verdict

Not at the bar, but closer than the number suggests: 9.1 with an empty mustFix list, and the three
things holding it under 9.5 are each a few lines. The direction change was the round's risk and it
paid: the diary page now has the hierarchy a diary page should have, and the module has one row
component instead of three. What is left is the kind of thing a second pair of eyes finds on a
finished object, not design work.

The smallest set that gets there, in order:

1. **Re-log "kcal"** (shouldFix 1): delete it, or put it over the numbers in `label`. Ten minutes. Consistency +0.25, craft +0.25.
2. **The draft as a `DiaryRow`** (shouldFix 2): "a photo, not written up" over its time, thumb in the thumb column, tap to finish. An hour. Journal +0.5, hierarchy +0.5.
3. **One mono rule, written down, and the week kcal in `link` 13** (shouldFix 3): one line of code and one comment. Consistency +0.25, craft +0.25.

With those three I would score tone 10, journal 9.5, consistency 9.5, hierarchy 9.5, craft 9, and
the overall lands at 9.4–9.5 depending on whether the UX critic moves logging speed. That
dimension is the real ceiling on the visual score: it has sat at 8.5 since round 2 because the
pill opens a sheet and a photo is four taps from Today. If the team wants the number safely over,
the one flow change is the pill going straight to the camera with the other four ways on a
long-press or behind a quiet "other ways" link in the sheet's place; that is a UX decision and I
only note that it is the last thing between this module and both critics agreeing.
