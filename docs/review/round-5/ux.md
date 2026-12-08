# Round 5 · UX review (flows, taps, reach, states)

Reviewed from the twelve screenshots in this folder (390×844 @1.2, so y% below is from the 1013px frame; 07 is a taller capture at 2×; two dark) plus `src/app/(app)/food/**`, `src/features/food/components/**` (incl. `nav.ts`, `DiaryRow.tsx`), `src/components/{EntryBar,LinkRow,LinkLabel,Button,Tabs}.tsx` and `src/features/food/store.ts`. The browser was not available to this reviewer: tap counts and hit areas are traced from code and measured off the screenshots, not driven. Runtime behaviour I could not observe (keyboard on device, Android resize) stays marked **verify**.

Round 4 was 9.4 with one mustFix (the dock's "today" was `router.back()`). It is closed properly: `nav.ts` is the one place the journal pages navigate from, "today" is `dismissTo('/food')` with a `navigate` fallback, and day ↔ week go through `navigate`, so the stack no longer grows per tap and journey (e) ends on Today when it says it will. Of the round-4 shouldFix list, nine of the thirteen land as the plan described; the one that does not is the re-log "kcal" caption, which the code now sizes for the kcal column but still right-aligns to the page edge (04 shows it over the thumb slot, exactly where it was). The `DiaryRow` consolidation is clean: one row, one label rule, one hit height, no regression I can find in reach or states. What remains is reach on the week page (its targets rose from 39% to 45%, not to the bottom 40%), the week's doubled VoiceOver stops, a flash of empty copy under "favourites" before the store has loaded, and the carried items (dock edge, favourites reach, inline sentence links).

## 1. Scores

| # | Dimension | Weight | R4 | R5 | Δ | Why |
|---|---|---|---|---|---|---|
| 1 | Tone compliance | 2 | 9.5 | 9.75 | +0.25 | Every visible string is still the journal's; nothing fails the no-shame rules (over-target on 03, 2,151 of 1,900, is a plain fact; the week's bars never change above the target line). The one thing that held round 4 back, the week's columns announcing raw ISO dates, is closed: `dayLabel` reads "saturday 5 december, 2,151 kcal". The quarter held is the week's VoiceOver walk: each day is two stops with the same label (column button + letter link), which is a stutter in a voice that is otherwise quiet. |
| 2 | Journal feel | 2 | 9.5 | 9.5 | 0 | Time as a caption under the title is the right call: 01 and 03 read title → time → kcal in one glance, and "+ 2 more" never orphans (NBSP in `mealTitleShort`, confirmed on 01, 03, 04). The describe page is now bare paper with an italic example (09). Held by the week's lower half (02: nothing between 55% and the dock) and the dock still cutting scrolled rows with no edge. |
| 3 | Consistency | 1.5 | 9.5 | 9.5 | 0 | One `DiaryRow` on three lists, one link face, one nav module, one pill height (`compactPillH` gone), one disabled-primary rule ("save" quiet until dirty on targets and in edit mode, 05/07/08). Held by the "kcal" caption on re-log sitting over the thumb slot while the figures sit in the kcal column (04), and two `LoadingRows` (the shared one in `EmptyDay` with a caption line, a private one in `relog.tsx` without) for the same moment. |
| 4 | Hierarchy | 1.5 | 9.5 | 9.75 | +0.25 | Day total > macros > rows holds with a wider title column (~218pt) and a quieter kcal. Week: figure > chart > letters-with-kcal > split, and the kcal under each letter means the eye can read a day without opening it. The quarter is the empty lower half of 02 and the missing "last week" door (the 14-day window is loaded, but only seven days are reachable from anywhere). |
| 5 | Logging speed | 1 | 9.5 | 9.5 | 0 | Unchanged counts: photo → confirmed with one ½ correction is 2 taps after the shutter; re-log and barcode are one tap on their pages; kcal target is 3; yesterday's time is 6 (closed steppers, the lead's call). Favourites remain the third row of the sheet. |
| 6 | One-handed use | 1 | 9 | 9.25 | +0.25 | "+1h", "change"/"keep" and the last link of every `LinkRow` are now at least 44 wide (`lastInRow` / `last`). The week's letters moved from 39% to ~45% with the taller chart and the kcal line, and both the column (160pt tall) and the 44pt letter block open the day; but that is still the top half, journey (e)'s second tap is still above the midline, and favourites still sit at 17–38%. The inline sentence links ("describe it", "settings", "type it") are unchanged at ~25pt tall, by the round-4 decision. |
| 7 | Craft | 1 | 9 | 9.5 | +0.5 | The round-4 races and gaps are closed in code: `mounted` ref after `await analyze` in describe; targets disabled and breathing until `loaded`, "save" gated on `loaded && changed && valid`; `LoadingRows` under "recent"; the missing-meal page is an `EntryPage` with a bar; `initialItems`/`updatedAt` memo still correct; `relog` and the `DraftRow` still say so when they fail. Left: the re-log caption (above), "nothing saved yet…" flashing under "favourites" on a cold open before `loaded`, the week's doubled a11y stops, the dock with no edge, and two places that call `router.dismissTo('/food')` directly instead of `goToday` (no fallback). |

