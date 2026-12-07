# Round 4 decisions (design lead)

Round 3: design 8.0, UX 9.0. Nothing regressed. Remaining: title-column squeeze, one dot rule,
faint ink carrying content, week bars floating, Sentence-case item names, a false-dirty cancel,
a keyboard trap on the product sheet. Full lists: round-3/design.md, round-3/ux.md.

## Rules
- **One dot rule**: the " · " separator is part of the preceding text at word spacing (no extra gaps);
  hit areas may touch horizontally. LinkRow, meal-type line, quick-adds, undo line, portions all follow it.
  LinkRow's left offset (-4) lives inside LinkRow.
- **Light `inkFaint` → #8F877A** (≈3.0:1) since it carries meal times, day letters, macro labels.
  "still open" and other section labels use `soft`.
- **Three names → two**: "cancel" = leave with nothing lost; "let it go" = leave and lose something
  (discard a draft/photo, drop unsaved edits). "discard" disappears.
- Store/system error strings shown on pages are lowercase journal voice (map in one place: a `friendly()`
  in store.ts or a `softError(msg)` formatter in format.ts).

## Today / past day / relog rows
- Thumb slot reserved **per list** (any meal in the list has a photo), not per row. Same rule on re-log:
  when any recent has a photo, favourites pass `thumb={null}` so kcal columns align page-wide.
- `mealTitleShort(meal)`: first item + " + N more" (e.g. "porridge oats + 1 more"); rows use it at
  `numberOfLines={2}`; the full title stays on the editor. Item names are lowercased at creation
  (`aiItemToDraft`, `oilQuickAdd`, barcode item) with `lowerFirst` that keeps brand case; parentheticals
  like "(hidden)" move into `portion_desc`.

## Week
- Bars: round the top only (radius on top corners), bars sit flush on the baseline Rule.
- Drop the seven-row list; the chart columns already open the day. Below the chart keep only the split
  and a quiet LinkRow of the seven dates? No: keep just chart + split; the day letters are the links
  (44pt-tall column hit areas). Add a one-line caption under the chart: "tap a day to open it".

## Editor
- Fix the false-dirty cancel: `meal/[id].tsx` memoises `initialItems` on `meal.updated_at`.
- Always render the EntryBar caption line (empty string keeps height) so arming never shifts the bar.
- Edit mode: steppers closed by default; when open they are mono text links `−1h · −5 · +5 · +1h`
  (not outlined chips); the toggle reads "change" / "keep" (never "done" next to "save").
- Quick-adds as two lines: `+ oil 1 tsp · 1 tbsp · butter 1 tsp` and `+ something else`.
- Inline portion links: hitSlop {top:10,bottom:10,left:6,right:6} → no overlap.
- Three link sizes → one: all LinkLabels mono 13.

## Entry
- ProductSheet: KeyboardAvoidingView; chips and "add to today" dismiss the keyboard; `returnKeyType="done"`
  with a `done` accessory where the pad has none (inputAccessoryViewID on iOS; on Android `decimal-pad` shows done).
- Describe page: the field fills from the title to the bar, unbordered (paperRaised fill only), italic placeholder.
- Camera-off: the body sentence carries the link ("…or just **describe it** and it'll be worked out from that") and the
  bar is "cancel" + "allow the camera" only.
- describe-after-failed-photo keeps the photo on the results page (pass photo_uris/photo_paths through).
- Relog: "done" pill disappears again after undo.
