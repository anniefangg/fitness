# Round 1 · UX review (flows, taps, reach, states)

Reviewed from the ten screenshots in this folder (390×844 @2×) plus the route and component code under `src/app/(app)/food/**`, `src/features/food/components/**`, `src/components/Tabs.tsx` and the demo layer in `src/features/food/demo/db.ts`. I could not drive the browser this round, so tap counts are traced from code paths, not measured.

What the demo fakes, and what that hides: `analyzeMeal` returns a canned guess after 350 ms regardless of the photo, uploads are no-ops, barcode lookup is a fixed table, and the seed is built in `Europe/London` while the device is `America/Chicago`. The real analysis will take 5–15 s, so the loading state is being judged generously here (see shouldFix on the analysing screen).

## 1. Scores

| # | Dimension | Weight | Score | Why |
|---|---|---|---|---|
| 1 | Tone compliance | 2 | 9 | Every string reads as plain fact; the only nudges are "unfinished" and "5 of 7 days logged", which quietly count what was missed. |
| 2 | Journal feel | 2 | 8 | Today, week and the result page are calm paper, but two stacked bars at the bottom of the editor and the uppercase BACK / LOG IT / SAVE pills read as an app toolbar rather than a page. |
| 3 | Consistency | 1.5 | 7 | Three different ways to leave a page (BACK pill top-left, "today" link top-right, "cancel" button at the bottom), three chip heights (26pt meal/portion chips, 44pt quick-add chips, 44pt time steppers), and the barcode sheet says "add to today" when it only opens another confirm screen. |
| 4 | Hierarchy | 1.5 | 8 | Week average > day total > meal > item holds on every screen; the result page's headline is the photo, which is right, but the primary question ("is this estimate right?") is answered by rows you must expand to act on. |
| 5 | Logging speed | 1 | 6 | Photo → confirmed is 3 taps after the shutter only when you accept the guess; a ½ portion costs an expand first, re-log is 3 taps not 1, barcode confirms twice, and an unfinished photo draft cannot be re-analysed at all. |
| 6 | One-handed use | 1 | 4 | Week and goals live top-right only, BACK lives top-left, meal-type and portion chips are 26pt tall, the goals Save sits mid-screen, and the tab bar stays under the editor's own fixed bar. |
| 7 | Craft | 1 | 7 | Empty, loading, denied and error states are all written, but the "unfinished · Meal" row says nothing about what it is, yesterday's meals are unreachable, and nothing shows the time a photo meal will be filed under until after it's saved. |

**Weighted overall: 7.4 / 10** ((9·2 + 8·2 + 7·1.5 + 8·1.5 + 6 + 4 + 7) / 10 = 7.35).

Not done: two reviewers ≥ 9.5 with no mustFix.

## 2. Fixes

### mustFix (by impact)

1. **Week · day rows · past days are dead ends.** Only today's meals are tappable; week rows (`week.tsx`) are plain text, so a meal eaten yesterday cannot be opened, re-timed or deleted. Fix: make each week row open a day page (`/food/day/[day]`) that reuses the Today list, or let the Today header step back a day.
2. **Today · "unfinished" row · a draft that cannot be finished.** The seed draft has a photo and no items; `log/[mealId].tsx` only re-runs analysis from the session cache, so opening it shows "nothing written down yet", LOG IT disabled, and no way to analyse the photo. Fix: when a draft has `photo_paths` and no items, run `analyze` on open (or show one "read the plate" button) and show the AnalyzingState.
3. **Today · "unfinished" row · says "Meal", nothing else.** `mealTitle` falls back to the word "Meal"; the row has no thumbnail, no time, no discard. Fix: show the photo thumbnail, "photo · 12 min ago", and both "finish" and a quiet "let it go" so a stray draft can be cleared without opening it.
4. **Results / meal editor · meal-type and portion chips · 26pt targets.** `Chips` uses `paddingVertical: xs (4)` with a label font, so every chip the ≤3-tap rule depends on is under 44pt. Fix: `minHeight: 44` on `Chips` (or 36 + `hitSlop`), matching `QuickAddChips`.
5. **Results · "BACK" pill · top-left, and it is not what it looks like.** In confirm mode `router.back()` after a `router.replace` lands on Today and leaves the draft behind as "unfinished"; in edit mode it drops unsaved edits with no guard. Neither is discard, yet "discard" also exists further down. Fix: drop the pill; keep one "discard" / "cancel" in the bottom bar next to LOG IT / SAVE, and in edit mode confirm before leaving with changes.
6. **Today · week / goals links · top-right only.** The rubric forbids top-right-only actions; these are at 7% from the top. Fix: horizontal swipe between today ↔ week (pages of a journal), and move goals to a quiet row at the foot of the week page or a long-press on the day total. If links stay, mirror them in the bottom 40%.
7. **Editor · two stacked fixed bars.** The editor's own fixed bar (totals + 56pt button + padding ≈ 110pt) sits on top of the 56pt tab bar, so ~165pt of the 844 is chrome and the content gets `paddingBottom: 144`. Fix: hide the tab bar on `food/log/*`, `food/meal/*`, `food/text`, `food/scan` the same way `dump` does (`tabBarStyle: { display: 'none' }`).