**Weighted overall: 9.56 / 10** ((9.75·2 + 9.5·2 + 9.5·1.5 + 9.75·1.5 + 9.5 + 9.25 + 9.5) / 10 = 9.5625). **Δ vs round 4: +0.16.**

`mustFix: []`. Nothing in the module violates a non-negotiable, traps the user, or sends a primary link somewhere other than where it says.

## 2. Fixes

### mustFix

None.

### shouldFix (by impact)

1. **Re-log · "kcal" caption · still over the thumb slot (04).** `relog.tsx` gives the caption `width: kcalColumn + (hasPhotos ? thumb + md : 0)` with `textAlign: 'right'`, but the box's right edge is the page edge, so the word lands at x≈440 while the figures end at x≈366. Round-4 shouldFix 6 is therefore still open even though the plan lists it as done. Fix: `width: t.size.kcalColumn, marginRight: hasPhotos ? t.size.thumb + t.space.md : 0` (text still right-aligned), or render the caption through the same row geometry as `DiaryRow`.

2. **Week · reach · letters at ~45%, lower half empty (02, 12).** Chart columns span 24–42% (160pt), the letter + kcal blocks sit at 43–48%; the page shows nothing from 55% to the dock. The targets are good (49pt wide, 160 / 44 tall, labelled "saturday 5 december, 2,151 kcal") and discoverable without the deleted caption, since the kcal under a letter reads as a row. But the rubric's "primary actions in the bottom 40%" is still not met for the week's one job, and journey (e)'s second tap is above the thumb. Fix one of: anchor the chart block to the foot of the scroll (`justifyContent: 'flex-end'` on a flex-1 container above the dock) so letters land at ~70%; or a quiet `LinkRow` of the seven short dates under the split. Either also gives the page a bottom half.

3. **Week · VoiceOver · two stops per day with the same label.** The absolute overlay of column `Pressable`s (`accessibilityRole="button"`) and the letter `Pressable`s (`accessibilityRole="link"`) both carry `dayLabel(d)`, so a screen-reader walk is 14 identical-sounding stops for 7 days. Fix: `importantForAccessibility="no-hide-descendants"` + `accessibilityElementsHidden` on the column overlay (sighted users keep the tall target; the letter row is the one a11y path), and `accessibilityRole="button"` on the letters (they navigate, matching `DiaryRow`).

4. **Re-log · favourites · "nothing saved yet…" flashes before the store has loaded.** `saved` is `[]` until `load()` returns and the empty copy is guarded only by `saved.length === 0`, so on a cold open the section says there are no favourites and then fills in. "recent" got `LoadingRows` this round; favourites did not. Fix: `!loaded ? <LoadingRows /> : saved.length === 0 ? <Text>…` under "favourites" as well, and import the shared `LoadingRows` from `EmptyDay` instead of the private copy in `relog.tsx` (shouldFix 7).

