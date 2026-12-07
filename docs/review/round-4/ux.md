# Round 4 · UX review (flows, taps, reach, states)

Reviewed from the twelve screenshots in this folder (390×844 @1.2, so y% below is from the 1013px frame; three dark) plus `src/app/(app)/food/**`, `src/features/food/components/**`, `src/components/{EntryBar,LinkRow,LinkLabel,Chips,Button,Tabs}.tsx`, `src/features/food/store.ts` and `format.ts`. The browser was not available to this reviewer, so tap counts and hit areas are traced from code and measured off the screenshots, not driven. Runtime behaviour I could not observe (keyboard on device, Android resize) is marked **verify**.

Round 3 was 9.0 with two mustFix items. Both are closed cleanly in code, and all ten of the named shouldFix items land as the plan described. The round-4 structural changes (per-list thumb slot, `mealTitleShort`, one dot rule, grounded chart, closed text steppers, constant bar, `softError`) make the module feel finished: Today scans as time → title → kcal again, the bar never moves under the thumb, and nothing in the six journeys traps the user. What is left is one navigation bug that round 3 did not catch (the dock's "today" link is `router.back()`, so from a past day reached through the week it opens the week), a reach regression on the week page now that the day list is gone, and a handful of small targets and states.

## 1. Scores

| # | Dimension | Weight | R3 | R4 | Δ | Why |
|---|---|---|---|---|---|---|
| 1 | Tone compliance | 2 | 9.5 | 9.5 | 0 | Every page string is the journal's. The round-3 voice slips are closed: store and db errors pass through `softError` on every page that prints one ("couldn’t load your targets.", "open Food Facts isn’t answering right now." keeps its capitals). Nothing fails the no-shame rules; over-target (03: 2,151 of 1,900) is a plain fact. Held at 9.5 only because the week's columns and letters announce themselves to VoiceOver as "2026-12-05" (raw ISO, `accessibilityLabel={d.day}`), which is the one place the voice drops. |
| 2 | Journal feel | 2 | 9 | 9.5 | +0.5 | Two-line rows on Today and the past day, bars standing on the rule, `−1h · −5 · +5 · +1h` as text, the describe page as one sheet of raised paper. Held by "porridge oats + 2 / more" (the count orphans its last word on 01 and 03), the dock still cutting scrolled rows with no edge, and the week page's empty lower half (02: nothing below 50%). |
| 3 | Consistency | 1.5 | 9 | 9.5 | +0.5 | Two names for leaving ("cancel" / "let it go"), one link face (mono 13), one error voice, one thumb rule on three lists. Held by the dock's "today" link, which is the same component with a different destination depending on how you arrived (mustFix 1), the re-log "kcal" caption sitting over the thumb column rather than the kcal column when the slot is reserved (04), and "this meal isn’t in your journal" rendered on `Screen` with its link at the top while every other end state is an `EntryPage` with a bar. |
| 4 | Hierarchy | 1.5 | 8.5 | 9.5 | +1 | Day total > macros > rows lands again: 01 and 03 read as a diary, with the title column carrying "fried eggs + 2 more" in two lines and the kcal in one vertical. Week: figure > chart > split, and the caption tells you the chart is the navigation. The half point is the orphaned "more" and the empty bottom of the week page, where the eye has nowhere to go after the split. |
| 5 | Logging speed | 1 | 9.5 | 9.5 | 0 | Photo → confirmed with one ½ correction is still 2 taps after the shutter; re-log and barcode are one tap on their pages; the kcal target is 3 taps. Editing yesterday's time went from 5 to 6 taps because the steppers are closed by default in edit mode (the lead's call; "change" is one more tap at 38%). Favourites remain the third row of the sheet. |
| 6 | One-handed use | 1 | 8.5 | 9 | +0.5 | The product sheet rides above the keyboard with a "done" accessory, so the last keyboard trap is gone; the portion links no longer share pixels; the line-slot link over "cancel" is gone because the second path lives in the sentence. Against that: the week's day targets moved from rows at 50–84% to columns and letters at 24–39%, "+1h" is a 23pt-wide target, and the inline sentence links ("describe it", "settings", "type it") are ~25pt tall. Favourites still sit at 17–38% (deferred). |
| 7 | Craft | 1 | 8.5 | 9 | +0.5 | Constant bar height, memoised `initialItems`, "couldn’t let that one go just now." under a draft that will not go, the photo surviving describe-after-failed-photo, swipe-back discarding the describe draft, "done" giving way to "cancel" after undo: all designed. Defects: the `router.back()` "today", re-log's blank "recent" section before `loaded` (no skeleton, no copy), the describe page's unmount cleanup racing an in-flight analysis, the targets page editable before the store has loaded, and the week ↔ day docks pushing a new page each time. |