### shouldFix (by impact)

1. **Log sheet · "recent & favourites" · last and greyed.** It is the fastest path (1 tap to a logged meal) and it is both the bottom row and rendered `tone="soft"`. Fix: put it first, in ink; better, show the top three favourites inline in the sheet so "usual breakfast" is 2 taps from app open.
2. **Results · item rows · portion chips need an expand first.** The rubric says "portion chips are one tap". Fix: show ½ · 1× · 2× inline on each collapsed row (right of the numbers, or a horizontal strip under the row) and keep the expanded editor for grams, rename, remove.
3. **Barcode · ProductSheet · "add to today" then LOG IT.** The sheet already has grams and live macros; routing to the full editor is a second confirm. Fix: "add to today" confirms directly (relog path), with a "tweak first" quiet link to the editor.
4. **Confirm mode · no eaten-at shown.** A library photo defaults `eaten_at` to the EXIF time, but `TimeRow` only renders in edit mode, so the user cannot see or fix that the meal will be filed at 2:10 am until it's saved. Fix: show the time row in confirm mode too (read-only text with the steppers, same component).
5. **Timezone · days re-filed when you travel.** The client groups by `deviceTimeZone()` and `food_profile.timezone` is overwritten on every load, so after flying London → Chicago, last week's 7 am breakfasts move to the previous day in both the app and `daily_food_summary`. The demo's "2:10 am" is the symptom. Fix: store the zone (or offset) on each meal at write time and compute its day from that; use the device zone only for *new* meals and for "today".
6. **Relog · tap logs instantly with no undo.** Rows are 56pt in a dense list; a mis-tap files 509 kcal with no recourse but open → delete (two-tap confirm). Fix: a 5 s "logged usual breakfast · undo" line on Today after return.
7. **Goals · Save · mid-screen, and fields don't select on focus.** `Screen scroll` puts the spacer in a ScrollView, so Save sits at ~59% from the top (just outside the bottom 40%); editing 1900 → 2000 means four backspaces. Fix: pin Save in a bottom bar like the editor; `selectTextOnFocus` on `GoalField`.
8. **Analysing · no escape hatch.** With the real 5–15 s round trip the breathing photo has no cancel and no "taking a while". Fix: after ~6 s show "still looking… describe it instead?" and a discard.
9. **Camera mode · one photo only.** Camera takes a single shot and the results page has no "add another photo", though the handoff asks for several per meal. Fix: "+ photo" tile at the end of `PhotoStrip`.
10. **Week · "5 of 7 days logged".** Neutral words, but it counts the two blank days under the headline. Fix: "average over 5 days" or drop the count; blank days are already visible as stubs.
11. **Week / goals · "today" link top-right is the only back.** Tapping the active food tab does nothing (`navigateToTab` only when inactive). Fix: tapping the active tab pops to Today; plus the swipe from mustFix 6.
12. **Today · "unfinished" label.** The one string that implies owed work. Fix: "still open" or "from earlier".
13. **Scan · missing product → "photograph the label".** Sends the label through the meal-photo analyser, which will itemise it as a plate. Fix: pass a `hint: 'nutrition label'` (the Edge Function already accepts one) and keep the barcode on the item.

### No-shame string audit

Every visible string was checked against the rules (no red, no warnings, no "over", no good/bad, no streaks). None fail outright. Two sit on the line: **"unfinished"** (Today) and **"5 of 7 days logged"** (Week), both listed above. Protein's macro hue is a terracotta that a design critic may read as red-adjacent; flagging only.

### Target and placement audit (44pt, bottom 40% = y ≥ 506pt)

