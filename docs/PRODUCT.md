# What this app is

**Working name: Annie's Life OS, food module first.** A personal, journal-like life app that
combines Life garden (goals as plants) and the old AnnieOS dashboard. The first shipped module is
a **food log** that replaces Cal AI: photograph a meal, Claude estimates items and macros, you
correct in one or two taps, confirm, and see the day and the week against your own targets.

It is for one person. It is not a product, a coach, a scoreboard or a dashboard.

## What it wants to be

A calm daily journal that happens to know nutrition. The One Year app is the north star for feel:
warm paper, serif type, lots of air, the day as a page, the year as a shelf. Numbers sit in the
background; the week is the headline; nothing is red and nothing is shameful.

## Decisions made in the audit (7 Dec 2026)

| Question | Decision | Why |
|---|---|---|
| Base repo | **life-garden**, copied into `fitness` as the combined app | AnnieOS has no repo on this machine or on GitHub; life-garden already has warm paper tokens, Newsreader + Plex Mono, magic-link auth, a Supabase project with RLS, strict TS and tests. |
| Platform | **Expo SDK 58** (iOS first, web via react-native-web) | The base is Expo, so the handoff's Expo path applies: `expo-image-picker` for camera and library. A native shell is already there for HealthKit later. |
| Supabase | Same project as life-garden (`nbwanqfzfevdkvtzfmey`, London) | One app, one database. **It is paused and cannot be restored on the free plan (2-project limit).** Annie decides which project to pause. Until then the schema ships as migrations plus pgTAP tests. |
| Food module home | `src/features/food/*` (domain, store, components) and `src/app/(app)/food/*` (routes) | Mirrors the garden module layout. Garden code is not touched. |
| Design system | life-garden tokens, extended (macro hues, meal photo radius, chart tokens). `annie-ui` (Next.js) is **not** used: it is web-only and portfolio-flavoured. | Tokens over hard-coded values, as the handoff asks. |
| Navigation | A two-tab shell: **Garden** and **Food**. | The combined app needs a second module to exist. Tabs are the lightest shell that still feels like pages of a journal. |

## Competitors
See `docs/research/competitors.md` (written by the research agent).