**Weighted overall: 9.4 / 10** ((9.5·2 + 9.5·2 + 9.5·1.5 + 9.5·1.5 + 9.5 + 9 + 9) / 10 = 9.4). **Δ vs round 3: +0.4.**

Not done: the bar is two reviewers ≥ 9.5 with no mustFix. One mustFix remains; it is a navigation destination, not a trap, and it is a two-line fix.

## 2. Fixes

### mustFix (by impact)

1. **Past day / week · dock · "today" is `router.back()`, so it opens the week.** `DayPage.goToday` and `week.tsx`'s `goToday` are both `if (router.canGoBack()) router.back(); else router.replace('/food')`. The common path is Today → "week" (push) → a day letter (push) → the day page. Its dock says "today · week"; tap "today" and the stack pops to the **week**. Tap "today" there and you get Today on the second try. The same happens in reverse: a past day → "week" → the week's "m" column (`openDay(today)` → `goToday`) pops to the past day. The link's label is the one word the module uses for its home, and it is wrong whenever the user has gone more than one page deep, which is exactly journey (e) after "save" (`router.back()` lands on the day page, whose "today" then opens the week). No data is lost, so this is not a trap; it is the primary navigation link going somewhere other than where it says. Fix: `router.dismissTo('/food')` (expo-router ≥ 3.5) or `router.navigate('/food')` in both `goToday`s, and `router.navigate('/food/week')` for the day page's "week" so week ↔ day stops stacking a new page per tap (01/02/03 are all reachable from each other; today the stack grows without bound).

### shouldFix (by impact)

1. **Week · reaching a day · targets moved to the top third and the page's lower half is empty.** With the list gone, the only ways to a day are the chart columns (112pt tall, 49pt wide, y 24–37%) and the day letters (44pt tall, y 39%). Both are good targets, the caption "tap a day to open it" makes them discoverable, and the letters' tone shift (today in ink) says they are live. But round 3's day rows were at 50–84%; the second tap of journey (e) is now at 39% with one hand, and 02 shows nothing on the page below 50%. Fix one of: anchor the chart block to the foot of the scroll (above the dock) so the letters sit at ~70%; or keep the layout and add a quiet `LinkRow` of the seven short dates under the split in the bottom half. Either way give the columns and letters `accessibilityLabel={fmtLongDate(d.day)}` instead of the ISO string. The 14-day load window also means last week's days are now unreachable from anywhere (the list never reached them either, so this is not a regression; a "last week" link in the dock would close it).

2. **Editor · time steppers · "+1h" is a 23pt-wide target.** `TimeLine` sets each step as its label plus a trailing " · " with vertical slop only (one dot rule). Widths at mono 13: "−1h · " ≈ 47, "−5 · " ≈ 39, "+5 · " ≈ 39, "+1h" ≈ 23. The last is the one with empty paper to its right, so there is room. Fix: `minWidth: t.size.row` on each step's Pressable with the text left-aligned (the dot stays at word spacing), or `hitSlop.right: 24` on the last. Same arithmetic applies to the bar's last link when it is "undo", "keep" or "done" (≈39pt wide); 36–39 is defensible for a text link, 23 is not.

3. **Describe · leaving mid-analysis discards the draft the analysis is about.** `text.tsx` discards `ownDraft` in the effect cleanup on unmount (good: swipe-back now leaves no "still open" row). But `submit` sets `ownDraft.current = mealId` before `analyze` resolves; a swipe back during "working it out…" unmounts, deletes the draft, and then the still-pending `analyze` resolves, calls `putAnalysis` and `router.replace('/food/log/<deleted id>')`, whose "log it" fails with "couldn’t save the meal." Fix: in `submit`, check a `mounted` ref after `await` and return quietly if the page is gone; or skip the cleanup discard while `busy` and let the results page own it.

