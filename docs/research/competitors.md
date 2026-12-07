# Competitor & reference research — personal food log

*Research brief for Annie's photo → AI estimate → confirm → today/week app. Dec 2026. Sources at the end; where a claim is inferred rather than sourced it is marked (inferred).*

## 1. Cal AI (the app being replaced)

**What it is.** Photo-first calorie counter (also barcode, "describe what you ate", manual log). Onboarding is a multi-screen lifestyle quiz that produces a daily calorie/macro plan; the paywall appears after the quiz and before any price is shown. Photo scanning is paid; a 3-day trial requires a card and auto-renews. Pricing is dynamic ($2.99/wk … $29.99–49.99/yr reported). Apple briefly removed the app in April 2026 over paywall/billing presentation.

**Logging flow.** Home → camera → shoot → wait "seconds" → results sheet (dish name, calories, P/C/F) → optionally pick an alternative dish, edit a macro by hand, or scale portion → save. Realistically 4–6 taps when the guess is right; noticeably more when the dish is wrong, because correction means re-shooting or re-typing rather than nudging. Favourites exist for re-logging.

**UI.** Dashboard first: a large "calories left" ring with macro sub-rings/cards beneath, a streak flame, and a meal list. Marketing copy sells the "clear visual progress ring so you always know where you stand". Over-target states and missed days use the familiar traffic-light/red treatment common to the category (inferred from category pattern + case-study teardowns; Cal AI does not document its over-target color).

**Common complaints (reviews, Oct 2026 scorecard).** (1) Accuracy — now the #1 complaint: mixed plates, home cooking, hidden oil/sauce; portion size is the weak link ("naming rice does not mean a photo can distinguish 120 g from 220 g"); absurd outliers (popcorn logged ~8,000 kcal). (2) Paywall/billing — trials converting at unexpected prices, charges after cancel, "deleting the app doesn't cancel". (3) Reliability — meals vanishing after slow loads, post-update sync bugs. (4) Review authenticity flagged (clusters of brief 5-stars vs detailed 1-stars; store shows 4.8, recent review average ~2.9).

**Takeaway for Annie.** The core idea (photo → numbers) is good and she already trusts it enough to use it. What fails is everything around the number: the ring-as-verdict, the friction of correcting a wrong guess, and the sense the app wants something from you.

## 2. The field, one line each

| App | Positioning | Logging flow | Visual style | Does well | Feels bad |
|---|---|---|---|---|---|
| **MacroFactor** | Evidence-based "nutrition coach", adaptive weekly targets | Search/barcode/AI describe/photo; multi-item "plate" building; quick re-log | Dense but calm; blue brand palette; charts everywhere; explicitly "adherence neutral" | **No red numbers, no warnings, no shaming when over target**; weekly check-in resets the week ("that week alone"); averages across visible chart range | Dashboard-heavy, serious, for people who like data; 4–6 weeks before estimates settle; subscription only |
| **Lose It!** | Mainstream calorie "budget" | Snap It photo, voice, barcode; fastest casual logging per reviewers | Clean, friendly, orange; budget bar per day and per meal | Pleasant, quick, good barcode | Budget framing; photo "hit or miss"; free tier thin; streaks/badges |
| **MyFitnessPal** | Biggest database | Search-heavy; barcode paid; recent UI churn ("subreddit in flames") | Blue dashboard, "calories remaining" math up top, red when negative | Database, barcode | Ads, $20/mo, 5-minute searches for home-cooked food; UX degrading each update |
| **Yazio** | Clean Euro all-rounder, fasting | Photo/voice/text/barcode (photo paid) | Clean, gradient rings, recipe photography | Intuitive daily view, fasting integration | Ring-and-score dashboard; upsell |
| **Foodnoms** (iOS indie) | "The best food tracker for people who want simplicity" | Tap-and-enter; label/barcode scan; AI photo or short text; Smart Suggestions from habits | Native, quiet, Apple-platform aesthetics; widgets | No ads ever, no account needed, iCloud; reviewers: "leagues better than MFP", "not cluttered" | Still a numbers-first list; less warmth; Apple-only |
| **Cronometer** | Precision micronutrients | Manual search; no photo/voice; painful recipes | "Designed in 2015 and never touched" | Lab-grade data (NCCDB) | Steep learning curve; overkill for calories/macros |
| **Ate** (You Ate) | Mindful eating photo diary, no calorie counting | Photo + "how did it feel", on/off path tags; optional notes | Warm, photo-forward timeline | Reflection over numbers; "changed my relationship with meals" | No macros at all — too far for Annie's use; subscription |
| **Rise (2014–15)** | Human dietitian reviews your meal photos | Photo + text, coach comments | Chat-like feed | Photo log + gentle human feedback was the whole product | Defunct model; expensive ($10–15/wk) |
| **Mindful Eating – How It Felt / Shutterbite / Food Diary (intuitive)** | Feelings-first, no-numbers diaries | Photo + feeling tag | Soft, pastel, journal-like | Prove there is demand for calm tone | Reject quantification entirely |

