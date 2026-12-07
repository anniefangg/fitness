# Round 5 decisions (design lead)

Round 4: design 8.7 (mustFix empty), UX 9.4 (one mustFix). Target this round: both ≥ 9.5.

## Direction change: one DiaryRow
- A single `DiaryRow` (src/features/food/components/DiaryRow.tsx) is used by Today, past days and
  Re-log (favourites + recent). Layout: title (serif body, up to 2 lines, NBSP before "more" so
  "+ 2 more" never orphans) with a caption line under it (mono 13 soft: the time on day pages,
  the day label on re-log; nothing for favourites); kcal in a fixed `size.kcalColumn` right-aligned;
  thumb slot per list. The time column is gone, so the title gets ~218pt.
- The "still open" caption uses the same mono 13 (`photo · 5:29 pm`), not italic serif.
- `lowerFirst` protects only a leading brand token ("Pret", "McVitie's", "M&S") and lowercases the
  rest: "Pret chicken & avocado sandwich".

## Navigation
- Dock "today" uses `router.dismissTo('/food')` (fallback `navigate`), never `back()`.
  Day↔week docks use `navigate`, not `push`.
- Week: day letters `soft` (they are the links), the caption "tap a day to open it" is deleted; the
  day's kcal appears under each letter in mono 12 soft (blank when nothing); chart height `size.chartH = 160`.
- Targets: fields disabled (breathing) until `loaded`; "save" is quiet until dirty.
- Editor edit mode: "save" is quiet/disabled until dirty; confirm mode stays filled.

## Craft
- `TimeLine` uses mono 14 (`variant="mono"`); 13 only in bars/docks. "+1h" and the last link in any
  line get `minWidth: size.row` so the target is 44 wide.
- Describe page: the field is the page — no radius, no inset, no raised card; text starts at the title's
  left edge; placeholder italic. Guard the mid-analysis race: after `await analyze`, bail if unmounted.
- Pills: one height. `size.compactPillH` is removed; the Today pill is `size.pillH` (52).
- `chart.barLogged` light → use `inkFaint` (3.1:1) so bars read on paper.
- Re-log: LoadingRows while not loaded; the "kcal" caption sits over the kcal column, not the thumb slot.
