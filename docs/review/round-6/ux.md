# Round 6 · UX review (flows, taps, reach, states)

Reviewed from the eleven screenshots in this folder (390×844 @1.2, so y% below is from the 1013px frame; 07 is a taller 2× capture; 01–04 and 11 are new, 05–10 are the round-5 captures of pages this round did not touch) plus `src/app/(app)/food/**`, `src/features/food/components/**` (`DayPage`, `LogButton` incl. `LogSheet`, `WeekChart`, `DiaryRow`, `EmptyDay`, `nav.ts`, the entry and log folders), `src/components/{EntryBar,LinkRow,LinkLabel,Button,Tabs}.tsx`, `src/theme/tokens.ts` and `app.json`. The browser was not available to this reviewer: tap counts and hit areas are traced from code and measured off the screenshots, not driven. Runtime behaviour I could not observe stays marked **verify**.

Round 5 was 9.56 with no mustFix. This round changed the module's first gesture: the pill photographs, and the sheet (library, recent & favourites, describe, barcode) moved behind a long press and a dock link. That takes journey (a) from four taps to three, and it does so without hiding the other four ways: "other ways" is a visible door in the dock at 88%, and the long press is a shortcut, not the only path. The week's chart block now sits at the foot of the scroll, so its letters land at 73–76% and the columns at 55–71%, which closes the last reach gap on a journal page. Every round-5 shouldFix the plan took on is closed in code (kcal caption deleted, favourites behind `loaded` with the shared `LoadingRows`, the week's doubled VoiceOver stops hidden, dock edge on overflow, `goToday` on both missing-meal pages), and the still-open draft is the same row as a meal with a sensible label and a 59pt target. The costs are small and named below: targets is now two taps from Today and has no door on the page that shows the target; the first ever tap on the module's primary surfaces an OS camera dialog whose string is the SDK's default; letting a draft go from Today now routes through a plate re-read; and the camera-denied page offers only the library.

## 1. Scores

| # | Dimension | Weight | R5 | R6 | Δ | Why |
|---|---|---|---|---|---|---|
| 1 | Tone compliance | 2 | 9.75 | 10 | +0.25 | The quarter held last round was the week's VoiceOver stutter (two stops per day); the column overlay is now `accessibilityElementsHidden` + `no-hide-descendants` and the letters are buttons, so a day is said once. Every new string is the journal's: "a photo, not written up yet", "other ways", "this week · 1,443 a day", "opens it to finish", "opens the camera. long press for other ways". Over-target on 04 (2,151 of 1,900; 93 / 65 g) is a plain fact on a full hairline. Nothing counts what is missing, nothing warns, nothing is red. |
| 2 | Journal feel | 2 | 9.5 | 9.75 | +0.25 | The draft is a diary row now (01: title, time caption, empty number, photo in the thumb column), Today ends on one quiet line about the week (74%), and the week page has a bottom half with the strokes standing on it (02). The sheet (11) is four serif rows under a small label on raised paper, in the same voice. Held by the week's middle: anchoring the chart low moved the empty paper from under the chart to between the headline and the chart (20–54%), which is honest but reads as a gap on a 390×844 frame. |
| 3 | Consistency | 1.5 | 9.5 | 9.75 | +0.25 | One `LoadingRows` (relog imports it from `EmptyDay`; the private copy is gone), no "kcal" caption anywhere a number sits beside a meal, `goToday` on every "today" (docks, both missing-meal pages, debug), one `DiaryRow` for meals, drafts, favourites and recents. Held by eight `router.replace('/food')` calls on flow pages that do the same job as `goToday` through a different mechanism (shouldFix 5), and by the dock's two compositions: Today has "week · other ways", the week has "today · targets", a past day has "today · week", so "targets" is reachable from one journal page only. |
| 4 | Hierarchy | 1.5 | 9.75 | 9.75 | 0 | Day total > macros > rows > drafts > the week line holds on 01, and the week line is correctly last and quiet. Week: figure > chart > letters-with-kcal > split holds, and the chart now sits where the eye finishes reading. The quarter is the same as last round in a new place: the week's empty middle, and still no door to last week though the 14-day window is loaded. |
| 5 | Logging speed | 1 | 9.5 | 9.75 | +0.25 | Photo → confirmed with one ½ correction is now **3 taps from Today** (pill, ½, log it) and 2 after the shutter; the rubric's ≤ 3 is met from app open, not just from the photo. Re-log and barcode are one tap on their pages, three from Today; describe is unchanged. Held by targets costing one more tap (not logging, but the rubric's journey f) and by the one-tap path still being the third row of a sheet with the favourites at the top of its page. |
| 6 | One-handed use | 1 | 9.25 | 9.5 | +0.25 | The week's letter blocks are at 73–76% and the 160pt columns at 55–71%, both ≥ 44pt and in the bottom 40%; journey (e)'s second tap is under the thumb for the first time. The sheet's rows sit at 74–95% (were 62–90%), "other ways" is a 44 × ~80pt link at 88%, the draft row is 59pt at 62%. Still open, both by the lead's decision: favourites at 16–31% on 03, and the inline sentence links at ~25pt (10). The first tap of the primary now raises a system dialog whose buttons are wherever iOS puts them; that is one-time and outside the module's control. |
| 7 | Craft | 1 | 9.5 | 9.75 | +0.25 | The `LogSheet` close-then-navigate is right: `pick` parks the row, `onDismiss` follows it after the slide on iOS/web, a 350ms timer covers Android, and `followPending` nulls the ref before calling `go()` so the two cannot double-fire. The dock's edge is drawn only when `contentH > viewportH + 1`. Favourites breathe until `loaded`. The week measures its headline and viewport and fills from the bottom. Left: the first frame of the week page lays the chart out at the top before `onLayout` reports (`available` starts at 0; **verify** whether it is visible as a jump); the camera-denied page's only forward path is the library; the draft row's tap triggers an analysis call before "let it go" is reachable; and no `expo-image-picker` plugin config, so the camera prompt wears the SDK's default sentence. |