**Research context.** A 2025 UCL/Loughborough study found losing a streak or missing a daily goal "contributed to avoidant behaviours or complete disengagement"; CHI 2024 and AP coverage describe red/green signals, confetti and scolding notifications as shame mechanics that can feed disordered eating. MacroFactor's own rationale: red numbers "are almost never particularly informative" because the user can already compare intake to target.

## 3. One Year (Wind Down Studio) — the feel to learn from

Confirmed from listings, release notes and reviews; layout specifics beyond that are (inferred) from the store screenshots.

- **Concept as structure.** "Write one memory a day and watch a hand-drawn garden grow." The year is the canvas; a day is one small mark on it. There is no score, only presence/absence of an entry — and you can choose to show plants only on days you wrote, so blanks are quiet, not red.
- **Illustration carries the tone.** 365 hand-drawn plants and animals, one per calendar day, "no AI". Mood colours the flower (Feel), rather than a number colouring the day.
- **Type.** Lowercase product voice ("one year: daily journal"), user-selectable journal fonts so entries "feel a bit more like you"; the UI chrome stays small and secondary (inferred).
- **Colour.** Warm paper-like light mode and a "magical" night mode they keep tuning; colour comes from the plants, not the UI (inferred for exact values).
- **Layout.** Today = one plant + one text field + optional photo/doodle/voice. The year = a grid/garden of all days, or a minimalist "progress dots" theme; a landscape "Doodle Clock" turns the year into a clock face. Widgets show garden, dots, or plant-of-the-day.
- **Motion & feel.** Small bespoke animations and haptics on the garden and camera; camera filters (digicam, film, B&W, "2007 iPhone") make photos feel kept, not captured. Developer: "countless hours perfecting small animations / ui / ux".
- **What people say.** "Obsessed with the tiny garden", "so easy to navigate", "the dots widget shows how short a year is." Criticisms are about the paywall (core features behind Full Access), not the design.

**Translation, not copy:** one warm mark per day; today is a single page; the year is a quiet texture you drift over; numbers are small captions under something hand-made.

## 4. Patterns worth stealing vs avoiding

**Steal**
- Photo first, numbers second (Cal AI, Ate) — but show the photo large and the numbers as a caption.
- One-tap portion scaling on the result sheet (½, ¾, 1, 1¼, 1½, custom grams) — Cal AI claims "adjust portion in one tap"; make it the primary correction, with "pick another dish" and "add a missing item (oil, sauce)" as the second row.
- Favourites / re-log and habit-based Smart Suggestions (Foodnoms, Cal AI, MacroFactor) — repeat meals should be two taps.
- Barcode + label scan as the fallback for packaged food (everyone; Foodnoms does it best).
- Adherence-neutral weekly framing (MacroFactor): the week is the unit; averages; no carry-over "debt".
- Describe-in-text as an equal citizen to the camera (Foodnoms, MacroFactor) for meals already eaten.
- Native widgets (One Year, Foodnoms) showing today's plate and the week — not a ring.

**Avoid**
- Calories-remaining ring or budget bar as the home screen (Cal AI, Yazio, Lose It, MFP).
- Red / negative numbers / "over" badges (MFP, Lose It); traffic-light food scores (Yazio).
- Streak flames, confetti, scolding notifications (Cal AI, Lose It, Noom).
- Quiz-then-paywall onboarding and dynamic pricing (Cal AI).
- Data-first dashboards as the default view (MacroFactor, Cronometer).

## 5. Positioning statement

A private food journal, not a calorie counter. You take a photo of what you ate; it quietly writes down a best guess at calories and macros that you can nudge in a tap or two; the page for today looks like a page, the week looks like a gentle average, and nothing in it is red, scored, or owed. It keeps the one thing Cal AI got right — photo in, numbers out — and replaces the ring, the streak and the paywall with the calm of a hand-made daily journal. Built for one person who wants to know roughly what she eats without being managed by it.

## 6. Design principles (testable)

1. **The photo is always larger than any number on the same screen.**
2. **No colour on any screen encodes "over" or "bad".** No red/orange status hues; the only semantic colour is the user's own (mood/tag), never a verdict.
3. **A correct AI guess saves in ≤3 taps from app open; a wrong portion is fixed in ≤2 more taps without retyping.**
4. **The default summary is a 7-day rolling average; a single day's total never appears bolder than the week's.**
5. **Every string passes the "would a kind friend say it?" test** — no "over", "exceeded", "cheat", "bad", "remaining"; blanks are blanks, not failures.
6. **Missing a day changes nothing** — no streak counter, no reset, no notification about absence.
7. **Repeat meals are two taps** (recent/favourite → confirm) and feel like re-stamping a page, not re-entering data.
8. **Every number can be hidden** — a "just the pictures" mode leaves a fully usable journal.

## 7. Pattern table

