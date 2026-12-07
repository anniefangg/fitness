# Design review · round 1 · food module

Reviewer: design critic (visual, tone, consistency). Inputs: the ten screenshots in this folder
(390×844 @2×), `docs/QUALITY_BAR.md`, `docs/PRODUCT.md`, `docs/research/competitors.md` §3/5/6,
the handoff's tone rules, and the source under `src/theme`, `src/components`,
`src/features/food/components` and `src/app/(app)/food`.

Short version: this is a clean, well-tokenised, tasteful **beige dashboard**. It is not yet a
journal. The bones are right (paper, Newsreader, Plex Mono, no red, no rings) but every page
leads with a number, the chrome is uppercase-mono pills and chips, and nothing on any screen
looks hand-made. The must-fix list is mostly consistency debt that one afternoon clears; the
proposals at the end are what would move the score past 8.

## 1. Scores

| # | Dimension | Weight | Score | Why |
|---|---|---|---|---|
| 1 | Tone compliance | 2 | **8** | No red, no warnings, over-target clamps quietly; loses points for "5 of 7 days logged" (a score), the app speaking as "I" on the camera page, and the invented "0p 0c 0f" notation, which reads as telemetry rather than a kind friend. |
| 2 | Journal feel | 2 | **5** | Paper and serif are there, but Today and Week both open with a 44pt number, the macro row is three progress bars, the week is a grey bar chart with an axis line, and every control is an outlined uppercase pill: a tidy dashboard, not a page. |
| 3 | Consistency | 1.5 | **4** | Eyebrows are "FOOD" on three screens and lowercase on four; buttons are uppercase except the one lowercase log pill; two chip heights on one screen; three different hairline weights; "446 kcal" vs "446" vs "150g" vs "62 / 120 g"; the link says "goals", the page says "targets". |
| 4 | Hierarchy | 1.5 | **6** | On the editor the photo is correctly the headline; on Today the number is the headline and the thumbnails are 56pt (principle 1 inverted); the week average, which should be the app's headline, is not visible from Today at all. |
| 5 | Logging speed | 1 | **7** | Photo → log it is three taps; portion chips and oil chips are one tap; but a favourite is three taps (pill → "recent & favourites" → row) against a target of two, and favourites have no presence on the day page. |
| 6 | One-handed use | 1 | **6** | Log pill, save and log-it live at the bottom; but every back/nav action is top-only (week/goals links top-right, BACK pill top-left), the time steppers and meal-type chips sit mid-screen, and the day page stacks 160pt of chrome at the thumb. |
| 7 | Craft | 1 | **4** | Ragged left edges on the targets fields, the "P" tile, a stock `ActivityIndicator` spinner, empty-day chart stubs that look like broken underlines, a target line drawn over the bars, 12px gaps that are not tokens, two pages that are 70% void on web. |

**Weighted overall: (16 + 10 + 6 + 9 + 7 + 6 + 4) / 10 = 5.8**

## 2. mustFix

Ordered by impact. Format: screen · element · what's wrong · what to do instead.

1. **Every flow screen (05, 06, 07, and by code 08, 09, relog) · tab bar + fixed action bar · two bars stack at the bottom.** The editor's totals+save bar sits on top of the garden/food tab bar; on Today the log pill floats above the tab bar too. ~160pt of chrome, two hairlines, two paper tones. A journal page has one edge. → Hide the tab bar on every route under `/food/*` except `index` and `week` (the `_layout` already has the `fullPage` trick for `dump`; apply it to the food stack, or move the flow routes out of the tab group). On Today, drop the pill into the tab bar's row or make it the only bar (see proposal 2).

2. **Draft results, Meal edit (05, 06) · "BACK" · a capitalised, uppercase, outlined pill at top-left reads as a tag, not navigation, and it's the only pill-shaped back in the app.** Week and Goals use a lowercase mono link ("today"). → One back idiom everywhere: a lowercase `LinkLabel` ("‹ today" or just "today"), top-left, 44pt hit area, plus a swipe-back. Never route `Button` for navigation.