4. **Today / past day · meal rows · "+ N more" orphans its last word.** 01: "porridge oats + 2 / more"; 03: "fried eggs + 2 / more". `numberOfLines={2}` holds the row to two lines, but the break lands inside the count. Fix: non-breaking spaces in `mealTitleShort` (`${first} + ${n} more`) so the row wraps as "porridge oats / + 2 more". One line in `summary.ts`.

5. **Re-log · "recent" before the store has loaded · blank.** `loaded && recent.length === 0` guards the empty copy, so on a cold open the section is a header with nothing under it until the fetch returns. Today uses `LoadingRows` for the same moment. Fix: `!loaded ? <LoadingRows /> : …` (export it from `DayPage` or move it beside `EmptyDay`).

6. **Re-log · "kcal" caption · over the thumb column.** When `hasPhotos` is true both lists reserve the 44pt slot (good: 04 shows the kcal figures in one vertical at x≈350), but the section row's "kcal" caption is right-aligned to the page edge (x≈425), above the thumb column. Fix: give the caption `width: kcalColumn + (hasPhotos ? thumb + md : 0)` with `textAlign: 'right'`, or render it inside a row with the same slot.

7. **Targets · editable before `loaded`.** `goals.tsx` seeds its text from `useFood().goals`, which is `DEFAULT_GOALS` until `load()` has returned; `load` is not called on this page. Open the app cold, go straight to "targets", change protein, save: the other three fields write the defaults over the user's real targets. Fix: call `load()` on mount if `!loaded`, breathe the fields until then, and keep "save" disabled while `!loaded`.

8. **Inline sentence links · ~25pt tall.** "describe it" (09 and the failed-photo page), "settings" (camera denied) and "type it" (miss sheet) are `Text onPress` inside a body or title sentence: 25pt (body) or 28pt (title) tall, with no slop available on nested text. This was the trade for closing round 3's line-slot overlap and the lead chose it; the other way to the same place is always two taps away ("cancel" → "+ log a meal" → "describe it"). Noted for the audit, not pressed: if it ever matters, the pattern is `LinkLabel` on its own line under the sentence with `space.sm` above, which keeps 44 without stacking it on "cancel".

9. **Results / editor · "this meal isn’t in your journal."** Rendered on `Screen` with the "today" link at the top left (the only top-only action left in the module) while every other end state is an `EntryPage` with a bar. Fix: `EntryPage` + `EntryBar primary="today"`.

10. **Today / week / past day · dock has no edge.** Carried from round 3 (shouldFix 11). A list longer than the viewport scrolls under paper with no hairline or fade, so the last visible row is cut mid-glyph.

11. **Edit mode · steppers closed by default costs a tap.** The plan's call, and "change" / "keep" is right. Noted only so the 6-tap count in journey (e) is understood as chosen, not slipped. If the next round wants the tap back without reopening the chip debate: open the steppers automatically when the editor is reached from a past day, since the time is what you most often came to fix.

12. **Verify on device (carried).** Android keyboard on `EntryPage`/`goals`/`MealEditor` with `behavior={undefined}` and no `softwareKeyboardLayoutMode`; the `ProductSheet` `KeyboardAvoidingView` on an absolutely positioned sheet (it measures its own frame, so `padding` should lift it, but confirm); tapping the active tab (`navigateToTab` on a focused nested stack).

13. **Re-log · favourites at 17–38%.** Deferred by the lead in round 3; still the biggest reach win left. Not a mark against this round.

### No-shame string audit

Every visible string was read against the rules (no red, no warnings, no "over", no good/bad, no streaks, no counting what is missing). None fail. New this round and fine: "tap a day to open it", "change" / "keep", "kept as a favourite", "keep" / "not now", "how much", "scan another", "the lookup didn’t come back. try again, or type it?", "taking a while…", "couldn’t let that one go just now.", "couldn’t take that back just now. it can be removed from its page.", "nothing written down yet. add what was on the plate.", "scanning a barcode needs the camera. you can allow it, or just describe it and it’ll be worked out from that.", "two eggs on sourdough with butter" (placeholder). `softError` is applied on every page that prints a store or db error, so "Couldn’t read that meal just now. Try again?" arrives as "couldn’t read that meal just now. try again?" and "Open Food Facts isn’t answering right now" keeps its name. `danger` is still unused in the module; `kind="danger"` has no call site. The only off strings are not strings: the week's VoiceOver labels are ISO dates (shouldFix 1).