**Weighted overall: 9.78 / 10** ((10·2 + 9.75·2 + 9.75·1.5 + 9.75·1.5 + 9.75 + 9.5 + 9.75) / 10 = 9.775). **Δ vs round 5: +0.21.**

`mustFix: []`. Nothing in the module violates a non-negotiable, traps the user, or sends a link somewhere other than where its word says.

## 2. Fixes

### mustFix

None.

### shouldFix (by impact)

1. **Today · targets has no door on the page that shows the target.** `DayPage` draws "of 1,900 kcal" under the figure as plain text; the only way to targets is week → targets (two taps, and the user has to guess it lives under "week"). The lead's reason for moving it is sound (three links do not fit beside the pill at 390pt), but the number itself is the natural door. Fix: make the "of 1,900 kcal" caption a `Pressable` (`accessibilityRole="link"`, label "of 1,900 kcal, change targets", `minHeight: size.row` with vertical hitSlop so the layout does not move) that `router.push('/food/goals')`. Journey (f) returns to 3 taps and targets becomes reachable from every day page, not one. Keep "targets" in the week's dock as well.

2. **Camera permission · the first tap on the module's primary now raises an OS dialog in the SDK's words.** `app.json` has no `expo-image-picker` (or `expo-camera`) plugin entry, so iOS will show "Allow Life garden to access your camera" and the generic library string. In round 5 the user had chosen "take a photo" before seeing that dialog; now it is the first thing after "+ log a meal". Fix: add `["expo-image-picker", { "cameraPermission": "…to photograph a plate so it can be written down", "photosPermission": "…to pick a photo of a meal" }]` (and the `expo-camera` equivalent for the barcode page) in the journal's voice. One config change, no code.

3. **Log · camera denied · the page offers the library only (`log/index.tsx` `denied`).** The bar is "cancel" + "choose from library" and the sentence's link is "settings". A user who declines the camera and would rather describe the meal has to cancel → other ways → describe it (3 taps); the scan-denied page (10) and the failed-read page already put "describe it" in the sentence. Fix: ", pick a photo you already have, or describe it" with the same inline link the other two pages use, or an "other ways" link in the bar's `line`.