5. **Today / week / past day · dock has no edge.** Carried from rounds 3 and 4. `Dock` is plain paper; a list longer than the viewport (03 is close) scrolls under it and the last visible row is cut mid-glyph. A hairline `Rule` or a 16pt paper fade above `DOCK_HEIGHT` closes it.

6. **Re-log · favourites at 17–38%.** Deferred by the lead since round 3; still the biggest reach win left for the one-tap path. Not a mark against this round.

7. **Re-log · private `LoadingRows`.** `relog.tsx` defines its own two-line skeleton (no caption line) while `EmptyDay` exports the shared one shaped like a `DiaryRow` (title, caption, kcal block). Same moment, two shapes; one import fixes it.

8. **Results / editor · missing-meal page · `router.dismissTo('/food')` called directly.** Both `log/[mealId].tsx` and `meal/[id].tsx` bypass `goToday`, so they have no `navigate` fallback and would diverge if the home route ever moved. One-line swap each.

9. **Re-log · favourite long-press · row grows under the finger.** Arming a favourite sets `caption="tap again to remove it from favourites"`, which adds an 18pt line to a row that had none, so the row below shifts while the finger is still down. Minor; either reserve the caption line on favourites when any row can arm, or put the arming phrase in the bar's `line` slot like the editor does.

10. **Inline sentence links · ~25pt tall (10, failed-photo pages, miss sheet).** Unchanged by the round-4 decision; the other way to each destination is two taps away. Recorded for the audit, not pressed.

11. **Re-log / barcode · meal type and time guessed from the clock, no "eaten at" line in the undo state.** Round-2 shouldFix 6, still open. One tap on "edit first" / the meal's page fixes it after the fact.

12. **Verify on device (carried).** Android keyboard on `EntryPage`/`goals`/`MealEditor` with `behavior={undefined}`; the `ProductSheet` `KeyboardAvoidingView` on an absolutely positioned sheet; tapping the active tab (`navigateToTab` on a focused nested stack); `router.replace('/food')` from the results page after "log it" (the stack already holds `index`, so confirm expo-router 58 collapses to one Today rather than two).

### No-shame string audit

Every visible string was read against the rules (no red, no warnings, no "over", no good/bad, no streaks, no counting what is missing). None fail. New this round and fine: the DraftRow caption in mono ("photo · 5:47 pm"), "nothing saved yet. any meal can be kept as a favourite from its page.", "the first meal you log will show up here.", "fetching the page" / "fetching recent meals" (a11y only), "nudge the time", "later by 60 minutes" / "earlier by 5 minutes" (a11y), the week's spoken "saturday 5 december, 2,151 kcal", "this meal isn’t in your journal". `danger` still has no call site in the module. `lowerFirst` now keeps a brand token ("pret chicken & avocado sandwich" on 04 is lowercased because the seed stores it that way; the function would keep "Pret" from a barcode). Nothing says the user did anything wrong.

### Target and placement audit (44pt; bottom 40% = y ≥ 60% of the frame)