### Target and placement audit (44pt; bottom 40% = y ≥ 60% of the frame)

| Screen | Element | Size | y | OK? |
|---|---|---|---|---|
| Today | week · targets (dock) | 44 tall, 55 / 63 wide, slop 8 | 88% | yes |
| Today | + log a meal | 48 × 200 | 88% | yes |
| Today | meal rows | 60 (2-line) | 36–48% | fine (secondary) |
| Today | finish · let it go | 44 tall, touch, 0 overlap | 64% | yes |
| Log sheet | five rows | 52 | 62–90% | yes |
| Past day | today · week (dock) | 44 | 88% | yes; destination wrong (mustFix 1) |
| Week | chart columns | 112 × 49 | 24–37% | size yes; reach shouldFix 1 |
| Week | day letters | 44 × 49 | 39% | size yes; reach shouldFix 1 |
| Week | today · targets (dock) | 44 | 88% | yes |
| Targets | fields | 48 | 16–41% | fine (keyboard lifts the bar) |
| Targets | cancel / save | 44 / 52 | 95% | yes |
| Re-log | favourites rows | 52 | 17–38% | reach fails for the one-tap path (deferred) |
| Re-log | recent rows | 52–80 | 45–88% | yes |
| Re-log | logged · undo (bar line) | 44 tall, ~39 wide | ~91% | yes |
| Re-log | cancel / done | 44 / 52 | 95% | yes |
| Results | eaten at · change | 44 (slop 13) × 55 | 36% | fine (secondary) |
| Results | −1h · −5 · +5 · +1h (open) | 44 × 47 / 39 / 39 / **23** | ~40% | last one too thin (shouldFix 2) |
| Results | breakfast · lunch · dinner · snack | 44 tall, word-wide (≥42) | 40% | yes |
| Results | inline ½ · 1 · 2 | 44 × 36, **0 overlap** | 52 / 62 / 72% | yes (round-3 shouldFix 2 closed) |
| Results | quick-add phrases | 44 (20 + slop), ≥ 70 wide | 66–69% | yes |
| Results | save as favourite · delete this meal | 44, touch | 78% | yes |
| Results | let it go / log it · cancel / save | 44 / 52 | 95% | yes; caption line constant, pill never moves |
| Text | field | fills title → bar | 10–87% | yes (autofocus) |
| Text | cancel / write it down | 44 / 52 | 95% | yes |
| Camera denied | "settings" in sentence | 25 tall | 12% | below 44 (shouldFix 8) |
| Camera denied | cancel / choose from library | 44 / 52 | 95% | yes |
| Scan denied | "describe it" in sentence | 25 tall | 14% | below 44 (shouldFix 8) |
| Scan denied | cancel / allow the camera | 44 / 52 | 95% | yes |
| Scan | × close | 44 + slop 8 | top | ok (cancel also at bottom) |
| Scan (product) | grams field · 50/100/150/200 chips | 44 | sheet | yes; keyboard dismissed on chip |
| Scan (product) | edit first / add to today | 44 / 52 | sheet foot | yes; sheet lifts, "done" accessory (**verify**) |
| Tab bar | garden / food | 56 | 97% | yes |

Dark mode (10, 11, 12): same geometry, same tokens; the scanner overlay still reads from `palettes.light`. Nothing in the diff touches dark tokens beyond `inkFaint`.

## 3. Journeys (taps from app open on Today; system-sheet taps in brackets)

**(a) Photo → confirmed, one item at ½ portion** — 4 taps + [2].
1 "+ log a meal" (88%) · 2 "take a photo" (sheet, ~62%) · [shutter, use photo] · 3 "½" on the row (52–72%) · 4 "log it" (95%).
After the photo: **2 taps**. Verdict: **passes**. The ½ target is 36×44 with no shared pixels. "let it go" arms with its note in the caption line and the pill does not move between the two taps (05: "some of this is a guess" is the caption at rest, so arming replaces it). Swipe-back still leaves a photo draft, which Today's "still open" row can finish or let go, and if letting go fails the row now says so.