4. **Today · still-open draft · letting go costs a plate re-read.** The row's only action is "opens it to finish" → `log/[mealId]` → `needsReading` fires `analyze()` before the editor exists. Discarding is reachable during the wait (`AnalyzingState` has "let it go", two taps) and after it (the editor bar, two taps), so nothing is trapped, but a user who only wants the photo gone pays an AI call and waits for it (or for `SLOW_AFTER_MS`). The round-5 row had "finish · let it go" on Today. Fix one of: keep a long-press on the draft row that arms "let it go" in the row's caption (the `FavouriteRow` pattern, already in `DiaryRow` via `onLongPress`/`armed`); or defer `read()` until the editor has mounted so "let it go" is on screen from the first frame.

5. **Flow pages · eight `router.replace('/food')` where the meaning is "back to Today".** `log/[mealId].tsx` (after "log it", after discard), `log/index.tsx` (discard), `meal/[id].tsx` (delete), `scan.tsx` ("done", and the no-history fallback), `relog.tsx` and `goals.tsx` (no-history fallbacks). `replace` swaps the top screen for `index` while `index` already sits at the bottom of the food stack; `goToday` (`dismissTo`) pops to the existing one. The round-5 "verify" on this is still open; a duplicate Today would show as a swipe-back from Today revealing another Today. Fix: the four "done/logged/deleted/let go" cases should call `goToday()`; the four no-history fallbacks can stay as `replace`. Also **verify** on device.

6. **Re-log · favourites at 16–31% (03).** Deferred by the lead since round 3; still the one place the one-tap path asks for the top of the screen. Not a mark against this round. If the page is ever reordered, "recent" above "favourites" would put the favourites at the foot where the bar is.

7. **Today · drafts from an earlier day lose their date.** `drafts` filters `status === 'draft'` without a day, so a draft photographed yesterday sits under today's "still open" with the caption "6:11 pm" and no day. Fix: `caption={mealDay(d, TZ) === today ? formatTime(…) : formatDayLabel(…) + ' · ' + formatTime(…)}` ("yesterday · 6:11 pm"), the vocabulary `RecentMealRow` already uses.

8. **Week · first frame.** `available` is 0 until `viewportH` and `headerH` report, so the chart block is laid out under the headline for a frame and then drops to the foot. **Verify** whether it shows; if it does, hide the block (`opacity: 0`) until `available > 0` or read the viewport from `useWindowDimensions` and the safe-area insets so the first layout is already right.

9. **Week · the column overlay on web.** `accessibilityElementsHidden` becomes `aria-hidden`, but the seven column `Pressable`s stay focusable, which axe reports as "aria-hidden-focus" and which puts seven unlabeled tab stops before the letters for keyboard users. Native is right; on web add `focusable={false}` / `tabIndex={-1}` to the overlay buttons (`Platform.OS === 'web'`).

10. **Re-log · two `LoadingRows` say "fetching the page" twice.** Both sections render the shared skeleton while `!loaded`, so VoiceOver hears the label twice on a cold open. Fix: one `LoadingRows` under "favourites" and none under "recent" while loading, or an `accessibilityLabel` prop ("fetching favourites", "fetching recent meals").

11. **Inline sentence links · ~25pt tall (10, both failed-photo pages, the miss sheet).** Unchanged by the round-4 decision. Recorded for the audit, not pressed.

12. **Verify on device (carried).** Android keyboard on `EntryPage`/`goals`/`MealEditor` with `behavior={undefined}`; the `ProductSheet` `KeyboardAvoidingView` on an absolutely positioned sheet; tapping the active tab; the `LogSheet` on Android (no `onDismiss`, so the row is followed by the 350ms timer; a slower slide would navigate under a sheet still closing); long-press on the pill on Android with the default 500ms `delayLongPress`.

### Discoverability of the sheet

