# Round 2 · UX review (flows, taps, reach, states)

Reviewed from the twelve screenshots in this folder (390×844 @1.2, so y% below is from the 1013px frame) plus the route code under `src/app/(app)/food/**`, the components under `src/features/food/components/**`, `src/components/{Tabs,Chips,Button,LinkLabel,Voice,Screen,TextField}.tsx`, `src/features/food/store.ts` and `src/features/food/demo/db.ts`. The browser was owned by another process, so tap counts are traced from code paths, not measured; the "2:10 am" seed times are a known demo artefact and are ignored.

Round 1 was 7.4 with seven mustFix items. Five are fully resolved, one is half resolved (the BACK pill is gone, the unguarded edit-mode cancel is not), and one is untouched (week / goals / today are still top-right-only links). Two new problems arrived with the new features: the draft row's two links overlap in hit area, and the re-log undo sits at the very top of the page on a five-second timer.

## 1. Scores

| # | Dimension | Weight | Score | Why |
|---|---|---|---|---|
| 1 | Tone compliance | 2 | 9.5 | Every visible string is a plain fact in a journal voice ("still open", "five days written", "let it go"); the only slips are factual, not shaming: "nothing was saved" on the describe page is untrue, and "the last fortnight is still blank" quietly counts absence. |
| 2 | Journal feel | 2 | 8.5 | One bar per screen, serif diary rows with a time margin, breathing instead of spinners; the editor's five identical ½·1·2 pill trios marching down the page are the one place it reads as a control panel again. |
| 3 | Consistency | 1.5 | 8 | One Chip, one LinkLabel, one pill size, lowercase everywhere; but there are still two bottom-bar components (`EntryBar`, `BottomBar`) doing one job, the re-log bar has no primary until something is logged, the draft row spaces its links at 4pt where every other pair uses 8, and the scanner overlay colours invert in dark mode. |
| 4 | Hierarchy | 1.5 | 9 | Day total > macro row > rows; week average > chart > day rows; photo > time/type > items > totals in the editor; favourites before recent. The eye lands right on every page. |
| 5 | Logging speed | 1 | 9 | Photo → confirmed with one correction is 2 taps after the shutter; re-log and barcode are one tap on their pages; the only slow path is editing yesterday's time (6 taps, one of them the "change" reveal). |
| 6 | One-handed use | 1 | 6 | Bottom bars, hidden tab bar and the pinned Save are real wins, but the rubric says "no top-right only actions" and week / goals / today still are; the five-second undo lives at 13% from the top; the one-tap favourites sit in the top third; the inline pills are 32×~36pt. |
| 7 | Craft | 1 | 7.5 | Empty, loading, denied and failed states exist on every screen, but a failed describe leaves an orphan "note" draft while telling you nothing was saved, "describe it instead" is clipped to "describe" in the denied bar, "let it go" and "discard" destroy with no arm and no undo, and the meal page is blank paper while photos load. |

**Weighted overall: 8.4 / 10** ((9.5·2 + 8.5·2 + 8·1.5 + 9·1.5 + 9 + 6 + 7.5) / 10 = 8.40). **Δ vs round 1: +1.0.**

Not done: two reviewers ≥ 9.5 with no mustFix.

## 2. Fixes

### mustFix (by impact)

1. **Today · "finish" / "let it go" · overlapping hit areas on a destructive link.** `DraftRow` puts the two `LinkLabel`s in a row with `gap: xs` (4pt); each has `hitSlop: 8`, so their touch areas overlap by 12pt and a tap on the right edge of "finish" lands on "let it go", which calls `discardDraft` immediately, with no arm, no undo, and `.catch(() => {})` swallowing any failure. The photo is gone. Fix: `gap: t.space.lg` between the two (or put "let it go" on its own line), arm it like delete ("tap again to let it go"), or show the 5 s undo line after it.

2. **Today / day / week · "week", "goals", "today" · still top-right only.** Round-1 mustFix 6 was not actioned: `TodayHeader` renders the links at 7% from the top and nothing mirrors them in the bottom 40%. The rubric names this as a non-negotiable. Fix: swipe left/right between today ↔ week ↔ previous days (they are pages of the same journal), and put "goals" as a quiet link in the bar beside "+ log a meal" (the `LogButton` dock has the whole left half free). If the header links stay, they are secondary and fine, but not the only way.