**(b) Re-log "usual breakfast" (+ undo)** — 3 taps to logged; undo is a 4th in the bar; leaving is "cancel" again after undo.
1 "+ log a meal" · 2 "recent & favourites" · 3 "usual breakfast" (34%) → "logged usual breakfast · undo" in the bar's line (~91%), "cancel" gives way to "done" · 4 "undo" → `loggedIds` empties, "done" disappears, "cancel" returns.
Verdict: **one tap on its page, as the rubric asks; three from open**. Round 3's shouldFix 14 is closed. Meal type and time are still guessed from the clock with no "eaten at" line in the undo state (round-2 shouldFix 6, still open).

**(c) Text "two eggs on sourdough"** — 4 taps + typing.
1 "+ log a meal" · 2 "describe it" (field auto-focuses, keyboard up, bar lifts) · type · 3 "write it down" · 4 "log it".
Verdict: **passes** (2 after typing). The field is the page: raised paper with no stroke and an italic example. Is it obviously editable? With `autoFocus` the caret and keyboard answer that before the user asks; with the keyboard down (08, web) the raised rectangle is the only cue, and the italic placeholder could read as a note until tapped. Acceptable because nothing else on the page is tappable but the bar. Swipe-back now discards the draft (round-3 shouldFix 10 closed), with the mid-analysis race in shouldFix 3.

**(d) Barcode → add** — 3 taps (+1 and [Allow] on first run).
1 "+ log a meal" · 2 "scan a barcode" · (auto-scan, "looking it up…") · 3 "add to today" → "logged <product> · undo" in the sheet's bar, "scan another" / "done".
Verdict: **passes** at the default portion, and now at a typed portion: the sheet is a `KeyboardAvoidingView`, chips and both bar actions call `Keyboard.dismiss()`, iOS gets a "done" accessory over the decimal pad and Android's pad has its own (**verify** on device). Denied: "describe it" is in the sentence, the bar is "cancel" + "allow the camera" (09).

**(e) Edit yesterday's meal time** — 6 taps (was 5), four of them above the midline.
1 "week" (dock, 88%) · 2 "s" letter or column (39% / 24–37%) · 3 the meal row (mid-page) · 4 "change" (38%) · 5 "−1h" (~41%) · 6 "save" (95%).
Verdict: **the slowest journey; one tap slower and one target higher than round 3, both by the plan's own choices** (closed steppers; list dropped). Cancel is now truly dirty-aware (open, arm "delete", change your mind, "cancel" leaves at once). After "save", `router.back()` lands on the day page, whose "today" opens the **week** (mustFix 1).

**(f) Change kcal target** — 3 taps + typing.
1 "targets" (dock, 88%) · 2 energy field (selects all on focus) · type · 3 "save" (bar, disabled until changed).
Verdict: **passes**. Cold-open caveat in shouldFix 7 (the fields are editable before the store has loaded).

Against the rubric: photo ≤ 3 taps after the shutter passes with room to spare; portion links are one tap; re-log is one tap on its page; the only top-only action left is the "today" link on the missing-meal page. The remaining flow debt is one wrong destination and the week page's reach.

## 4. Round-3 resolution

### mustFix

| # | Round-3 mustFix | Status | Evidence |
|---|---|---|---|
| 1 | Scan · product sheet · keyboard covers "add to today", nothing dismisses it | **Resolved (verify on device)** | `ProductSheet` is a `KeyboardAvoidingView` (`behavior="padding"` on iOS) around the sheet; `pick()` calls `Keyboard.dismiss()` before setting grams; "edit first" and "add to today" both dismiss before acting; the grams field has `returnKeyType="done"` and, on iOS, `inputAccessoryViewID` → an `InputAccessoryView` with a "done" `LinkLabel`. |
| 2 | Meal editor (edit mode) · "cancel" arms when nothing has changed | **Resolved** | `meal/[id].tsx` builds `initialItems` in `useMemo(..., [updatedAt])`, so the array identity survives parent re-renders (arming "delete", naming a favourite, errors) and changes only when the meal is saved, when `key={meal.updated_at}` remounts the editor anyway. `MealEditor.dirty` is unchanged and now correct. |