Is "other ways" enough? **Yes, with one condition that is met.** The dock is the module's established navigation (every journal page has one, every link in it goes where its word says), so a quiet "other ways" beside "week" is where a user who has learned the dock will look, and it is visible on every visit to Today, not hidden behind a gesture. The label is honest about what it holds (four alternatives to the camera) without naming them, and the sheet that opens (11) labels itself "other ways" so the two match. The condition: the primary's own label still says "+ log a meal", not "photograph", so a first-time user expects a choice when they tap it and gets the camera. That is the deliberate trade (shouldFix 2 makes the system prompt say why), and the recovery is short: cancel the camera → back on Today, "other ways" is in the same row the thumb is already in.

Is long-press discoverable without a hint? **No, and it does not need to be.** Nothing on 01 says the pill can be held; sighted users will find the sheet through "other ways", and the pill's `accessibilityHint` ("opens the camera. long press for other ways") tells VoiceOver users both paths. A long press that duplicates a visible door is the right shape for a shortcut: it costs nothing to miss. If the lead wants it found, the one honest place is the sheet's own label line ("other ways · also: hold the pill"), not a tooltip; I would not add it.

Cost of targets being two taps away: **low in frequency, but it is the only setting in the module and it lost its door from the page that displays it.** Targets change rarely (set once, revisited monthly), so +1 tap is cheap; the real cost is that nothing on Today suggests where it went. shouldFix 1 restores a one-tap, in-context path without putting a third link in the dock.

### Draft `DiaryRow` (01)

- **Target:** the whole row is the `Pressable`, 59pt tall (body 25 + caption 18 + 2×8), full width, at 62% on 01. Passes.
- **A11y:** role button, label "a photo, not written up yet, 6:11 pm" (the `null` kcal is filtered out of the label, so VoiceOver does not say a number that is not there), hint "opens it to finish". Passes. The "still open" label above it is a plain `Text` with no header role; a sighted user sees the group, a VoiceOver user hears "still open" as text and then the row. Acceptable; `accessibilityRole="header"` on the label would let it be jumped to.
- **No "let it go" on Today:** the editor's bar has it (confirm mode, two taps, "tap again to let it go" in the caption line so the pill never moves), the analysing page has it (two taps), and the failed-read page has it (two taps). Every path from the row therefore has a way out, and all of them are the module's two-tap rule, so the user is never one slip from losing a photo. What the editor's "let it go" does not cover is the cost of getting there (shouldFix 4): the row's tap starts an analysis before the bar exists. If the lead is content with "let it go" after a wait, it is enough; if a user who photographed by mistake should be able to drop the photo without an AI call, it is not.
- **Thumb slot:** drafts count toward `hasPhotos`, so on 01 the meal rows without photos keep the slot and the kcal column is one vertical page-wide, the draft's photo at the same x as the meal's. Resolved against the round-5 design note.

### No-shame string audit

Every visible string was read against the rules (no red, no warnings, no "over", no good/bad, no streaks, no counting what is missing). None fail. New this round: "a photo, not written up yet" (and the "barcode"/"note" variants), "other ways" (dock and sheet label), "choose from library", "this week · 1,443 a day", the a11y "this week, 1,443 kcal a day on average" / "opens the week" / "opens it to finish" / "opens the camera. long press for other ways". The one word I turned over was "yet" in the draft title: it says the photo is unfinished, which is the fact the row exists to state, and the alternative ("a photo") would hide why it is in a section called "still open". It stays. `danger` still has no call site in the module. The only sentence a new user now meets that the journal did not write is the camera permission dialog (shouldFix 2).

### Target and placement audit (44pt; bottom 40% = y ≥ 60% of the frame)