| Screen | Element | Size | y | OK? |
|---|---|---|---|---|
| Today | week · targets (dock) | 44 tall, ≥ 44 wide (last), slop 8 | 88% | yes |
| Today | + log a meal | 52 × ≥ 160 | 88% | yes |
| Today | diary rows | 59 (1-line) / 84 (2-line), full width | 36–50% | fine (secondary) |
| Today | finish · tap-again (DraftRow) | 44 tall, touch, 0 overlap | 65% | yes |
| Log sheet | five rows | 52 | 62–90% | yes |
| Past day | today · week (dock) | 44, "week" ≥ 44 wide | 88% | yes; destinations now right |
| Week | chart columns | 160 × 49 | 24–42% | size yes; reach shouldFix 2 |
| Week | day letter + kcal | ≥ 44 × 49 | 43–48% | size yes; reach shouldFix 2 |
| Week | today · targets (dock) | 44 | 88% | yes |
| Targets | fields | 48, disabled until loaded | 16–41% | fine (keyboard lifts the bar) |
| Targets | cancel / save | 44 / 52 | 95% | yes; save quiet until dirty |
| Re-log | favourites rows | 44–61 | 16–31% | reach fails for the one-tap path (deferred) |
| Re-log | recent rows | 59–84 | 42–88% | yes |
| Re-log | logged · undo (bar line) | 44 tall, ~39 wide | ~91% | yes (not in a `LinkRow`, so no `lastInRow`; 39 is defensible) |
| Re-log | cancel / done | 44 / 52 | 95% | yes |
| Results | eaten at · change / keep | 44 (slop 12) × ≥ 44 | 36% | fine (secondary) |
| Results | −1h · −5 · +5 · +1h (open) | 44 × ~52 / ~44 / ~44 / **≥ 44** | ~40% | yes (round-4 shouldFix 2 closed) |
| Results | breakfast · lunch · dinner · snack | 44 tall, word-wide | 40% | yes |
| Results | inline ½ · 1 · 2 | 44 × 36, 0 overlap | 52 / 62 / 72 / 82% | yes |
| Results | quick-add phrases · + something else | 44 (20 + slop), ≥ 70 wide | 66–69% | yes |
| Results | save as favourite · delete this meal | 44, touch | 78% | yes |
| Results | let it go / log it · cancel / save | 44 / 52 | 95% | yes; caption line constant, pill never moves |
| Text | field | the page: title → bar | 10–87% | yes (autofocus; placeholder is the only cue with the keyboard down) |
| Text | cancel / write it down | 44 / 52 | 95% | yes |
| Camera denied | "settings" in sentence | 25 tall | 12% | below 44 (shouldFix 10) |
| Scan denied | "describe it" in sentence | 25 tall | 14% | below 44 (shouldFix 10) |
| Scan denied | cancel / allow the camera | 44 / 52 | 95% | yes |
| Scan | × close | 44 + slop 8 | top | ok (cancel also at bottom) |
| Scan (product) | grams field · 50/100/150/200 chips | 44 | sheet | yes; keyboard dismissed on chip |
| Scan (product) | edit first / add to today | 44 / 52 | sheet foot | yes; sheet lifts, "done" accessory (**verify**) |
| Tab bar | garden / food | 56 | 97% | yes |

`DiaryRow` geometry: `minHeight: size.row`, `paddingVertical: space.sm`, body 25 + caption 18 → 59pt for a one-line title, 84 for two; favourites with no caption 41 → clamped to 44. The whole row is the `Pressable` (no inner hit zones), the kcal is `width: kcalColumn` and `flexShrink: 0`, the thumb slot is per list. The caption is `variant="link"` (mono 13) in `inkSoft` (#6B645A on #F4EFE6 ≈ 5.1:1; dark #ABA396 on #1C1B19 ≈ 7:1), so the smallest text on the page passes AA. The default a11y label is "title, caption, N kcal"; `FavouriteRow` overrides it with "log X again" / "tap again to remove X" and a "long press to remove" hint; `RecentMealRow` overrides with "log X again" (drops the day and kcal, which the sighted row shows; a `${title}, ${dayLabel}, ${kcal} kcal` label with the hint "logs it again" would say the same as the eye sees).

Dark mode (11, 12): same geometry, same tokens; the chart's logged bars are `inkFaint` in both schemes and read on paper.

## 3. Journeys (taps from app open on Today; system-sheet taps in brackets)

**(a) Photo → confirmed, one item at ½ portion** — 4 taps + [2].
1 "+ log a meal" (88%) · 2 "take a photo" (sheet, ~62%) · [shutter, use photo] · 3 "½" on the row (52–82%) · 4 "log it" (95%).
After the photo: **2 taps**. Verdict: **passes**. "let it go" arms in the caption line; the pill does not move (06: "some of this is a guess" at rest, replaced by "tap again to let it go" when armed). Swipe-back leaves a photo draft, which Today's "still open" row (01, now in the diary's mono caption) can finish or let go.