3. **Relog, Describe, Camera-off (04, 08, 09) · "FOOD" eyebrow · uppercase, while Today/Week/Goals eyebrows are lowercase ("monday 7 december", "seven days", "a day").** Same `label` variant, three screens forgot the lowercase override. Root cause: `type.label` forces uppercase in `Text.tsx` and half the call sites undo it. → Make `label` lowercase by default and delete every `textTransform: 'lowercase'` override; if an uppercase label is ever wanted, that becomes the explicit opt-in. Then pick one eyebrow grammar (see shouldFix 1).

4. **All buttons · `Button` label casing · "SAVE", "LOG IT", "WRITE IT DOWN", "CANCEL", "SAVE AS FAVOURITE", "DELETE THIS MEAL", "ALLOW THE CAMERA" are uppercase; "+ log a meal" is lowercase; the whole product voice is lowercase.** Uppercase tracked mono on a 56pt green pill is the loudest thing in the app and it says "CANCEL". → Buttons use lowercase mono (or, better, serif medium 17 for the primary: "log it" in Newsreader on the green pill reads as a sentence, not a command).

5. **Today (01, 10) · the "P" monogram tile for typed/scanned meals · reads as an avatar/initial; it's the ugliest element in the set and it's on the home page.** → No tile for meals without a photo. Let the row hang left with the time as its leading column (diary style: `7:05 am  Porridge oats…  339`), or use a small ink glyph (a pen nib for typed, a barcode for scanned) drawn in the same hand as the tab bar glyphs. Never a letter.

6. **Draft results, Meal edit (05, 06, 07) · meal-type chips vs quick-add chips · two chip components on one screen, ~26pt tall vs 44pt tall, both uppercase, both cramped (4px gap), the quick-add ones wrap to two rows and the dashed "+ ADD AN ITEM" looks like a Figma placeholder.** → One `Chip` component, one height (36–40pt), lowercase, 8px gap, a hairline border or no border (selected = sunken paper, unselected = plain text). Quick-adds become a single quiet line of text links: "add oil 1 tsp · 1 tbsp · butter 1 tsp · something else".

7. **Goals (03) · number fields · the four fields' left edges are ragged (energy/protein/carbs/fat start at four different x positions) because the 72pt label column overflows for "protein".** This is the first thing the eye sees on the page. → Fixed label column wide enough for the longest word (or labels above fields), fields share one left edge, unit column right-aligned with a fixed width that doesn't crowd the screen edge ("kcal" is 12pt from the bezel).

8. **Week (02) · chart · uppercase "T W T F S S M" day letters are the only uppercase text on an otherwise lowercase page; empty days render as 2px stubs that look like broken underlines; the target line is drawn after the bars so it crosses in front of Saturday's bar edge to edge like an axis; bars are flat grey slabs.** → Lowercase letters (or "tue wed thu"), draw the target line *behind* the bars and only between the first and last bar, give empty days nothing (a blank is a blank, principle 6) or a faint dot at the baseline, and give logged bars a softer top (rx 6–8 on a narrower bar) so they read as marks on paper, not a histogram.

9. **Today (01) · "unfinished · Meal · finish" · the draft row shows the fallback title "Meal" in Title Case italic beside a lowercase "finish" link; the only capitalised word on the page is a placeholder.** → Title the draft by what it is: "a photo from 2:10 pm" or "1 photo, not written up yet", lowercase, with the thumbnail if there is one.