| Screen | Element | Size | y | OK? |
|---|---|---|---|---|
| Today | week · other ways (dock) | 44 tall, "other ways" ≥ 44 wide (last), slop 8 | 88% | yes |
| Today | + log a meal (tap → camera, hold → sheet) | 52 × ~200 | 88% | yes |
| Today | diary rows | 59 (1-line) / 84 (2-line), full width | 36–50% | fine (secondary) |
| Today | still-open draft row | 59, full width | 62% | yes |
| Today | this week · 1,443 a day | 44 tall (slop 8), ~180 wide | 74% | yes |
| Sheet (11) | four rows | 52, full width | 74–95% | yes |
| Sheet (11) | backdrop (close) | the rest of the screen | 0–67% | yes (also hardware back) |
| Past day | today · week (dock) | 44, "week" ≥ 44 wide | 88% | yes |
| Week | chart columns | 160 × 49 | 55–71% | yes (was 24–42%) |
| Week | day letter + kcal | ≥ 44 × 49 | 71–77% | yes (was 43–48%) |
| Week | today · targets (dock) | 44 | 88% | yes |
| Targets | fields | 48, disabled until loaded | 16–41% | fine (keyboard lifts the bar) |
| Targets | cancel / save | 44 / 52 | 95% | yes; save quiet until dirty |
| Re-log | favourites rows | 44–61 | 16–31% | reach fails for the one-tap path (deferred) |
| Re-log | recent rows | 59–84 | 42–88% | yes |
| Re-log | logged · undo (bar line) | 44 tall, ~39 wide | ~91% | yes (defensible) |
| Re-log | cancel / done | 44 / 52 | 95% | yes |
| Results | eaten at · change / keep | 44 (slop 12) × ≥ 44 | 36% | fine (secondary) |
| Results | −1h · −5 · +5 · +1h (open) | 44 × ≥ 44 | ~40% | yes |
| Results | breakfast · lunch · dinner · snack | 44 tall, word-wide | 40% | yes |
| Results | inline ½ · 1 · 2 | 44 × 36, 0 overlap | 52–82% | yes |
| Results | quick-add phrases · + something else | 44 (20 + slop), ≥ 70 wide | 66–69% | yes |
| Results | save as favourite · delete this meal | 44, touch | 78% | yes |
| Results | let it go / log it · cancel / save | 44 / 52 | 95% | yes; caption line constant, pill never moves |
| Analysing | let it go | 44 | 95% | yes (two taps) |
| Text | field | the page: title → bar | 10–87% | yes |
| Text | cancel / write it down | 44 / 52 | 95% | yes |
| Camera denied | "settings" in sentence | 25 tall | 12% | below 44 (shouldFix 11); library pill at 95% |
| Scan denied | "describe it" in sentence | 25 tall | 14% | below 44 (shouldFix 11) |
| Scan denied | cancel / allow the camera | 44 / 52 | 95% | yes |
| Scan | × close | 44 + slop 8 | top | ok (cancel also at bottom) |
| Scan (product) | grams field · chips | 44 | sheet | yes |
| Scan (product) | edit first / add to today | 44 / 52 | sheet foot | yes (**verify** keyboard) |
| Tab bar | garden / food | 56 | 97% | yes |

`DiaryRow` geometry is unchanged from round 5 (`minHeight: size.row`, `paddingVertical: space.sm`, body 25 + caption 18); the draft variant draws a `width: kcalColumn` empty `View` where the number would be, so its title column is the same width as the meal rows'. `LogSheet` rows are `minHeight: size.sheetRow` (52) with a `Rule` between, the sheet's bottom padding is `max(inset, 24) + 8`, and the drag handle is `accessibilityElementsHidden`. The `WeekChart` letter row is a `Pressable` per day, `flex: 1`, `minHeight: size.row`, role button, label `dayLabel(d)`; the column overlay has the same labels but is hidden from assistive tech.

## 3. Journeys (taps from app open on Today; system-sheet taps in brackets)

**(a) Photo → confirmed, one item at ½ portion** — **3 taps + [2]** (was 4 + [2]).
1 "+ log a meal" (88%) → camera opens directly (`/food/log?mode=camera`) · [shutter, use photo] · 2 "½" on the row (52–82%) · 3 "log it" (95%).
After the photo: **2 taps**. Verdict: **passes, now from app open.** The first-ever tap also raises the camera permission dialog (shouldFix 2). Cancelling the camera returns to Today (`router.back()` when the picker returns nothing); denial lands on "the camera is off" with the library pill (shouldFix 3). Swipe-back from the editor leaves a photo draft, which Today's "still open" row can finish (journey g).