3. **Meal editor (edit mode) · "cancel" · drops unsaved edits silently.** `meal/[id].tsx` passes `onCancel={() => router.back()}`; `MealEditor` tracks no dirty state, so after changing a portion, the time and the meal type, one tap on "cancel" (or the stack's swipe-back) throws it all away. Round-1 mustFix 5 asked for a guard. Fix: diff `items / mealType / eatenAt` against the props and arm cancel when dirty ("tap again to leave without saving"), the same two-tap rule `delete this meal` already uses.

4. **Re-log · "logged usual breakfast · undo" · five seconds, at the top of the page.** `EntryPage` renders `notice` under the header (y ≈ 13%), `UNDO_MS` is 5000, and the timer does not pause for anything. The one time-critical tap on the page is the furthest from the thumb; on a long favourites list it may even be scrolled off. Fix: render the undo line in `EntryBar`'s `line` slot (it exists for exactly this), extend to 8 s, and keep it until "done" is tapped rather than racing the clock.

5. **Describe · failed analysis · orphan draft and a false line.** `text.tsx` calls `createDraft('text')` before `analyze`; when analysis fails the draft stays, the bar says "nothing was saved, so try once more", and "try again" creates a second draft because the id is not kept in state. Today then grows a "still open · note from 4:42 pm" row per attempt, whose "finish" opens an empty editor saying "add what was on the plate". Fix: keep the created id in a ref and reuse it on retry (as `log/index.tsx` does), discard it on cancel, and make the copy true.

### shouldFix (by impact)

1. **Results / edit · inline ½ · 1 · 2 · 32pt tall, ~36pt wide.** `Chip size="sm"` is `minHeight 32` with `paddingHorizontal 12` round a one-glyph label; `hitSlop {top 6, bottom 6}` brings the height to 44 but the width stays ~36 and there is no horizontal slop, so three narrow targets sit 8pt apart. Acceptable as secondary targets only if the width is fixed: `minWidth: 44` on the sm chip (the row has the room) and `hitSlop: 6` on all four sides.

2. **Log sheet · "recent & favourites" · third row, still a detour.** The fastest path is one tap once you are on its page, but it is 3 from app open and the sheet buries it between two camera rows. Round-1 shouldFix 1 asked for the top favourites inline in the sheet. Fix: three favourite rows at the top of the sheet (one tap, undo line in the sheet), then the five ways in.

3. **Re-log · favourites · the one-tap rows are in the top third.** `favourites` renders first in a top-anchored ScrollView, so "usual breakfast" is at 33% while the bar below has only "cancel". Fix: anchor the list to the bottom (`justifyContent: 'flex-end'` with the bar) or put favourites as a row of chips in the bar's `line` slot.

4. **Results (confirm) · "discard" · one tap deletes the photo.** `onDiscard` runs `discardDraft` with no arm; the camera shot was never saved to the library, so the link destroys the only copy. Same for the "cancel" link on `AnalyzingState`, which is labelled as a cancel but behaves as a discard. Fix: arm both ("tap again to discard"), or save camera shots to the library.

5. **Scan (denied) · "describe it instead" · clipped to "describe".** Screenshot 10 shows "cancel · describe" and the pill; `EntryBar`'s links column has `flexShrink: 1` and the label is "describe it instead". Fix: shorter label ("type it") or let the links wrap under the pill.

6. **Re-log / scan · meal type and time are guessed from the clock.** `relog(items, guessMealType(now))` files "usual breakfast" at 2 pm as lunch at 2 pm, with no way to say "this was this morning". Fix: a quiet "eaten at 2:05 pm · change" line in the undo state (the `TimeLine` component already exists), or let "edit first" from the undo line open the meal.

7. **Results · quick-add phrases · 44pt tall, touching.** `QuickAddLine` separates "+ oil 1 tsp" and "+ oil 1 tbsp" with a 4pt-margin dot, so two full-height targets abut and the wrong oil is one slip away; nothing acknowledges the add beyond a row appearing above. Fix: `gap: sm` between phrases and a brief "added" flash on the phrase.

8. **Editor (edit mode) · time chips behind "change".** Editing yesterday's time is 6 taps because the four nudges are hidden behind a reveal. In edit mode the time is the most likely thing being edited. Fix: show the chips by default in edit mode; keep the reveal in confirm mode.

9. **Scan · overlay colours come from the theme.** The scanner backdrop, close button and "cancel" use `t.color.ink` / `paperRaised`; in dark mode that is a cream scrim with dark text over a live camera feed. Fix: fixed scrim tokens (`overlay`, `onOverlay`) that do not flip with the scheme.

10. **Meal page · blank paper while photos resolve.** `meal/[id].tsx` returns `<Screen>{null}</Screen>` until `photos !== null`; on a real signed-URL round trip that is a white flash before the editor. Fix: render the editor with a breathing 4:3 placeholder, as `AnalyzingState` does.

11. **Editor · items low on the page under the keyboard.** `MealEditor` wraps a ScrollView in `KeyboardAvoidingView` but nothing scrolls the focused grams field into view (`automaticallyAdjustKeyboardInsets` on iOS, or `scrollTo` on focus). The last item's editor can sit under the keyboard. Fix: `automaticallyAdjustKeyboardInsets` on the ScrollView.

12. **Camera denied · "you can turn it on in Settings" with no door.** `log/index.tsx` says it but offers only "choose from library". Fix: a `LinkLabel` "open settings" → `Linking.openSettings()`.

13. **Week · no error state.** `DayPage` shows the store `error`; `week.tsx` reads `loaded` only, so a failed load shows "nothing written this week yet", which is untrue. Fix: the same error line.

14. **Re-log · "the last fortnight is still blank".** The one string that counts what is missing. Fix: "the first meal you log will show up here."

15. **Scan miss · barcode not kept.** "photograph the label" passes the hint (good) but the scanned code is dropped, so the resulting item has `barcode: null`. Fix: carry `code` into `/food/log?hint=label&barcode=…` and onto the item.

16. **Tab bar · tapping the active tab.** The `TabBar` comment claims it pops the section to the top; the code calls `navigateToTab` unconditionally and the behaviour on an already-active nested stack is not verifiable from the installed `expo-router` build. Confirm in the browser; if it does not pop, round-1 shouldFix 11 stands.

### No-shame string audit

Every visible string in the module was read against the rules (no red, no warnings, no "over", no good/bad, no streaks, no counting what is missing). None fail. On the line: "the last fortnight is still blank" (re-log, counts absence) and "nothing was saved" (describe, untrue rather than shaming). "still open", "let it go", "five days written", "a day, on average", "~ rough guess", "looking at your plate…", "taking a while…", "these are yours to change whenever." and "the camera is off" all read as the journal. The `danger` colour is not used anywhere in the module; over-target hairlines clamp at full and the number says the rest.

### Target and placement audit (44pt, bottom 40% = y ≥ 506pt ≈ 60% of the frame)

| Screen | Element | Size | y from top | OK? |
|---|---|---|---|---|
| Today | week / goals | 44 (minHeight + slop) | 7% | **reach fails** (rubric: no top-right only) |
| Today | meal rows | 60 | 38–47% | fine (secondary) |
| Today | finish / let it go | 44 each, 4pt apart, slop 8 | 62% | **overlap** (mustFix 1) |
| Today | + log a meal | 48 × 200 | 88% | yes |
| Log sheet | 5 rows | 52 | 68–93% | yes |
| Re-log | favourites rows | 52 | 18–33% | **reach fails** for the one-tap path |
| Re-log | recent rows | 52 | 44–88% | yes |
| Re-log | undo line | 44 | 13% | **reach fails**, 5 s |
| Re-log | cancel / done | 44 / 52 | 95% | yes |
| Results | eaten at · change | 44 | 38% | fine (secondary) |
| Results | meal-type chips | 44 | 45–51% | size yes |
| Results | inline ½ · 1 · 2 | **32 × ~36** (+6 slop vertical) | 69%, 83% | **width fails** |
| Results | quick-add phrases | 44 × text, touching | 64–69% | size yes, gap no |
| Results | discard / log it | 44 / 52 | 95% | yes |
| Edit | save as favourite / delete | 44 | 79% | yes |
| Edit | time chips (after "change") | 44 | ~45% | size yes |
| Text | field | 200+ | 12–36% | fine |
| Text | cancel / write it down | 44 / 52 | 95% | yes |
| Scan | × close | 44 | top | ok (cancel also at bottom) |
| Scan denied | cancel / describe / allow | 44 / 52 | 95% | yes, label clipped |
| Goals | fields | 45 | 20–42% | fine |
| Goals | cancel / save | 44 / 52 | 95% | yes (pinned; round-1 fixed) |
| Week | chart columns | 112 tall | 24–38% | fine (secondary) |
| Week | day rows | 44 | 50–83% | yes |
| Week / day | today | 44 | 7% | **reach fails** |
| Tab bar | garden / food | 56 | 97% | yes |

Dark mode (screenshots 02–05, 11): every token has a dark value and nothing breaks; the accent pill, thumbnails, hairlines and the disabled outlined Save all hold. The one dark-mode defect is code-only: the scanner overlay (shouldFix 9).

One bottom bar: confirmed. `FOOD_TAB_BAR_ROUTES` is `{index, week, day/[day]}` and `food/_layout` sets the food tab's `tabBarStyle` from the focused segment; `TabBar` returns null when the focused route hides it. Screenshots 04–10 show no tab bar; 01–03, 11 show it. Today's compact pill sits 16pt above the bar and no longer reads as a second bar.

Draft re-analysis on open: confirmed. `log/[mealId].tsx` computes `needsReading` (photos, no items, no cached analysis), waits for signed URLs, runs `analyze` once, shows `AnalyzingState` with the breathing photo, "looking at your plate…", "taking a while…" after 8 s and a cancel link; failure shows "couldn’t read that one. try again, or describe it?" with discard / describe it / try again.

## 3. Journeys (taps from app open on Today; system-sheet taps in brackets)

**(a) Photo → confirmed, one item at ½ portion** — 4 taps + [2]. 
1 "+ log a meal" · 2 "take a photo" · [shutter, use photo] · 3 "½" on the row · 4 "log it". 
After the photo: **2 taps**; a second correction is 3. The result page shows "eaten at 10:41 pm · change" before anything is saved (round-1 shouldFix 4 fixed). Verdict: **passes**. Caveats: the ½ pill is 32×~36pt; the swipe-back gesture still leaves a draft, which is now fine because the "still open" row can finish or release it.

**(b) Re-log "usual breakfast" (+ undo)** — 3 taps to logged, 4 back on Today; undo is a 4th tap at 13% from the top within 5 s. 
1 "+ log a meal" · 2 "recent & favourites" · 3 "usual breakfast" → logged, "logged usual breakfast · undo" under the title, bar becomes "done" · 4 "done". 
Verdict: **one tap on its page, as the rubric asks; three from open**. The undo exists (round-1 shouldFix 6) but is in the wrong place on too short a clock (mustFix 4). Meal type and time are still guessed from the clock (shouldFix 6).

**(c) Text "two eggs on sourdough"** — 4 taps + typing. 
1 "+ log a meal" · 2 "describe it" (field auto-focuses) · type · 3 "write it down" (bar lifts above the keyboard via `KeyboardAvoidingView`) · 4 "log it". 
Verdict: **passes** (2 after typing). The failure path is the problem: a failed analysis leaves an orphan draft and says it didn't (mustFix 5).

**(d) Barcode → add** — 3 taps (+1 and [Allow] on first run). 
1 "+ log a meal" · 2 "scan a barcode" · (auto-scan, "looking it up…") · 3 "add to today" → logged, "logged <product> · undo" inside the sheet with "scan another" / "done". 
Verdict: **passes**; "add to today" now adds to today (round-1 shouldFix 3 fixed) and the undo line is in the sheet, within reach, which is exactly where re-log's should be. "edit first" remains as the secondary link.

**(e) Edit yesterday's meal time** — 6 taps, three of them in the top half. 
1 "week" (top-right) · 2 "sun 6 dec" row (or the s bar) · 3 the meal row · 4 "change" (38%) · 5 "−1h" · 6 "save". Save returns to the day page, not Today, which is right. 
Verdict: **now possible** (round-1 mustFix 1 fixed) but the slowest journey: the "change" reveal costs a tap (shouldFix 8), and the entry is top-right only (mustFix 2). Cancel on this page discards changes silently (mustFix 3).

**(f) Change kcal target** — 3 taps + typing. 
1 "goals" (top-right) · 2 energy field (selects all on focus, no backspaces) · type · 3 "save" (pinned bottom bar, disabled until changed). 
Verdict: **passes**; round-1 shouldFix 7 fully fixed. The entry is still top-right only.

Against the rubric: photo ≤ 3 taps after the shutter passes with room to spare; portion chips are one tap; re-log is one tap on its page. The remaining flow debt is reach, not count.

## 4. Round-1 mustFix resolution

| # | Round-1 mustFix | Status | Evidence |
|---|---|---|---|
| 1 | Week · past days are dead ends | **Resolved** | `week.tsx` rows and `WeekChart` columns call `openDay` → `/food/day/[day]`; `DayPage` renders the same page for a past day with "today" back-link and no log pill (screenshot 03). |
| 2 | Today · a draft that cannot be finished | **Resolved** | `log/[mealId].tsx` `needsReading` → `analyze` on open, `AnalyzingState` with cancel and the 8 s "taking a while…", failed state with try again / describe it / discard. |
| 3 | Today · "unfinished · Meal" says nothing | **Resolved** | "still open" section, 44pt thumbnail, "photo from 4:42 pm", "finish" and "let it go" (screenshots 01, 11). New defect on the same row: mustFix 1. |
| 4 | 26pt chips | **Resolved** | `Chip` md is `minHeight 44` for meal type, time nudges, barcode portions and the expanded portion row. Inline sm pills are 32pt by design (shouldFix 1 on width). |
| 5 | BACK pill; edit-mode cancel drops edits | **Half** | No BACK anywhere; one quiet "discard" / "cancel" in the bar. Edit-mode cancel still `router.back()` with no dirty guard (mustFix 3). |
| 6 | week / goals top-right only | **Not resolved** | `TodayHeader` links unchanged at 7%; no swipe, no mirror in the bottom 40% (mustFix 2). |
| 7 | Two stacked fixed bars | **Resolved** | `FOOD_TAB_BAR_ROUTES` + `tab.setOptions` hide the tab bar on every flow route; `BottomBar` / `EntryBar` is the only edge on those screens (screenshots 04–10). |

Round-1 shouldFix, briefly: 2 (inline portions), 3 (barcode adds directly), 4 (eaten-at in confirm), 5 (per-meal `eaten_tz`, `mealDay` uses it), 6 (undo, placement aside), 7 (Save pinned, select on focus), 8 (analysing cancel + slow line), 9 ("+ photo" chip in camera mode, up to 4), 10 ("five days written"), 12 ("still open"), 13 (label hint) are done. 1 (favourites inline in the sheet) is partial: moved from fifth to third and set in ink, not inline. 11 (active tab pops) is unverified.

## 5. Three changes that would make the next round feel effortless

1. **Put every time-critical or destructive link where the thumb already is.** The undo line belongs in the bar's `line` slot (scan already does this); "let it go" and "discard" should arm before they act; "finish" / "let it go" need the same 8pt gap every other pair has. One afternoon, and mustFix 1, 3, 4 and shouldFix 4 are gone.

2. **Make the journal turnable.** Today ↔ week ↔ yesterday as horizontal pages (swipe, or ‹ › in the dock beside "+ log a meal"), "goals" as a quiet link in the same dock. The header links can stay as a second way in. This closes the last round-1 mustFix and takes journey (e) from six taps with three top-half reaches to four taps, all low.

3. **Let the sheet know your answer.** Three favourite rows at the top of the log sheet, each one tap with the undo in the sheet, then the five ways in. "usual breakfast" becomes two taps from app open and never leaves Today.