| Screen | Element | Height | Position | OK? |
|---|---|---|---|---|
| Today | + log a meal | 56 | 83–90% | yes |
| Today | week / goals | 44 (hitSlop) | 7% | reach fails |
| Today | finish | 44 | 64% | yes |
| Today | meal rows | 56 | 35–55% | fine (secondary) |
| Log sheet | 5 rows | 52 | 68–93% | yes |
| Results | BACK | 44 | 4% | reach fails |
| Results | meal-type chips | **26** | 44% | size fails |
| Results | portion chips (expanded) | **26** | varies | size fails |
| Results | quick-add chips | 44 | 50–60% | yes |
| Results | discard | 44 | 70% | yes |
| Results | LOG IT / SAVE | 56 | 85% | yes |
| Edit | −1h −5 +5 +1h | 44 | 45% | yes |
| Text | write it down / cancel | 56 / 44 | 80–90% | yes |
| Scan | × close | 44 | top | ok (cancel also at bottom) |
| Goals | Save | 56 | 56–62% | borderline, pin it |
| Tab bar | garden / food | 56 | 95% | yes |

## 3. Journeys (taps from app open on Today; system-sheet taps in brackets)

**(a) Photo → confirmed, one item at ½ portion** — 5 taps + [2].
1 "+ log a meal" · 2 "take a photo" · [shutter, use photo] · 3 tap the item row to expand · 4 "½" · 5 "LOG IT".
After the photo: **3 taps**. Meets the ≤3 rule only because nothing else was wrong; a second correction (say +oil) makes it 4. The rubric's "portion chips are one tap" is not met (they're two). Confusing state: the result page never shows the eaten-at time, and BACK silently leaves a draft.

**(b) Re-log "usual breakfast"** — 3 taps.
1 "+ log a meal" · 2 "recent & favourites" (bottom row, greyed) · 3 "usual breakfast" → saved, back on Today.
Rubric asks for one tap. No undo, no chance to pick a meal type (guessed from the clock: at 2 pm a "usual breakfast" is filed as lunch).

**(c) Text "two eggs on sourdough"** — 4 taps + typing.
1 "+ log a meal" · 2 "describe it" (field auto-focuses) · type · 3 "write it down" · 4 "LOG IT".
Two taps after typing: good. Nothing confusing except the whole screen scrolling the two buttons under the keyboard on short devices.

**(d) Barcode → add** — 4 taps (+2 on first run: "allow the camera", [Allow]).
1 "+ log a meal" · 2 "scan a barcode" · (auto-scan) · 3 "add to today" · 4 "LOG IT".
"add to today" does not add to today; it opens the editor. Should be 3.

**(e) Edit yesterday's meal time** — **not possible.**
Today lists only today's meals; Week lists days as text. The only route to yesterday's meal is "recent & favourites", which logs a copy. Intended path once mustFix 1 lands: 1 "week" · 2 yesterday row · 3 the meal · 4 "−1h" · 5 "SAVE" = 5 taps, with 1 and 2 top-right/top-half.

**(f) Change kcal target** — 3 taps + typing.
1 "goals" (top-right) · 2 tap energy field · [4× backspace] · type · 3 "SAVE".
Save is mid-screen; no "saved" acknowledgement, just a return to Today where the "of 1,900 kcal" line changes quietly (which is fine).

Verdict vs the ≤3-taps-after-photo rule: (a) passes at exactly 3 for a single correction, fails for two; (c) passes; (d) is one tap over; (b) is two taps over the one-tap re-log target; (e) fails outright.

## 4. Three flow changes that would make logging feel effortless

1. **Corrections on the row, not under it.** Put ½ · 1× · 2× (and a "~" for rough) inline on every result row, so the common fix is a single tap and the editor only opens for grams, renames and removes. Photo → confirmed with one correction becomes 2 taps after the shutter, two corrections 3.

2. **One sheet that already knows your answer.** Reorder the log sheet to: your three favourites (one tap each, logs immediately with an undo line), then "take a photo", "choose from library", "describe it", "scan a barcode". The usual breakfast is 2 taps from app open; photo stays 2. Hide the tab bar once a flow starts so the sheet's rows and the editor's bar are the only things under the thumb.

3. **One bottom bar, and the day is a page you can turn.** Every flow screen gets the same fixed bar: quiet "cancel/discard" on the left, totals in the middle, primary on the right; no BACK pill, no top-right links. Today ↔ Week ↔ previous days become horizontal pages (swipe or an arrow pair in the bar), so yesterday's meal is a swipe and a tap away, and the top of every screen is just the date and the serif title.
