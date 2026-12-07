# Round 3 · UX review (flows, taps, reach, states)

Reviewed from the ten screenshots in this folder (390×844 @1.2, so y% below is from the 1013px frame) plus `src/app/(app)/food/**`, `src/features/food/components/**`, `src/components/{EntryBar,LinkRow,LinkLabel,Chips,Button,Tabs}.tsx` and `src/features/food/store.ts`. The browser was not available to this reviewer, so tap counts and hit areas are traced from code and measured off the screenshots, not driven. Where a finding depends on runtime behaviour I could not observe (keyboard on iOS, Android resize), it is marked **verify**.

Round 2 was 8.4 with five mustFix items. All five are addressed in code; four are clean, one (the dirty-aware cancel) is implemented on a comparison that misfires, so it asks for a second tap when nothing changed. The round-3 structural changes (one `EntryBar`, the nav dock, two-line item rows, the meal-type line, the arming rule) land well: the two remaining reach problems from round 2 are gone and no journey got slower. The new problems are smaller and mostly craft: the reserved 44pt thumb slot squeezes Today's title column to 134pt so most rows wrap to three lines, the barcode sheet's grams field has no way to get the keyboard off the "add to today" pill, and the edit-mode cancel arms when it shouldn't.

## 1. Scores

| # | Dimension | Weight | R2 | R3 | Δ | Why |
|---|---|---|---|---|---|---|
| 1 | Tone compliance | 2 | 9.5 | 9.5 | 0 | Both round-2 slips are fixed ("the first meal you log will show up here", "nothing was saved" only when true). Every page string reads as the journal. The remaining voice slips come from the store, not the screens: "Couldn’t read that meal just now. Try again?", "Only drafts can be discarded", "That meal isn’t loaded" surface capitalised and clipped where everything else is lowercase prose. |
| 2 | Journal feel | 2 | 8.5 | 9 | +0.5 | The five pill trios are gone; `½ · 1 · 2` as mono text, the meal-type line, the stroke chart and the one bar per screen all read as paper. Held back by Today's wall of three-line titles (01, 03) and the dock cutting scrolled rows with a hard paper edge and no hairline. |
| 3 | Consistency | 1.5 | 8 | 9 | +1 | One `EntryBar`, one `LinkRow`, one `useArmed`, tokens for every size. Still three names for one act ("let it go" on Today and in `AnalyzingState`, "discard" on results and the failed page), "done" on the time line sitting next to a "save" pill, and store errors in a second voice. |
| 4 | Hierarchy | 1.5 | 9 | 8.5 | −0.5 | Day total > macros > rows still lands, but on Today and the past day the rows no longer scan as time → title → kcal: the title column is 134pt, so "porridge oats, semi-skimmed milk + 1 more" is a three-line block and the eye reads the page as a list of paragraphs. The editor and week pages are right. |
| 5 | Logging speed | 1 | 9 | 9.5 | +0.5 | Photo → confirmed with one correction is 2 taps after the shutter; re-log and barcode are one tap on their pages; editing yesterday's time dropped from 6 taps to 5 with the chips open by default. Favourites are still the third row of the sheet. |
| 6 | One-handed use | 1 | 6 | 8.5 | +2.5 | The dock resolves the last round-1 mustFix: week / targets / today are at 88% from the top, left of the thumb. The undo line is in the bar at ~91%. Left: the one-tap favourites are at 16–30% (lead's call, noted), the inline portions' 44pt areas overlap by ~8pt, a line-slot link and "cancel" overlap by 4pt, and the barcode sheet's primary can sit under the keyboard (**verify**). |
| 7 | Craft | 1 | 7.5 | 8.5 | +1 | Skeletons, week error, settings door, armed destructive links, scroll-into-view, fixed overlay colours: the states are designed. Defects: the false-dirty cancel, the bar growing 18pt between the two arming taps when nothing is a guess, a silent `.catch(() => {})` on "let it go", the describe-after-failed-photo path losing the photo from the results page, and the dock with no edge over scrolled rows. |

**Weighted overall: 9.0 / 10** ((9.5·2 + 9·2 + 9·1.5 + 8.5·1.5 + 9.5 + 8.5 + 8.5) / 10 = 8.975). **Δ vs round 2: +0.6.**

Not done: the bar is two reviewers ≥ 9.5 with no mustFix. Two mustFix items remain, both small.

## 2. Fixes

### mustFix (by impact)

1. **Scan · product sheet · the keyboard covers "add to today" and nothing dismisses it. (verify on device)** `ProductSheet` is `position: absolute, bottom: 0` inside `scan.tsx`'s root `View`; there is no `KeyboardAvoidingView` on that screen, the grams `TextField` is `keyboardType="decimal-pad"` (no return key on iOS), and nothing on the sheet calls `Keyboard.dismiss()`: tapping a portion chip, the camera, or the scrim does not blur a `TextInput` in RN. So after tapping the grams field to type "75", the bottom ~290pt of the screen is keyboard, the bar with "edit first · add to today" is under it, and the only ways out are a chip (which sets grams but leaves the keyboard up) or "scan again" at the top. Fix: wrap the sheet in `KeyboardAvoidingView` (padding) so the bar rides above the keyboard, dismiss on chip press and on `onAdd`/`onEditFirst`, and give the field an `InputAccessoryView` "done" (or `returnKeyType="done"` with `keyboardType="numbers-and-punctuation"`). If the browser build shows the bar lifting, downgrade this to shouldFix; from the code it does not.

2. **Meal editor (edit mode) · "cancel" · arms when nothing has changed.** `MealEditor` computes `dirty = items !== props.initialItems || …` by identity, and `meal/[id].tsx` passes `initialItems={meal.items.map(draftFromRow)}`, a new array on every render of `MealDetail`. `MealDetail` re-renders on any `useFood()` store change and on its own state (`naming`, `saved`, `error`, and `remove.armed`). So: open a meal, tap "delete this meal" once (it arms, the parent re-renders), change your mind, tap "cancel" → it arms too, and the bar says "tap again to leave without saving" about a meal you did not touch. Same after "save as favourite". The guard never misses a real change (every edit replaces state), so there is no data loss; but the round-2 mustFix asked for a *dirty-aware* cancel and this one is parent-render-aware. Fix: `useMemo(() => meal.items.map(draftFromRow), [meal.updated_at])` in `meal/[id].tsx` (the `key={meal.updated_at}` already remounts on save), or compare by value in the editor. One line.

### shouldFix (by impact)

1. **Today / past day · meal rows · three-line titles on most rows.** The fixed columns are time 68 + kcal 48 + thumb 44 + three 16pt gaps = 208pt, leaving 134pt (≈12 serif characters) for the title at 390pt and 119pt at 375pt. Screenshot 01: both rows wrap to three lines; 03: three of five. The slot is reserved even when no meal on the page has a photo (03's text meals, 01's porridge). Fix one of: reserve the slot only when some meal in the list has a photo (a list-level flag passed to `MealCard`); or cap `numberOfLines={2}` and have `mealTitle` keep "+ N more" by truncating the second name instead of the tail; or drop the time column's 68 to a 52 mono-13 (the time is faint and secondary). Any of these gets the page back to two-line rows.

2. **Results / edit · inline `½ · 1 · 2` · 44pt hit areas overlap by ~8pt.** Each glyph is a 24pt box with 10pt `hitSlop`; neighbours are 12pt apart (dot + 2pt margins), so adjacent touch areas overlap by ~8pt and RN hands the overlap to the later sibling. Verdict: **acceptable as it stands** for this control (three-way radio, non-destructive, one tap undoes it, 36pt centre-to-centre), but it is the only place in the module where two targets share pixels and it needn't be. Fix: `hitSlop={{ top: 10, bottom: 10, left: 6, right: 6 }}` → 36×44, no overlap, and the row loses nothing.

3. **Meal editor (edit mode) · time line · "done" next to a "save" pill.** `TimeLine` opens by default in edit mode and its toggle reads "eaten at 1:05 pm · done" (07). "done" sits 20pt above a bar whose primary is "save"; it only hides the chips. Fix: in edit mode drop the toggle (the chips are open and stay open) or label it "hide".

4. **Meal editor · arming copy in the bar's line slot · the bar grows between the two taps.** The armed note replaces "some of this is a guess" when `anyRough` is true, which is seamless; when nothing is a guess it adds an 18pt line, so "discard"/"cancel" and the pill shift up 18pt under the thumb between tap one and tap two. Discoverability itself is fine: the link turns ink and the note sits 28pt above it, in the same bar. Fix: always render the caption line (empty when idle) so the bar height is constant.

5. **Scan denied / failed photo · a line-slot link over "cancel" / "discard" · 4pt vertical overlap.** `EntryBar` stacks `line` and the row with `gap: space.sm` (8); a `LinkLabel` in the line slot carries `hitSlop: 8` downward and the row's link carries 8 upward (row is 52 min-height with the 44 link centred, so 4pt of that is absorbed). Both pairs are safe (cancel is a plain leave; discard arms) so this is hygiene. Fix: when `line` is a link, pad `space.xs` more, or give line-slot links vertical `hitSlop: 0`.

6. **One act, three names.** "let it go" (Today draft row, `AnalyzingState` cancel), "discard" (results bar, failed-photo page), "cancel" on `AnalyzingState` that becomes "tap again to let it go". The user meets all three in one photo journey. Fix: "let it go" everywhere the only copy of a photo goes with it; keep "cancel" for leaving without loss.

7. **Store errors in a second voice.** `db.ts` and `store.ts` throw "Couldn’t read that meal just now. Try again?", "Couldn’t load your food log", "Open Food Facts isn’t answering right now", "Only drafts can be discarded", "That meal isn’t loaded"; `DayPage`, `week.tsx`, `meal/[id].tsx` and `MealEditor` print them as-is in `note`. Capitalised, and "Try again?" is a prompt. Fix: map at the page to the journal's sentences ("couldn’t read that meal just now."), or lowercase in the store since every consumer is the journal.

8. **Today · "let it go" · failure is silent.** `DraftRow` runs `discardDraft(draft.id).catch(() => {})`; if the delete fails the row stays and nothing says why. Fix: a `note` line under the row ("couldn’t let that one go just now."), the pattern `relog.tsx` already uses.

9. **Describe after a failed photo · the photo leaves the results page.** `text.tsx` with `?mealId=` reuses the photo draft (good) but writes `photo_uris: []` to the cache, so the editor opens with no photo, then the saved meal shows a thumb on Today. Fix: resolve the draft's `photo_paths` through `photoUrl` before `putAnalysis`, or pass `photo_paths` and let `[mealId].tsx` resolve them.

10. **Describe · swipe-back / hardware back leaves the draft.** Only the "cancel" link discards `ownDraft`; a swipe back leaves "still open · note · 5:08 pm" on Today whose "finish" opens an empty editor. Fix: `usePreventRemove` / `beforeRemove` → discard the owned draft when leaving without a result.

11. **Today / week / past day · dock has no edge.** `Dock` is absolute paper with no hairline; a long list scrolls under it and rows are cut mid-glyph with nothing to say "there is more" (compare the re-log bar in 05, whose hairline makes the clipped "flat white" row read as a scroll). Fix: a hairline on the dock when the content overflows, or a 16pt paper fade above it.

12. **Re-log · favourites in the top third.** The lead's round-3 note says favourites stay first; fine. Noted for the record that journey (b)'s one tap is at 16–30% and the fix (bottom-anchored list, or three favourite rows in the log sheet) is still the biggest reach win left. Deferred, not a mark against this round.

13. **Android keyboard. (verify)** `EntryPage`, `goals.tsx` and `MealEditor` pass `behavior={undefined}` on Android and `app.json` sets no `softwareKeyboardLayoutMode`; Expo's default is `resize`, which should work, but a 200pt describe field plus the bar on a 640dp-tall phone has little margin. Confirm on one Android device.

14. **Relog · after undo the bar still says "done".** `loggedAny` stays true once set; undo the only meal and the links are gone, the pill reads "done". Harmless (it leaves). Fix: reset `loggedAny` when `undoLog.logged` goes null and nothing else was logged.

15. **Tab bar · tapping the active tab.** Still unverified from round 2 (`navigateToTab` on an already-focused nested stack). Confirm in the browser.

### No-shame string audit

Every visible string in the module was read against the rules (no red, no warnings, no "over", no good/bad, no streaks, no counting what is missing). None fail. New this round and fine: "some of this is a guess", "still open", "photo · 5:08 pm", "tap again to let it go", "tap again to leave without saving", "nothing written that day.", "the week couldn’t be read", "protein 23% · carbs 41% · fat 36%", "a day, on average · five days written", "the first meal you log will show up here.", "try again, or describe it in words? the photo stays until you decide.", "the camera is off", "not in the database. photograph the label, or type it?". The round-2 borderline strings are gone. `danger` is still unused in the module; over-target (03: 2,151 of 1,900, 241 / 200 g) reads as a plain fact with the hairline clamped at full. The only off-voice strings are the store's (shouldFix 7).

### Target and placement audit (44pt; bottom 40% = y ≥ 60% of the frame)

| Screen | Element | Size | y | OK? |
|---|---|---|---|---|
| Today | week · targets (dock) | 44, 16pt apart, slop 8 | 88% | **yes** (round-2 mustFix 2 closed) |
| Today | + log a meal | 48 × 200 | 88% | yes |
| Today | meal rows | 60–92 (3-line) | 36–55% | fine (secondary); height is shouldFix 1 |
| Today | finish · let it go | 44 each, 16 gap, slop 8 → 0 overlap | 70% | **yes** (round-2 mustFix 1 closed) |
| Past day | today · week (dock) | 44 | 88% | yes |
| Week | today · targets (dock) | 44 | 88% | yes |
| Week | chart columns | 112 tall × 49 wide | 24–37% | fine (secondary) |
| Week | day rows | 44 | 50–84% | yes |
| Targets | fields | 48 | 16–41% | fine (keyboard lifts the bar) |
| Targets | cancel / save | 44 / 52 | 95% | yes |
| Re-log | favourites rows | 52 | 16–30% | reach fails for the one-tap path (deferred, shouldFix 12) |
| Re-log | recent rows | 52 | 40–88% | yes |
| Re-log | logged · undo (bar line) | 44, persistent | ~91% | **yes** (round-2 mustFix 4 closed) |
| Re-log | cancel / done | 44 / 52 | 95% | yes |
| Results | eaten at · change | 44 | 38% | fine (secondary) |
| Results | breakfast · lunch · dinner · snack | 44 tall (slop), word-wide | 43% | yes |
| Results | inline ½ · 1 · 2 | 44 × 44, **overlap ~8pt** | 55 / 65 / 75% | size yes, overlap shouldFix 2 |
| Results | quick-add phrases | 44 (36 + slop), dot inside the phrase | ~60% | yes |
| Results | discard / log it | 44 / 52 | 95% | yes; armed note at 90% |
| Edit | time chips (open by default) | 44 | 44% | yes |
| Edit | save as favourite · delete this meal | 44, 16 gap | 78% | yes |
| Edit | cancel / save | 44 / 52 | 95% | yes |
| Text | field | 200 | 10–33% | fine |
| Text | cancel / write it down | 44 / 52 | 95% | yes |
| Scan denied | describe it instead (line) / cancel | 44 / 44, **4pt overlap** | 88% / 95% | yes; shouldFix 5 |
| Scan denied | allow the camera | 52 | 95% | yes |
| Scan (product) | edit first / add to today | 44 / 52 | bottom | yes until the grams field is focused (mustFix 1) |
| Scan | × close | 44 | top | ok (cancel also at bottom) |
| Tab bar | garden / food | 56 | 97% | yes |

Dark mode: the scanner overlay now reads from `palettes.light` (`OVERLAY` in `BarcodeFrame.tsx`) regardless of scheme, so round-2 shouldFix 9 is closed in code; no dark screenshots this round to confirm the rest, and nothing in the diff touches dark tokens.

## 3. Journeys (taps from app open on Today; system-sheet taps in brackets)

**(a) Photo → confirmed, one item at ½ portion** — 4 taps + [2]. 
1 "+ log a meal" (88%) · 2 "take a photo" (sheet) · [shutter, use photo] · 3 "½" on the row (55–75%) · 4 "log it" (95%). 
After the photo: **2 taps**. Verdict: **passes**. The ½ target is 44×44 now (was 32×36); its area overlaps its neighbour by ~8pt (shouldFix 2). "discard" arms before it deletes the photo; `AnalyzingState`'s cancel arms the same way. Swipe-back still leaves a draft, which Today's "still open" row can finish or let go.

**(b) Re-log "usual breakfast" (+ undo)** — 3 taps to logged, 4 with "done"; undo is a 4th tap in the bar, with no clock. 
1 "+ log a meal" · 2 "recent & favourites" · 3 "usual breakfast" (30%) → "logged usual breakfast · undo" appears in the bar's line slot (~91%), "cancel" gives way to a "done" pill · 4 "done". 
Verdict: **one tap on its page, as the rubric asks; three from open**. The undo moved from 13% on a 5 s timer to the bar with no timer (round-2 mustFix 4 closed). Meal type and time are still guessed from the clock with no "eaten at" line in the undo state (round-2 shouldFix 6, open).

**(c) Text "two eggs on sourdough"** — 4 taps + typing. 
1 "+ log a meal" · 2 "describe it" (field auto-focuses, keyboard up, bar lifts) · type · 3 "write it down" · 4 "log it". 
Verdict: **passes** (2 after typing). The failure path is fixed: one draft per visit, reused on "try again", discarded on "cancel", and the copy is true (round-2 mustFix 5 closed). Swipe-back still leaves the draft (shouldFix 10).

**(d) Barcode → add** — 3 taps (+1 and [Allow] on first run). 
1 "+ log a meal" · 2 "scan a barcode" · (auto-scan, "looking it up…") · 3 "add to today" → "logged <product> · undo" in the sheet's bar, "scan another" / "done". 
Verdict: **passes** at the default portion. Changing the grams by typing is where it breaks: the keyboard covers the bar and nothing dismisses it (mustFix 1, **verify**). The scanned code now rides to the editor when the product is unknown (round-2 shouldFix 15 closed). Denied: "describe it instead" is whole, in the line slot (10).

**(e) Edit yesterday's meal time** — 5 taps (was 6), four of them in the bottom half. 
1 "week" (dock, 88%) · 2 "sat 5 dec" row (73%) · 3 the meal row (mid-page) · 4 "−1h" (44%, chips open by default in edit mode) · 5 "save" (95%). 
Verdict: **the slowest journey is now five taps with no top-right reach**. Cancel is dirty-aware in principle but false-positive in practice (mustFix 2); "done" on the time line is a mislabel beside "save" (shouldFix 3).

**(f) Change kcal target** — 3 taps + typing. 
1 "targets" (dock, 88%) · 2 energy field (selects all on focus) · type · 3 "save" (bar, disabled until changed). 
Verdict: **passes**; entry is now in the dock, the page uses `EntryBar`.

Against the rubric: photo ≤ 3 taps after the shutter passes with room to spare; portion links are one tap; re-log is one tap on its page; no action is top-right only. The remaining flow debt is two guards (keyboard on the product sheet, the false-dirty cancel) and row height on Today.

## 4. Round-2 mustFix resolution

| # | Round-2 mustFix | Status | Evidence |
|---|---|---|---|
| 1 | Today · "finish" / "let it go" · overlapping hit areas, no arm | **Resolved** | `LinkRow` (`columnGap: space.md` = 16, `LinkLabel hitSlop: 8` each → 0pt overlap). `DraftRow` arms: first tap sets `armed`, label becomes "tap again to let it go", `ARM_MS = 4000` disarms, second tap discards. Screenshot 01 shows the pair 16pt apart. Failure still swallowed (shouldFix 8). |
| 2 | Today / day / week · week / goals / today top-right only | **Resolved** | `TodayHeader` renders no links. `Dock` (`LogButton.tsx`) is absolute at the foot, 16pt above the tab bar: Today `[week · targets] + pill`, past day `[today · week]`, week `[today · targets]` (01, 02, 03). "goals" → "targets" everywhere; route file unchanged. |
| 3 | Meal editor (edit mode) · "cancel" drops unsaved edits silently | **Resolved, with a defect** | `MealEditor` tracks `dirty` over items / photos / mealType / eatenAt; untouched → `onCancel` straight; dirty → `leave.press(onCancel)` arms with "tap again to leave without saving" in the bar's line. The comparison is by identity and `meal/[id].tsx` rebuilds `initialItems` every render, so it arms on untouched meals after any parent re-render (mustFix 2 above). No edit is ever lost; the guard just over-asks. |
| 4 | Re-log · undo five seconds at the top of the page | **Resolved** | `useUndoLog` / `UndoLine` keep `logged` until "done", undo, or the next log, with no timer. Rendered in `EntryBar`'s `line` slot on re-log and in `ProductSheet`. `UNDO_MS` is gone. |
| 5 | Describe · failed analysis leaves an orphan draft and a false line | **Resolved** | `text.tsx` keeps `ownDraft` in a ref; `submit` reuses `existingMealId ?? ownDraft.current`; `cancel` discards the owned draft (not one handed in); "nothing was saved" is shown only when `mealId` is null. |

Round-2 shouldFix, briefly. Done: 1 (inline targets 44 via slop; overlap remains), 4 (discard and analysing-cancel arm), 5 (no clipping; line slot), 7 (quick-add dot inside the phrase, 36 + slop), 8 (time chips open in edit mode), 9 (overlay colours fixed to light), 10 (editor skeleton on the meal page and results), 11 (`useScrollIntoView`), 12 ("open settings"), 13 (week error state), 14 (re-log empty copy), 15 (barcode carried to the label photo). Open: 2 (favourites in the log sheet), 3 (favourites reach; lead deferred), 6 (re-log time / type guessed from the clock), 16 (active-tab pop, unverified).

## 5. Three changes that would make the next round feel effortless

1. **Close the two guards.** Memoise `initialItems` in `meal/[id].tsx` (one line) and give the product sheet a `KeyboardAvoidingView` plus a keyboard-dismiss on chip press and on add. That is both mustFix items, and nothing else in the flows is a trap.

2. **Give Today its two-line rows back.** Reserve the thumb slot only when the list has a photo, or cap titles at two lines with the "+ N more" guaranteed on the second. The page goes back to time → title → kcal at a glance, which is what hierarchy 8.5 → 9.5 is waiting on.

3. **One word for letting go, and a constant bar.** "let it go" wherever a photo goes with the draft, "cancel" wherever nothing is lost; always render the bar's caption line so arming never moves the pill. Small, but it is the difference between a rule the user learns once and three they learn separately.
