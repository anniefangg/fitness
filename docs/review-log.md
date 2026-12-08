# Review log

Target: two independent reviewers ≥ 9.5 in the same round, no must-fix items. See QUALITY_BAR.md.

| Round | Commit | Design | UX | Must-fix (D/U) | Notes |
|---|---|---|---|---|---|
| 1 | caa4a2e | 5.8 | 7.4 | 9 / 7 | "A clean beige dashboard, not yet a journal." Casing chaos, two stacked bottom bars, BACK pill, monogram tile, dead-end past days. Code review: 8 findings, all fixed. |
| 2 | 8dcd2a2 | — | — | — | One voice (lowercase on food routes), one bottom bar, diary rows, day pages, inline portion pills, per-meal timezone, one-tap relog with undo. |
| 2 | 8dcd2a2 | 7.4 | 8.4 | 9 / 5 | Structure right; remaining: 390pt layout craft (chip wrap, item-row tiers, truncation), touch gaps, cancel guards, top-right-only nav. |
| 3 | bf0c51d | 8.0 | 9.0 | 8 / 2 | One EntryBar, nav dock, two-line item rows, meal-type line, guards. Remaining: title squeeze from per-row thumb slot, dot spacing, faint ink, week bars floating, false-dirty cancel, keyboard trap on product sheet. |
| 4 | b1014a5 | — | — | — | Per-list thumb slot, short diary titles, one dot rule, faint ink lifted, grounded week bars (list dropped), lowercase item names, closed text steppers, keyboard + false-dirty fixes. |
| 4 | b1014a5 | 8.7 | 9.4 | 0 / 1 | First empty design must-fix list. Left: title column still narrow on photo days (direction change → time as caption), dock "today" pops instead of navigating, week page sparse. |
| 5 | 55ef3f7 | — | — | — | One DiaryRow (time as caption), docks navigate instead of pop, week kcal under letters, describe field is the page, dirty-aware save. |
| 5 | 55ef3f7 | 9.1 | 9.56 | 0 / 0 | UX at the bar. Design: relog kcal caption misplaced, draft row not a DiaryRow, a fourth mono size, logging speed capped by the sheet. |
| 6 | 39cbfc6 | **9.5** | **9.78** | 0 / 0 | Pill photographs directly (long-press / "other ways" for the sheet), draft is a DiaryRow, week chart anchored low, kcal caption gone, one mono rule, VoiceOver and loading fixes. **Both critics ≥ 9.5 with empty must-fix lists: the bar in QUALITY_BAR.md is met.** |