**(b) Re-log "usual breakfast" (+ undo)** — 3 taps to logged; undo is a 4th in the bar (unchanged count, better reach).
1 "other ways" (dock, 88%) or hold the pill · 2 "recent & favourites" (sheet, ~81%) · 3 "usual breakfast" (31%) → "logged usual breakfast · undo" in the bar's line (~91%), "cancel" gives way to "done" · 4 "undo".
Verdict: **one tap on its page; three from open.** Taps 1 and 2 are both in the bottom 40% now (the old sheet row was at ~69%). Cold open: both sections breathe as `LoadingRows`; no empty copy flashes (round-5 shouldFix 4 closed).

**(c) Text "two eggs on sourdough"** — 4 taps + typing (unchanged).
1 "other ways" · 2 "describe it" (sheet, ~87%; the field auto-focuses) · type · 3 "write it down" · 4 "log it".
Verdict: **passes** (2 after typing). The `mounted` guard from round 5 still holds; `LogSheet` waits for its slide before pushing, so the describe page does not open under a closing sheet.

**(d) Barcode → add** — 3 taps (+1 and [Allow] on first run; unchanged).
1 "other ways" · 2 "scan a barcode" (sheet, ~93%) · (auto-scan, "looking it up…") · 3 "add to today" → "logged <product> · undo", "scan another" / "done".
Verdict: **passes.** Denied: "describe it" in the sentence, "cancel" + "allow the camera" in the bar (10).

**(e) Edit yesterday's meal time** — 6 taps, **three above the midline** (was four).
1 "week" (dock, 88%) · 2 "s" letter block (74%) or its column (55–71%) · 3 the meal row (mid-page) · 4 "change" (36%) · 5 "−1h" (~40%) · 6 "save" (95%; filled only once the time has moved).
Verdict: **still the slowest journey by the plan's own choices (closed steppers), and now every navigation tap in it is under the thumb.** "save" → `router.back()` → the day page; its "today" is `goToday`; day ↔ week `navigate`, so the stack stays Today → week → day.

**(f) Change kcal target** — **4 taps + typing** (was 3).
1 "week" (dock, 88%) · 2 "targets" (dock, 88%) · 3 energy field (selects all on focus) · type · 4 "save".
Verdict: **passes, one tap dearer, and the only journey this round made longer.** The cold-open guard holds (fields disabled and breathing until `loaded`; "save" quiet and disabled until `loaded && changed && valid`). shouldFix 1 gives it back its tap from the number on Today.

**(g) New · finish or let go of a still-open photo** — finish: 1 + 2; let go: 1 + 2 (during the wait) or 1 + 2 (after it).
1 the draft row (62%) → `log/[mealId]` reads the plate (`AnalyzingState`, "let it go" at 95%, two taps) → editor · 2 "½"/edits as needed · 3 "log it". To let it go: 1 the row · 2–3 "let it go" twice in the analysing bar or the editor bar.
Verdict: **nothing trapped, nothing lost in one slip; but discarding is behind an AI call** (shouldFix 4). The round-5 row did it from Today in two taps with no network.

Against the rubric: photo ≤ 3 taps passes from app open; portion links and re-log are one tap on their pages; the only top-only actions left are the inline sentence links, each with a bar alternative two taps away; there is no wrong destination in the module.

## 4. Round-5 resolution

### mustFix

None were listed.

### shouldFix