### shouldFix (named in the brief, then the rest)

| # | Item | Status | Evidence |
|---|---|---|---|
| 1 | Per-list thumb slot / three-line titles | **Resolved** | `DayPage.hasPhotos` → `MealCard` → `Thumb hasPhotos`; `mealTitleShort` at `numberOfLines={2}`; `relog.tsx` passes `thumb={null}` to favourites when any recent has a photo. 01 and 03 are two-line rows. Orphaned "more" remains (new shouldFix 4). |
| 2 | Inline portion hitSlop overlap | **Resolved** | `InlinePortions` `SLOP = {top:10, bottom:10, left:6, right:6}` → 36×44 per glyph, no shared pixels. |
| 3 | "done" next to "save" on the time line | **Resolved** | `TimeLine` toggle reads "change" / "keep"; closed by default in both modes; steppers are text links. |
| 4 | Bar grows between the two arming taps | **Resolved** | `MealEditor` always renders the caption `Text` with `minHeight: caption.lineHeight` and `' '` when idle; `AnalyzingState` and the failed pages pass `line=' '`. |
| 6 | Three names for one act | **Resolved** | "let it go" on Today's draft row, `AnalyzingState`, the results bar, the failed-photo pages; "cancel" on the editor (edit), describe, targets, re-log, denied pages. `grep` finds no "discard" label. |
| 9 | Describe after a failed photo loses the photo | **Resolved** | `text.tsx` reads the draft's `photo_paths`, resolves them through `photoUrl` alongside `analyze`, and writes both `photo_uris` and `photo_paths` into the cache. |
| 10 | Swipe-back leaves the describe draft | **Resolved (with a race)** | Effect cleanup discards `ownDraft` on unmount; `submit` nulls it before `router.replace`. Leaving mid-analysis still deletes the draft under the pending request (new shouldFix 3). |
| 14 | Re-log "done" after undo | **Resolved** | `loggedIds` replaces `loggedAny`; `undo()` removes the meal it took back, so the pill reads "done" only while something logged this visit remains. |
| 5 | Line-slot link over "cancel" · 4pt overlap | **Resolved** | No page puts a link in the line slot any more; the second path is in the sentence (new shouldFix 8 on its height). |
| 7 | Store errors in a second voice | **Resolved** | `format.softError` applied in `store.load`, `goals`, `meal/[id]`, `MealEditor`; `DayPage`/`week` print the already-soft store error. |
| 8 | Today "let it go" failure silent | **Resolved** | `DraftRow` catches and sets "couldn’t let that one go just now." under the caption. |
| 11 | Dock has no edge | **Open** | `Dock` is still plain paper; carried as new shouldFix 10. |
| 12 | Favourites reach | **Deferred** (lead) | Carried as new shouldFix 13. |
| 13 | Android keyboard | **Verify** | Unchanged. |
| 15 | Active tab pop | **Verify** | Unchanged. |

Not asked but checked: the week's chart columns and letters both open the day (`onPressDay` on an absolute overlay and on each letter, 44pt tall); `MealTypeLine`, `QuickAddLine`, `UndoLine` and `LinkRow` all follow the one dot rule (dot inside the preceding target, no margins); `LinkLabel` has no horizontal slop so touching links never overlap; `lowerFirst` runs at creation for AI, quick-add, barcode and seed items.

## 5. Three changes that would make the next round feel effortless

1. **Make "today" go to today.** `router.dismissTo('/food')` in both `goToday`s and `router.navigate` for the day ↔ week docks. That is the only mustFix, and with it gone the module's navigation is a loop with no wrong turns.

2. **Give the week page a bottom half.** Anchor the chart and letters low, or add the seven short dates as a quiet `LinkRow` under the split; label the targets with `fmtLongDate`. Journey (e)'s second tap comes back to the thumb and the page stops ending at its midline.

3. **Close the three small races and gaps.** A `mounted` check after `await analyze` in describe; `load()` and a disabled "save" on targets until the store is in; `LoadingRows` under "recent"; `minWidth: 44` on the time steppers; a non-breaking "+ N more". None is more than a few lines, and together they are the difference between 9.4 and the bar.