10. **Relog (04) · section labels "FAVOURITES" / "RECENT" · uppercase, and the recent list repeats AI titles in Sentence case while favourites are lowercase user names, so the page reads in three cases at once.** → Lowercase section labels (fixed by #3); render AI titles in the row with the first letter lowercased, or better, write the AI prompt so item names come back lowercase and stay that way everywhere (Today has the same "Grilled chicken breast" vs "post-spin lunch" mix).

## 3. shouldFix

1. **Headers · eyebrow grammar · "monday 7 december", "seven days", "a day", "FOOD" are four different kinds of thing (a date, a span, a unit, a section).** "a day / targets" reads like a broken sentence. → The eyebrow is always *when*: Today "monday 7 december", Week "1–7 december", Targets "every day", flow pages carry the date of the meal. Section names belong in the title.

2. **Today → Goals · naming · the link says "goals", the page says "targets", the handoff says "targets".** → "targets" everywhere, or "goals" everywhere; one word.

3. **Meal edit (06, 07) · per-item macro string "150g · 46p 0c 5f" in three macro hues · invented notation, colour-coded letters, unreadable at 12pt, and it's the single most dashboard-like element in the app.** The same string headlines the bottom bar ("446 kcal · 49p 9c 23f"). → Collapsed rows show name, portion, kcal only. Macros appear on expand, as words: "46 g protein · 0 g carbs · 5 g fat", one colour (soft ink). The bottom bar says "446 kcal" and, if needed, "p 49 · c 9 · f 23" in faint, not three colours.

4. **Meal edit (06) · "eaten at 7:05 am" with four circular steppers "−1h −5 +5 +1h" · looks like a remote control; four 44pt circles in a row for a value that rarely changes.** → The time is a tappable serif phrase ("eaten at 7:05 am"); tapping opens the native time picker in a sheet. If steppers must stay, two words: "earlier · later" with a long-press to repeat.

5. **Numbers · formatting · "785", "1,443", "446 kcal", "446", "248 kcal", "150g", "80g", "62 / 120 g", "1900" (goals input, no separator), "~88 kcal".** → One formatter: thousands separator always (`1,900`), a thin space before the unit (`150 g`, `446 kcal`), the unit shown once per context (list columns carry it in the header line, not on every row), the tilde hugs the number (`~88`). `formatKcal` exists; use it everywhere, including the goals inputs' display state.

6. **Week (02) · the day list under the chart · duplicates the chart with the same seven values, and "yesterday"/"today" sit inside a list of dated rows (tue 1 dec… yesterday, today) so the grammar breaks mid-list.** → Either the chart is tappable and the list goes, or the list becomes the shelf (proposal 3) and the chart goes. Dates consistently: "sat 5 dec, sun 6 dec, mon 7 dec" with today marked by weight, not by a different word.

7. **Week (02) · "average a day · 5 of 7 days logged" · "5 of 7" is a score; principle 6 says missing a day changes nothing.** → "average of the five days you wrote" or simply "average a day"; the chart already shows which days are blank.

8. **Today (01) · macro row · three thin progress bars with "62 / 120 g" above each is a mini gauge cluster.** Within tone (never red, clamps), but it is the second thing on the page and it's a dashboard widget. → One line of prose under the kcal: "62 g protein · 69 g carbs · 29 g fat", with the targets on tap, or keep the hairlines but one shared 2px line split into three hues (like the week's split bar) so it reads as one mark, not three bars.

9. **Camera-off (09) · copy "just tell me what you ate and I'll work it out" · the app speaks in the first person; nowhere else does.** → "or just write down what you ate." A journal doesn't have an "I".

10. **Today (01) · thumbnail 56pt vs the 44pt "785" · principle 1 says the photo is always larger than any number on the screen; here the number wins by weight and position.** → Thumbnails at 72–80pt, kcal figure at 30–34pt (the `title`/`display` sizes) with the week average quietly beside it (proposal 1).

11. **Relog (04) · no thumbnails on recent meals, and a "cancel" `Button` at the very bottom of a scroll list as the only way out besides the tab bar.** → Reuse `MealCard` (with the photo) for recent rows; replace the bottom cancel with the standard back link; let favourites show their photo too once they have one.

12. **Log sheet (10) · modal · no scrim, so the sheet floats over a fully-lit page; the final row "recent & favourites" is in a lighter tone than its siblings for no stated reason; "write it down" is the only lowercase label while the other three flow eyebrows are "FOOD".** → A 20–30% ink scrim with the paper behind dimming (reanimated, 180ms); all five rows in ink; and surface the top two favourites as rows above the options so re-logging is two taps.

13. **Loading · `ActivityIndicator` on Today and Week · the stock iOS spinner is the one UI element on the page that could be from any app.** → A one-line italic caption ("fetching the page…") and a skeleton of paper-sunken blocks; or reuse the breathing animation from `AnalyzingState`.

14. **Describe, Camera-off (08, 09) · void · on a 844pt screen with the keyboard dismissed, 60–70% of the page is empty paper with buttons pinned to the bottom.** The on-device keyboard hides this on Describe but not on Camera-off. → Camera-off and the photo-failed states should be a sheet over the previous page, not a full page. Describe's field can grow (minHeight 200) and the buttons sit directly under it, not at the bottom edge.