| # | Round-5 item | Status | Evidence |
|---|---|---|---|
| 1 | Re-log "kcal" caption over the thumb slot | **Resolved (deleted)** | `relog.tsx` has no caption and a comment saying why ("No unit over the column"); 03 shows the figures in their column with nothing above them. `DiaryRow`'s doc says the unit is never said on the row or as a header. |
| 2 | Week reach: letters at ~45%, lower half empty | **Resolved** | `week.tsx`: `chartBlock` is `justifyContent: 'flex-end'` with `minHeight: available` (viewport − padding − headline − gap − dock); 02 shows the columns at 55–71% and the letter + kcal row at 71–77%. On a short screen the block takes its own height and the page scrolls (then the dock edge draws). |
| 3 | Week VoiceOver: two stops per day | **Resolved** | `WeekChart`: the column overlay is `accessibilityElementsHidden` + `importantForAccessibility="no-hide-descendants"`; the letter `Pressable`s are `accessibilityRole="button"` with `dayLabel(d)`. One stop per day. Web caveat in new shouldFix 9. |
| 4 | Favourites: "nothing saved yet…" before loaded | **Resolved** | `relog.tsx`: `!loaded ? <LoadingRows /> : saved.length === 0 ? <note> : <rows>`. |
| 5 | Dock has no edge | **Resolved (conditional)** | `Dock` takes `edge`; `DayPage` and `week.tsx` pass `overflows = viewportH > 0 && contentH > viewportH + 1`; a `Rule` is drawn absolute at the dock's top, inset `space.lg`. No screenshot overflows, so not seen; **verify** visually on a long day. |
| 6 | Favourites at 17–38% | **Deferred (lead)** | Carried as new shouldFix 6. |
| 7 | Private `LoadingRows` in relog | **Resolved** | `relog.tsx` imports `LoadingRows` from `@/features/food/components/EmptyDay`; no local skeleton remains. |
| 8 | Direct `router.dismissTo('/food')` on missing-meal pages | **Resolved** | Both `log/[mealId].tsx` and `meal/[id].tsx` import `goToday` from `nav.ts` and use it on the "today" pill. `grep dismissTo` finds only `nav.ts`. |
| 9 | Favourite long-press grows the row under the finger | **Open** | `FavouriteRow` still sets `caption` only when armed, so arming adds the 18pt caption line. Minor; not in the plan. |
| 10 | Inline sentence links ~25pt | **Open (by decision)** | Unchanged; carried as shouldFix 11. |
| 11 | Re-log / barcode: time guessed from the clock, no "eaten at" in the undo state | **Open** | Unchanged (`guessMealType(new Date()…)`); "edit first" and the meal's page fix it after the fact. |
| 12 | Verify on device | **Verify** | Carried as shouldFix 12, with the new `LogSheet` Android timer and the pill's long press added. |

Also checked from the round-6 plan: (1) the pill pushes `/food/log?mode=camera` and `onLongPress` lifts the sheet; the dock is "week · other ways" and "other ways" lifts the same sheet; the camera row is gone from `ROWS` (now four rows). (3) The draft is a `DiaryRow` with `kcal={null}` (an empty `kcalColumn` cell), the time as caption, the thumb in the thumb column, drafts counted in `hasPhotos`, and no "let it go" on Today. (4) The mono rule is written beside `type.link` in `tokens.ts` and the week's kcal under the letters is `variant="link" tone="soft"` with no override. (6) `WeekLine` is drawn only when `week.loggedDays > 0`, is a `Pressable` link with a 44pt minimum height and a spoken label, and goes through `goWeek`. (7) All four UX leftovers land as described.

## 5. Verdict

**At the bar from this chair: 9.78 overall, `mustFix: []`.** The flow change is the right one and it is built properly: the camera is one tap, the four other ways keep a visible door in the dock at thumb height, the long press is a shortcut nobody has to find, and the sheet waits for its own slide before it navigates. The week page finally puts its targets where the rubric asks, the draft is the diary's own row with a label a screen reader can use, and every round-5 fix the plan promised is in the code rather than near it. The three things I would still change before calling the module finished are small and local: a door to targets from the number on Today (one `Pressable`), the camera permission sentence in the journal's voice (one `app.json` entry), and a way to let a mistaken photo go without first asking the model to read it (a long press on the draft row, which `DiaryRow` already supports). None of them is a violation; all of them are a short morning.