**(b) Re-log "usual breakfast" (+ undo)** — 3 taps to logged; undo is a 4th in the bar.
1 "+ log a meal" · 2 "recent & favourites" · 3 "usual breakfast" (31%) → "logged usual breakfast · undo" in the bar's line (~91%), "cancel" gives way to "done" · 4 "undo" → `loggedIds` empties, "cancel" returns.
Verdict: **one tap on its page; three from open**. Cold open: "recent" breathes as `LoadingRows`; "favourites" says "nothing saved yet…" for the length of the fetch (shouldFix 4).

**(c) Text "two eggs on sourdough"** — 4 taps + typing.
1 "+ log a meal" · 2 "describe it" (field auto-focuses) · type · 3 "write it down" · 4 "log it".
Verdict: **passes** (2 after typing). The field is the page (09): with the keyboard up the caret answers "is this editable"; with it down the italic example is the only cue, which is acceptable because nothing else on the page is tappable but the bar. Swipe-back mid-analysis now discards the draft and the late `analyze` result is dropped (`mounted` ref), so no results page opens on a deleted draft.

**(d) Barcode → add** — 3 taps (+1 and [Allow] on first run).
1 "+ log a meal" · 2 "scan a barcode" · (auto-scan, "looking it up…") · 3 "add to today" → "logged <product> · undo", "scan another" / "done".
Verdict: **passes** at the default portion and at a typed one (chips and both bar actions dismiss the keyboard; iOS "done" accessory; **verify** on device). Denied: "describe it" in the sentence, "cancel" + "allow the camera" in the bar (10).

**(e) Edit yesterday's meal time** — 6 taps, four above the midline.
1 "week" (dock, 88%) · 2 "s" letter block (45%) or column (24–42%) · 3 the meal row (mid-page) · 4 "change" (36%) · 5 "−1h" (~40%; now ≥ 44 wide, as is "+1h") · 6 "save" (95%; filled only once the time has moved).
Verdict: **the slowest journey, by the plan's own choices, and now the navigation is right**: "save" → `router.back()` → the day page, whose "today" is `dismissTo('/food')` and lands on Today in one tap (round-4 mustFix closed). Going day → week → day again `navigate`s instead of pushing, so the back stack stays at Today → week → day. The second tap is still in the top half (shouldFix 2).

**(f) Change kcal target** — 3 taps + typing.
1 "targets" (dock, 88%) · 2 energy field (selects all on focus) · type · 3 "save".
Verdict: **passes**, and the cold-open hazard is gone: fields are `editable={!loaded}` false and breathing until the store returns, "save" is disabled until `loaded && changed && valid` and quiet until changed (05).

Against the rubric: photo ≤ 3 taps after the shutter passes with room to spare; portion links and re-log are one tap; the only top-only actions left are the inline sentence links, which each have a bar alternative two taps away. There is no wrong destination left in the module.

## 4. Round-4 resolution

### mustFix

| # | Round-4 mustFix | Status | Evidence |
|---|---|---|---|
| 1 | Dock "today" is `router.back()`; week ↔ day push a page per tap | **Resolved** | `nav.ts`: `goToday = dismissTo('/food')` with `navigate('/food')` fallback; `goWeek = navigate('/food/week')`; `goDay = navigate({ pathname: '/food/day/[day]' })`. `DayPage` (both docks), `week.tsx` (dock and `openDay(today)`) all call these; no `router.back()` remains on a journal page. The missing-meal pages use `dismissTo` directly (shouldFix 8, cosmetic). |

### shouldFix