15. **Buttons · hairline weights · `Button` border is `hairlineWidth*2`, `Chips` is 1, rows are `hairlineWidth`, `ItemRow` dividers are 1, the editor's fixed bar top is 1 while the tab bar's is hairline. Three visible line weights on screen 05.** → One `line` token (hairline) for dividers and a second `stroke` token (1) for interactive outlines; nothing else.

16. **Spacing literals · `gap: 12` in `RecentMealRow`/`FavouriteRow`, `HEIGHT = 112`/`GAP = 8` in `WeekChart`, `THUMB = 56`, `LOG_BUTTON_HEIGHT = 56`, `minHeight: 56` overrides on primary buttons.** 12 isn't a token. → Add `space.md2`/`control.tall` tokens or round to existing ones; the chart's geometry belongs in `theme.chart`.

17. **Tab bar · glyphs · the bowl-with-steam reads as a ramen emoji and is visually heavier than the leaf; the active state is only ink vs faint, so on a bright screen it's hard to tell which tab you're on.** → Redraw both at the same optical weight (1.5 stroke, same bounding box) or drop glyphs and use two serif words; add a 2px ink dot or a short rule under the active label.

18. **Meal edit (07) · "SAVE AS FAVOURITE" and "DELETE THIS MEAL" · two full-width outlined pills of identical weight, directly above a third full-width green "SAVE": three save-shaped things in a 300pt stretch.** → Both become quiet text links ("keep as a favourite · remove this meal") in a single line of caption; the destructive one confirms inline as it does now.

19. **Draft results (05) · disabled primary "LOG IT" at 0.4 opacity · a 56pt pale sage slab is the dominant object on an empty draft.** → Disabled primary is a hairline-outlined pill with faint text, not a faded fill.

20. **Goals (03) · "days begin and end in America/Chicago" · raw IANA zone with a slash on a journal page.** → "days turn over at midnight, Chicago time" or hide it unless the device zone differs from the saved one.

## 4. Direction proposals: from "clean" to "hand-made journal"

**1. Today is a page, not a summary.** Open with the date as the running head and the meals as the body: each meal a generous row (photo 80pt, serif title, time in the margin like a diary entry), separated by air rather than hairlines. The day's kcal moves to a one-line colophon at the *foot* of the entries ("785 kcal so far · the week is averaging 1,443"), serif, 17pt, so the week is always present and the day is never the headline. The macro gauges go; macros become a parenthetical you can tap open.

**2. One bar at the bottom, and it belongs to the page.** The log pill becomes the tab bar's centre: `garden · [ + ] · food`, or on Today the tab bar is replaced by a single paper-coloured bar with the pill and a small "garden" link. Flow screens (editor, describe, scan) hide the tab bar entirely and carry only their own confirm bar, so there is never more than one edge. Motion: the sheet lifts with a 220ms spring and the page behind sinks 4pt and dims, like a card placed on a desk.

**3. The week is a shelf, not a chart.** Seven slim cards standing in a row, one per day, each showing that day's first photo (or blank paper if nothing was written) with the kcal figure as a tiny caption beneath; the shelf's one hairline runs under them, and the average is written across the top in serif. Blanks are blank. Tapping a card turns to that day's page with a horizontal page-turn. The bar chart, the split bar with legend dots and the duplicate list all go; the macro split becomes a single sentence ("mostly carbs this week, a little more protein than last").

**4. Marks, not widgets.** Every number that currently has a bar beside it gets a hand-drawn mark instead: the target line on the shelf is a slightly wobbly pen rule (a path with 0.5pt jitter, drawn once and cached), the "logged" state of a day is a small ink tick drawn in with a 300ms stroke animation when a meal saves, and confirmation is a haptic plus the new row fading in from 2pt below. No spinners: the loading state is the photo breathing (already built) or the words "writing it down…" with a blinking serif caret.

**5. One voice, one case, one chip.** Lowercase everywhere, including buttons, with the primary action in serif ("log it", "save") so it reads as the last line of a sentence rather than a CTA. A single `Chip` component (36pt, lowercase, hairline, selected = sunken paper) used for meal type, portions and quick-adds alike; a single `LinkLabel` for every navigation including back. Then the type scale actually gets used: `title` (22) for meal names on the editor, `body` for rows, `label` only for the margin notes. This alone would lift consistency from 4 to 8 and is the cheapest change on this list.
