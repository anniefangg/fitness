# Round 6 decisions (design lead)

Round 5: design 9.1, UX 9.56; both must-fix lists empty. Target: design ≥ 9.5 without losing UX.

1. **Flow: the pill photographs.** "+ log a meal" on Today goes straight to the camera
   (`/food/log?mode=camera`); long-press opens the sheet. The dock becomes `[week · targets · other ways]`
   and "other ways" opens the same sheet (choose from library, recent & favourites, describe it, scan a barcode).
   Photo → results is then 1 tap from Today (+ shutter).
2. **Re-log "kcal" caption**: delete it.
3. **"still open" draft is a DiaryRow**: title "a photo, not written up yet", caption = time, empty kcal
   cell, thumb in the thumb column (drafts count toward `hasPhotos`), tap → finish. "let it go" lives in the
   editor bar already; drop it from Today.
4. **Mono rule** written beside `type.link` in tokens.ts: 14 = statements, 13 = links and subordinate lines
   (captions under titles), 12 = tracked labels only. Week kcal under letters → `link` soft, no override.
5. **Week page**: the chart block (chart + split) is anchored to the lower part of the scroll
   (`justifyContent: 'flex-end'` within the available height above the dock, min gap from the headline),
   so the letters land around 60–70% of the screen. No list, no extra sentence.
6. **Today**: after the meal list, one caption line `this week · 1,443 a day` (tappable → week) using
   weekSummary; hidden when nothing is written this week.
7. **UX leftovers**: week VoiceOver duplicates (overlay `accessibilityElementsHidden`, letters are buttons);
   favourites show LoadingRows until `loaded` (share `LoadingRows` from EmptyDay); the dock shows a `Rule`
   above it only when the page content overflows the viewport; the two direct `router.dismissTo('/food')`
   calls use `goToday`.