| # | Item | Status | Evidence |
|---|---|---|---|
| 1 | Week reach + ISO a11y labels | **Partly** | Labels: `dayLabel` → "saturday 5 december, 2,151 kcal" on columns and letters. Reach: chart 160 tall, kcal under letters, letters at ~45% (was 39%); the lower half is still empty and the targets are not in the bottom 40%. "last week" door still absent. Carried as new shouldFix 2. |
| 2 | "+1h" 23pt wide; last link of a line | **Resolved** | `TimeLine`: `last = { minWidth: t.size.row }` on the final step and on "change"/"keep", text left-aligned; `LinkRow` sets `lastInRow` on its last child and `LinkLabel` applies `minWidth: size.row`. The lone "undo" `LinkLabel` in `UndoLine` is not in a row (~39 wide, defensible). |
| 3 | Describe: leaving mid-analysis races the draft | **Resolved** | `text.tsx`: `mounted` ref set false in the unmount cleanup; `submit` returns after `await` when `!mounted.current`, before `putAnalysis`/`router.replace`; `setBusy(false)` guarded too. |
| 4 | "+ N more" orphans its last word | **Resolved** | `mealTitleShort` → `${first} +${NBSP}${rest.length}${NBSP}more`; 01/03/04 wrap as "grilled chicken breast / + 4 more". |
| 5 | Re-log "recent" blank before loaded | **Resolved** | `!loaded ? <LoadingRows /> : recent.length === 0 ? <note> : null`. (Favourites not gated: new shouldFix 4.) |
| 6 | Re-log "kcal" caption over the thumb column | **Open** | Width is set to `kcalColumn + thumb + md` but the text is right-aligned in a box whose right edge is the page edge; 04 shows "kcal" at x≈440, figures at x≈366. New shouldFix 1. |
| 7 | Targets editable before `loaded` | **Resolved** | `goals.tsx` calls `load()` on mount; `GoalField disabled={!loaded}` breathes with `editable={false}`; `changed` requires `loaded`; "save" `disabled={!loaded || !changed || !valid}` and `kind` quiet until changed. |
| 8 | Inline sentence links ~25pt | **Open (by decision)** | Unchanged in `log/index.tsx`, `log/[mealId].tsx`, `scan.tsx`. Carried as shouldFix 10. |
| 9 | Missing-meal page on `Screen` with a top link | **Resolved** | Both `log/[mealId].tsx` and `meal/[id].tsx` render `EntryPage title="this meal isn’t in your journal"` with `EntryBar primary="today"`. |
| 10 | Dock has no edge | **Open** | `Dock` unchanged ("No hairline"). Carried as shouldFix 5. |
| 11 | Edit mode steppers closed costs a tap | **Open (by decision)** | `TimeLine` closed by default in both modes; journey (e) stays at 6. |
| 12 | Verify on device | **Verify** | Unchanged; carried as shouldFix 12. |
| 13 | Favourites at 17–38% | **Deferred** | Carried as shouldFix 6. |

Also checked from the plan: `DiaryRow` is used by Today, past day, favourites and recent (`MealCard` is now a thin wrapper); the "still open" caption is mono 13 (`variant="link"`), not italic (01); `lowerFirst` keeps a leading brand token; pills are one height (`size.pillH` 52, `compactPillH` removed from tokens); `chart.barLogged` light is `inkFaint`; edit-mode "save" is `kind={canSave ? 'primary' : 'quiet'}` with `canSave = !nothingNamed && (confirm || dirty)` (07/08 show it quiet at rest).

## 5. Verdict

**At the bar from this chair: 9.56 overall, `mustFix: []`.** The round-4 blocker is closed with a proper navigation module rather than a patch, the round-5 structural change (one `DiaryRow`) introduces no new reach, hit-height or label problems, and the states that were half-designed (targets before load, recent before load, describe mid-analysis) are now designed. The bar is two reviewers ≥ 9.5 in the same round with no mustFix, so this half of it is met; the design critic's score decides the other half.

If the lead wants a round 6 anyway, the three changes that would make it effortless: fix the re-log "kcal" caption geometry (one style), give the week page a bottom half so its letters land at ~70%, and gate favourites behind `loaded` with the shared `LoadingRows`. The first and third are a few lines; the second is the last place the module asks the thumb to travel.
