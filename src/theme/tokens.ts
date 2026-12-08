/**
 * Design tokens. Every colour, size and font in the app comes from here.
 * Light is warm paper and ink; dark is the same notebook at night.
 */

export const palettes = {
  light: {
    paper: '#F4EFE6',
    paperRaised: '#FBF8F2',
    paperSunken: '#EAE3D6',
    ink: '#2B2823',
    inkSoft: '#6B645A',
    /** Faint ink carries content (meal times, day letters, macro labels), so it reads at 3.0:1, not 2.4. */
    inkFaint: '#8F877A',
    line: '#D9D0C1',
    /** Olive, darkened until its label passes 4.5:1 (#5F7A4E on #FBF8F2 = 4.52). */
    accent: '#5F7A4E',
    accentInk: '#FBF8F2',
    soil: '#8A6E55',
    danger: '#A5523F',
    /** Macro hues: warm, never red. Protein = clay, carbs = wheat, fat = olive. */
    macro: { protein: '#B07A5A', carbs: '#C9A24E', fat: '#8F9B5E' },
    /** Chart ink for the target line and bars on paper. A logged bar is `inkFaint` (3.1:1), so the strokes read on paper. */
    chart: { bar: '#D9D0C1', barLogged: '#8F877A', target: '#2B2823' },
    area: {
      body: '#5F7A4E',
      money: '#B8873A',
      people: '#C0697A',
      travel: '#5E8C93',
      work: '#7A6A4F',
      projects: '#7C6CA0',
    },
  },
  dark: {
    paper: '#1C1B19',
    paperRaised: '#25231F',
    paperSunken: '#151412',
    ink: '#ECE6DA',
    inkSoft: '#ABA396',
    inkFaint: '#6E685E',
    line: '#3A3731',
    accent: '#9DBA88',
    accentInk: '#1C1B19',
    soil: '#A88B70',
    danger: '#D98673',
    macro: { protein: '#D4A184', carbs: '#E0BE73', fat: '#B8C48A' },
    chart: { bar: '#3A3731', barLogged: '#6E685E', target: '#ECE6DA' },
    area: {
      body: '#9DBA88',
      money: '#D9AE62',
      people: '#DE95A3',
      travel: '#8DBBC2',
      work: '#B3A283',
      projects: '#AA9BCC',
    },
  },
} as const;

export type ColorScheme = keyof typeof palettes;
export type Palette = (typeof palettes)[ColorScheme];
export type AreaKey = keyof Palette['area'];

export const space = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;

export const radius = { sm: 6, md: 12, lg: 20, photo: 14, pill: 999 } as const;

/**
 * Control and tile sizes, defined once. `thumb` is the diary thumbnail and the
 * slot reserved beside every row of a list that has a photo; `pill` is the one primary
 * everywhere (a bottom bar, the day page's "+ log a meal"): one height, 52;
 * `fieldMinH` the describe-it field.
 */
export const size = {
  thumb: 44,
  photoStripW: 160,
  photoStripH: 120,
  pillH: 52,
  pillMinW: 160,
  fieldMinH: 200,
  /** The smallest tappable row (links, list rows); sheet rows are a little taller. */
  row: 44,
  sheetRow: 52,
  /** The small inline chip (grams presets in the expanded item editor). */
  chipSm: 32,
  tabBar: 56,
  /**
   * Diary columns: a right-aligned kcal (the time is the row's caption, not a column)
   * and the targets' label column.
   */
  kcalColumn: 48,
  labelColumn: 88,
  /** Week chart: bar width (a stroke, not a slab) and the height of the strokes' field. */
  chartBar: 12,
  chartH: 160,
} as const;

export const fonts = {
  mono: 'IBMPlexMono_400Regular',
  monoMedium: 'IBMPlexMono_500Medium',
  serif: 'Newsreader_400Regular',
  serifItalic: 'Newsreader_400Regular_Italic',
  serifMedium: 'Newsreader_500Medium',
} as const;

export const type = {
  display: { fontFamily: fonts.serifMedium, fontSize: 30, lineHeight: 36 },
  title: { fontFamily: fonts.serifMedium, fontSize: 22, lineHeight: 28 },
  body: { fontFamily: fonts.serif, fontSize: 17, lineHeight: 25 },
  note: { fontFamily: fonts.serifItalic, fontSize: 15, lineHeight: 22 },
  label: { fontFamily: fonts.mono, fontSize: 12, lineHeight: 16, letterSpacing: 1.2 },
  mono: { fontFamily: fonts.mono, fontSize: 14, lineHeight: 20 },
  /**
   * The mono rule, three sizes with a reason each:
   * - `mono` 14 is a statement in the body: "eaten at 1:05 pm · change", "62 / 120 g", a kcal.
   * - `link` 13 is a link or a subordinate line: every LinkLabel (dock, bar, "change",
   *   portions, quick adds), a diary caption under its title, the week's kcal under a letter.
   * - `label` 12 is a tracked label ("protein", "still open", a day letter) and is never
   *   untracked: a number that will not fit at 12 tracked is set in `link`, not in a
   *   zero-tracked label.
   */
  link: { fontFamily: fonts.mono, fontSize: 13, lineHeight: 18 },
  /** Big quiet numbers (today's kcal, weekly average). Serif, not mono, so it reads as prose; the same weight as `display` so the number never looks lighter than its title. */
  figure: { fontFamily: fonts.serifMedium, fontSize: 44, lineHeight: 48 },
  /** Small serif caption under a figure. */
  caption: { fontFamily: fonts.serifItalic, fontSize: 13, lineHeight: 18 },
} as const;

export type TypeVariant = keyof typeof type;

export const theme = (scheme: ColorScheme) => ({
  scheme,
  color: palettes[scheme],
  space,
  radius,
  size,
  type,
});

export type Theme = ReturnType<typeof theme>;