| Pattern | Who does it | Adopt / avoid | Why |
|---|---|---|---|
| Photo → AI estimate → confirm | Cal AI, Lose It Snap It, Foodnoms, MacroFactor | Adopt | Fastest capture; already Annie's habit |
| One-tap portion scaling on result sheet | Cal AI (partial), MacroFactor | Adopt, make primary | Portion is the #1 accuracy failure; cheapest fix |
| "Add missing item" chips (oil, dressing, sauce) | Third-party scan guides recommend; few apps do | Adopt | Hidden adds are the #2 error source |
| Favourites / re-log / Smart Suggestions | Foodnoms, Cal AI, MFP | Adopt | Most meals repeat; two taps |
| Barcode + nutrition-label scan | Foodnoms, Lose It, MFP, Cal AI | Adopt (fallback) | Packaged food is deterministic |
| Text "describe what you ate" | Foodnoms, MacroFactor, Cal AI | Adopt | Meals without a photo |
| Adherence-neutral weekly targets & averages | MacroFactor | Adopt (framing) | Matches non-negotiables; evidence it improves logging completeness |
| One mark per day on a year canvas | One Year | Adopt (translate) | Presence over performance; calm long view |
| Mood/feeling tag on an entry | Ate, One Year, How It Felt | Adopt (optional) | Reflection without a number |
| Hand-made illustration + small haptics | One Year | Adopt (sparingly) | Warmth; signals "journal" not "tool" |
| Widgets | One Year, Foodnoms | Adopt | Today's plate / week glance without opening a dashboard |
| Calories-remaining ring as home | Cal AI, Yazio, Lose It | Avoid | Turns every meal into a verdict |
| Red numbers / over-target bars | MFP, Lose It, Cal AI | Avoid | Non-negotiable; shame mechanic per UCL/CHI |
| Streaks, flames, confetti, "you missed…" pushes | Cal AI, Lose It, Noom | Avoid | Streak loss → avoidance/disengagement |
| Good/bad food scores | Yazio, Noom | Avoid | Non-negotiable |
| Quiz → paywall onboarding | Cal AI, One Year (softer) | Avoid | Personal app; no gate |
| Dense charts as default | MacroFactor, Cronometer | Avoid (bury) | Dashboard, not journal |

## Sources

- Cal AI complaints/scorecards: https://www.mynetdiary.com/diet-app-scorecard-october-2026.html · https://www.mynetdiary.com/diet-app-scorecard-april-2026.html · https://eatproteins.com/cal-ai-review/ · https://nutrola.app/en/blog/cal-ai-got-worse-after-update · https://www.getkalohealth.com/blog/is-cal-ai-accurate
- Cal AI listing/flow: https://apps.apple.com/us/app/-/id6480417616 · https://apps.apple.com/us/app/cal-ai-calorie-scanner/id6757346094 · https://calai.me/blog/how-to-use-cal-ai-for-effective-calorie-tracking · https://www.caloriescanai.com/blog/how-to-correct-ai-food-estimates-fast
- MacroFactor philosophy: https://macrofactor.com/macrofactors-algorithms-and-core-philosophy/ · https://macrofactor.com/dashboard-revamp/ · https://apps.apple.com/app/id1553503471 · https://help.macrofactorapp.com/en/articles/110-how-frequently-do-i-need-to-log-my-nutrition-for-the-expenditure-algorithm-and-weekly-coaching-updates
- Field comparisons: https://dev.to/godnick/i-tried-4-calorie-tracking-apps-so-you-dont-have-to-one-uses-ai-photo-logging-8f8 · https://fitia.app/learn/article/best-calorie-counter-apps-2025-rd-reviewed · https://nutrola.app/en/blog/what-is-the-best-food-diary-app-2026 · https://garagegymreviews.com/best-calorie-counter-apps
- Foodnoms: https://foodnoms.com · https://apps.apple.com/app/id1479461686
- Lose It!: https://apps.apple.com/us/app/-/id297368629 · Yazio: https://www.yazio.com/en/best-calorie-counter-app
- Ate & calm diaries: https://apps.apple.com/us/app/id1164976477 · https://medium.com/youateapp/youate-a-new-take-on-food-journaling-without-calorie-counting-e8312235b786 · https://apps.apple.com/app/6764483049 · https://apps.apple.com/app/id6756407839
- Rise: https://techcrunch.com/2014/02/12/rise/ · https://www.imedicalapps.com/2015/04/rise-nutritionist-app/
- One Year: https://apps.apple.com/us/app/one-year-daily-journal/id6740510762 · https://www.microsaasexamples.com/p/one-year · https://appllama.io/apps/6740510762/one-year-daily-journal · https://play.google.com/store/apps/details?id=wndn.studio.oneyear
- Harm research: https://www.ucl.ac.uk/news/2025/oct/emotional-strain-fitness-and-calorie-counting-apps-revealed · https://doi.org/10.1145/3613904.3642600 · https://abcnews.com/Technology/wireStory/nutrition-apps-build-healthy-habits-users-gaming-features-134335903 · https://pmc.ncbi.nlm.nih.gov/articles/PMC8485346
