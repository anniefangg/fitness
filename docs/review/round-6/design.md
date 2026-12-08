# Design review · round 6 · food module

Reviewer: design critic (visual, tone, consistency). Inputs: the eleven screenshots in this folder
(01–04 and 11 new this round; 05–10 carried from round 5 unchanged; all 390×844 light at 1.2×
except 07 at 2×), `docs/QUALITY_BAR.md`, `docs/review/round-5/design.md` (9.1),
`docs/review/round-6-plan.md`, and the source under `src/theme/tokens.ts`, `src/components`,
`src/features/food/components/**` and `src/app/(app)/food/**`, including the round-6 diff
(`3833633`). Pixel figures below are read off the 1.2× shots and divided back to points.

Short version: the three things round 5 said were "each a few lines" are done, and done to the
intent this time, not the letter. The Re-log "kcal" caption is gone and the row's own comment now
says why. The still-open draft is a `DiaryRow` ("a photo, not written up yet" over its time, an
empty kcal cell of the column's width, its thumb in the thumb column), so Today is one grammar top
to bottom and photos have one edge. The mono rule is written beside `type.link` and the week's kcal
obeys it; `letterSpacing: 0` no longer exists in `src`. Beyond the list, the pill now photographs
(one tap from Today to the shutter, three in-app taps to a confirmed meal), the sheet has become
"other ways" behind a long press and a dock word, and the week's strokes have moved down into the
thumb's reach. Nothing regressed; mustFix is empty for the third round. The one thing I would
change before anyone sees it is the week page's middle: anchoring the chart low was right for the
thumb, but the room between the figure and the strokes is now whatever the screen leaves over,
and at 844pt that is 281pt of paper with the headline on one shore and the chart on the other. A
designer friend would ask who made it; she would then scroll the week and ask whether that gap is
on purpose. It is, but it is not measured, and it should be.

## 1. Scores

| # | Dimension | Weight | Score | Why | vs round 5 |
|---|---|---|---|---|---|
| 1 | Tone compliance | 2 | **10** | Nothing new says anything it shouldn't. "a photo, not written up yet" is a state, not a nudge; "other ways" is a door; "this week · 1,443 a day" is a fact. Over-target on 04 is still "241 / 200 g" on a full hairline, "2,151" in the same ink as "785". Eleven screens, no red, no warning, no streak, no instruction, no column header telling you what a number is. | 10 → 10 |
| 2 | Journal feel | 2 | **9.5** | Today (01) is now one column of paper: date, title, figure, three hairlines, two meals, a section label, one more row in the same voice, one quiet sentence about the week, then the dock. Photos sit on one edge (x = 322 for every thumb, the draft's included). The week (02) ends on its strokes and its split, which is where a page about days should end. Held from 10 by the week's middle (the figure's caption at y ≈ 171, the tallest bar's top at ≈ 452: 281pt of nothing between a number and the strokes that explain it) and by Targets (05) still being four outlined boxes on a module that otherwise owns no boxes. | 9 → 9.5 |
| 3 | Consistency | 1.5 | **9.5** | The mono rule is written where the token is (`tokens.ts`, beside `type.link`) and it is true on every screen: `mono` 14 for statements (the editor body, the row's kcal), `link` 13 for links and subordinate lines (dock, bar, diary captions, the week's kcal under its letter, the week line on Today), `label` 12 tracked for labels and nothing else. `grep letterSpacing: 0` finds nothing. One `DiaryRow` carries meals, drafts, favourites and recents; `kcal: null` draws the empty cell at `size.kcalColumn` so the draft's thumb lines up with the meals' (01). `LoadingRows` is shared from `EmptyDay`. What keeps it off 10: the sheet's door is "recent & favourites" (11) and the page it opens is titled "log it again" (03), the one place in the module where a door and its room have different names; the Today dock mixes two destinations and one action ("week · other ways") where every other dock is destinations only, defensible but worth knowing; and the dock's overflow edge is a `Rule` inset 24pt while `EntryBar`'s edge is a full-bleed `borderTop` (not visible in any shot, both are correct hairlines, but they are two drawings of the same idea). | 9 → 9.5 |
| 4 | Hierarchy | 1.5 | **9.25** | On Today the eye goes figure → macros → titles → times → kcal, and the brightest object on the page (the draft's dark thumb, 01) now sits in the thumb column under the other thumbs instead of on the opposite edge; the draft reads as the last entry, which it is. On the week, figure → (a long fall) → strokes → numbers. The order is right; the proximity is not: the caption "a day, on average · five days written" and the seven strokes it summarises are 281pt apart, and the letters land at ≈ 73% of the screen against the plan's own 60–70%. The relationship between the figure and the chart is looser than it was at the top of the page; the thumb gained, the eye paid. | 9 → 9.25 |
| 5 | Logging speed | 1 | **9.5** | The dimension that sat at 8.5 for four rounds moves. `LogButton.onPress` → `/food/log?mode=camera` → `takePhoto()` on mount; the sheet is `onLongPress` and the dock's "other ways" (`LogButton.tsx`, `DayPage.tsx`). Photo → confirmed meal is pill · shutter · "log it": three in-app taps, which is the rubric's number. Portions and re-log are still one tap; a favourite one tap with undo. Not 10 because the iOS camera adds its own "use photo" touch (four physical touches, three of ours), and because the long press is discoverable only through the dock word and an accessibility hint; "other ways" in the dock is the right answer to that, so this is a note, not a fix. | 8.5 → 9.5 |
| 6 | One-handed use | 1 | **9.5** | The week's primary targets (the letter blocks, 44pt tall, the real navigation) have moved from ≈ 45% of the screen to ≈ 73%, inside the bottom 40%; the dock on every journal page; "other ways" and the pill in the thumb's arc; the draft is opened by tapping its row where it sits. The editor's "change" and meal-type line still live in the top 40% under a 300pt photo (07), which is the structural reason this is not a 10 and is unchanged this round. | 9 → 9.5 |
| 7 | Craft | 1 | **9** | The empty kcal cell keeps the column (`<View style={{ width: kcalColumn }} />`); the dock draws its edge only while the page scrolls under it (`overflows`), so a short page has no stroke but the tab bar; the chart block's `minHeight` falls back to its own height on a short screen; the week line is a 44pt `Pressable` with `alignSelf: 'flex-start'` so the hit area is the text, not the row; `accessibilityElementsHidden` on the tall columns so a day is one stop; `goToday` everywhere. Still: the week's gap is a remainder, not a measure (no ceiling: on a 932pt phone it grows to ≈ 370pt), which is the difference between anchoring and leaving over; 07 is at 2× for the third round running and 06 still has a 4px web scrollbar down its right edge (06, x ≈ 462); and on Today the section `Rule` above "still open" sits ≈ 40pt under the last meal while the list's own rules sit 8pt under theirs, so the last meal's divider looks like it slipped (it reads as a section break once you know, but it is the one rule on the page that is not where the others are). | 8.5 → 9 |

**Weighted overall: (20 + 19 + 14.25 + 13.875 + 9.5 + 9.5 + 9) / 10 = 95.125 / 10 = 9.5**
(round 5: 9.1; round 4: 8.7; round 3: 8.0; round 2: 7.4; round 1: 5.8)

### Round-6 plan, checked

| Plan item | Landed? | On its merits |
|---|---|---|
| The pill photographs; long press → sheet; dock `[week · targets · other ways]`; "other ways" opens the sheet | Yes, with one honest deviation: the dock is `week · other ways` and "targets" moved to the week page's dock (`DayPage.tsx`: "three links do not fit beside the pill at 390pt"). | Right call. 342pt of row less a 160pt pill and a 16pt gap leaves 166pt; "week · targets · other ways" is ≈ 25 characters of mono 13 plus padding and does not fit. Targets is a setting you touch twice a year; two taps from Today (week → targets) is the correct distance for it. The sheet (11) has four rows and no "take a photo", as it should: the camera is the pill. |
| Re-log "kcal" caption deleted | Yes: `relog.tsx` comment "No unit over the column". | 03: "favourites" alone, as "recent" was. The numbers need no header and never did. Done. |
| "still open" draft is a `DiaryRow` | Yes: `draftTitle` ("a photo / barcode / note, not written up yet"), `caption` = time, `kcal={null}`, thumb in the slot, drafts counted in `hasPhotos`, `accessibilityHint="opens it to finish"`. "let it go" dropped from Today. | 01: one grammar, one photo edge, the draft's thumb under the meals'. "a photo, not written up yet" is 27 characters ≈ 190pt at serif 17, inside the 218pt column, so it holds one line. This is the item round 5 said would move journal and hierarchy together, and it did. |
| Mono rule beside `type.link`; week kcal → `link` soft, no override | Yes: the comment in `tokens.ts` names three sizes and a reason each; `WeekChart` sets the day's kcal in `variant="link" tone="soft"`. | 02: "1,386 · 1,126 · 2,151 · 1,768 · 785" in the same face as the captions on Today. Three mono sizes with a reason each, and the rule is true the moment Today loads. Done. |
| Week: chart block anchored low, min gap from the headline, letters at 60–70% | Half: anchored, yes (`chartBlock: justifyContent 'flex-end'`, `minHeight: available`); the letters land at ≈ 73%; the "min gap" is `pad` (24pt) with no maximum. | The thumb reaches the letters now. The cost is a 281pt gap that is simply what 844 leaves after the headline, the chart and the dock, and that grows with the screen. See shouldFix 1. |
| Today: `this week · 1,443 a day` after the list, tappable → week, hidden when nothing is written | Yes: `WeekLine`, `link` soft with a faint dot, `goWeek`, 44pt tall. | 01: it sits at y ≈ 625 with ≈ 100pt of paper under it before the dock. The plan said `caption`; the code chose `link`, and the code is right by the rule the same round wrote (it is a link). It is also a second door to the week 120pt above the dock's "week", which is fine: one is a fact that happens to open, the other is navigation. |
| UX leftovers: VoiceOver duplicates, favourites `LoadingRows`, dock edge only on overflow, `goToday` | Yes, all four; `grep dismissTo` outside `nav.ts` finds nothing. | Not visual items; correct in code. The dock edge is unverifiable from these shots (no journal page overflows); see consistency note on the two edge drawings. |

## 2. mustFix

Empty. Nothing on these eleven screens violates a non-negotiable, and nothing stops the module
reading as finished.

## 3. shouldFix

Format: screen · element · problem · fix. Ordered by how much each would move the score.

1. **Week (02) · the room between the headline and the chart · 281pt of paper at 844, more on a taller phone, because `chartBlock.minHeight = available` has no ceiling.** Anchoring the strokes low was right; leaving the gap to the screen was not, and this is the one place a designer friend would stop. Two fixes, pick one. (a) **Cap the gap.** Give the chart block `minHeight: Math.min(available, chartNeed + t.space.xxl * 2)` where `chartNeed` is its measured height, so the strokes sit at most ≈ 96pt under the headline's caption and the page's remaining paper goes under the split, where it reads as margin; the letters then land nearer 60% than 73%. (b) **Move the figure down with the chart.** Keep the eyebrow and "this week" at the top; put the figure and its caption inside the chart block, directly above the strokes (gap `lg`), so the number headlines the thing it summarises and the page becomes title / paper / figure-over-strokes / split / dock, which is the One Year shape the plan was reaching for. (b) is the better page; (a) is ten minutes. Either way the gap becomes a measure. Journal +0.25, hierarchy +0.25, craft +0.25.

2. **Review loop · 07 at 2× for the third round (round-4 shouldFix 13, round-5 shouldFix 8); 06 with a 4px web scrollbar at its right edge (x ≈ 462, y ≈ 480–750).** Not the product, but the folder is the deliverable the critics see, and 06/07 still look like two apps side by side. Shoot one scale; `showsVerticalScrollIndicator={false}` on web, or crop. Craft +0.25 the first time the folder is clean.

3. **Sheet (11) → Re-log (03) · the door is "recent & favourites", the page is "log it again".** Every other door in the module opens a page that says the same thing ("describe it" → "describe it", "scan a barcode" → the scanner, "targets" → "targets"). Rename the row "log it again" (it is also the better promise: what you will do, not what is in there). One string. Consistency +0.25.

4. **Today (01) · the `Rule` above "still open" · it is the only divider on the page that is not 8pt under a row.** The last meal's rule is missing (the list draws rules between rows, not after the last) and the section's rule arrives 40pt later, so the eye reads the last meal as "the one with the dropped line". Two honest options: (a) drop the section's `Rule` and let the "still open" label and the 32pt gap do the separating, as "favourites" and "recent" do on 03 with no rule between them; or (b) keep the rule and pull it to 8pt under the last meal (`marginTop: -(t.space.xl - t.space.sm)` on the drafts block, or draw the list's trailing rule only when drafts follow). I would do (a): 03 already proves a tracked label is enough of a section break in this module. Craft +0.25.

5. **Today dock (01) · "week · other ways" · a destination and an action in one row of navigation words.** It is honest and it is the discoverability path for the long press, so I would not change it; I note it because the dock's own doc comment calls its links "the page's quiet navigation" and one of them now lifts a sheet. If it ever bothers anyone, "more ways" reads slightly more like a place. No score attached.

6. **Dock and `EntryBar` · two drawings of one edge · the dock's `edge` is a `Rule` inset `space.lg` on each side; `EntryBar`'s is a full-bleed `borderTopWidth: hairlineWidth` in `line`.** Both correct hairlines, both only seen above a bar. The dock's inset matches the row rules it will cut; the bar's full bleed matches the tab bar's top edge. Pick one (I would inset the bar's too, since it sits on paper and cuts rows on 03, 06, 07) so the module has one answer to "what does a bar's top edge look like". Not visible in any shot this round; verify when a journal page overflows. Consistency +0.25 only when it is visibly inconsistent.

7. **Targets (05) · four outlined fields · unchanged from round 5 shouldFix 6.** Still the only boxes in the module and still defensible (a numeric field wants an edge). The journal version is a right-aligned mono number on a `Rule` with label left and unit right. Direction question; not needed for the bar.

8. **Week (02) · the blank "t" columns · a day with nothing written is its letter alone, with a one-space `link` line under it to keep the row's height.** Correct and quiet. Noted only so nobody "fixes" the blank with a dash or a zero; the rule is "the week says each number once, and nothing for nothing".

## 4. Do not regress

Everything in round 5 §4 still holds (one diary row, the count never orphans, one pill height, save
quiet until dirty, the editor body is mono 14, the describe page is the page, the week says each
number once, the brand rule protects a token, navigation words mean what they say, Re-log rows are
one height) and round 4 §4 before it. New this round:

- **The pill photographs.** `LogButton.onPress` goes to `/food/log?mode=camera` and nothing is asked first; the sheet is reached by `onLongPress` and by the dock's "other ways", never by a plain tap. The sheet has four rows and no camera row. The accessibility hint says both ("opens the camera. long press for other ways").
- **The draft is a `DiaryRow`.** Title `a photo | barcode | note, not written up yet`, caption the time, `kcal={null}` drawing an empty cell of `size.kcalColumn`, thumb in the list's thumb slot (drafts count toward `hasPhotos`), tap opens the editor. No photo on the left of the page, no second grammar, no "let it go" on Today: it waits in the editor's bar, two taps as the rule requires.
- **The mono rule is written and true.** `mono` 14 = a statement; `link` 13 = a link or a subordinate line (every `LinkLabel`, a diary caption, the week's kcal, Today's week line); `label` 12 = tracked, never `letterSpacing: 0`. A number that will not fit at 12 tracked is set in `link`, not in an untracked label. `grep "letterSpacing: 0" src` returns nothing.
- **No column header over a number.** Re-log's lists are "favourites" and "recent" alone. The unit is said once per page ("of 1,900 kcal") or not at all.
- **The week stands at the foot.** The chart block is anchored to the bottom of the room above the dock (`justifyContent: 'flex-end'`), the letters are in the thumb's reach, and there is no list and no extra sentence under the split. When shouldFix 1 lands, the gap above it becomes a measure; the anchoring stays.
- **Today ends with the week, once.** `this week · N a day` in `link` soft, 44pt tall, hit area on the text, hidden when `loggedDays === 0`. One line, not a block, not pinned.
- **"targets" lives on the week page.** Today's dock is `week · other ways` and the pill; the week's is `today · targets`; a past day's is `today · week`. Three links do not fit beside the pill at 390 and nothing should be shrunk to make them.
- **The dock draws its edge only when the page scrolls under it.** `edge={overflows}`; a page that fits has no stroke but the tab bar.
- **A day is one VoiceOver stop on the week.** The tall columns are `accessibilityElementsHidden`; the letter blocks are the buttons.

## 5. Verdict

At the bar: 9.5 with an empty mustFix list, and nothing on these screens that a second pair of
eyes would call unfinished. The round did what round 5 asked and one thing more, and the one
thing more (the pill photographing) was the real ceiling on this module's score for four rounds.
Round 5 said "with those three I would score tone 10, journal 9.5, consistency 9.5, hierarchy 9.5,
craft 9"; the only place I came in under that is hierarchy, by a quarter, for the week's middle,
which is a new choice this round and not a leftover.

What separates this from a 9.5 nobody has to squint at is one item, with two small ones behind it:

1. **Measure the week's gap** (shouldFix 1): cap it, or put the figure down with the strokes. Ten minutes for (a), an hour for (b). This is the only thing on eleven screens I would not ship as-is, and it is a judgement about a margin, not about the design.
2. **Shoot the folder at one scale with no scrollbar** (shouldFix 2). The next reviewer should not be the third to write this.
3. **"log it again" on the sheet** (shouldFix 3). One string.

With those the visual score sits at 9.6–9.7 and has nowhere obvious left to go except the targets
page, which is a direction question the team can take or leave. If the UX critic holds at or
above 9.5 this round, both critics agree, and by `QUALITY_BAR.md` the module is done.
