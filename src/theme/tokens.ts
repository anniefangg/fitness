/**
 * Design tokens. Every colour, size and font in the app comes from here.
 * Light is grey paper written on in one ultramarine pen; dark is the same page at night.
 * The look follows the One Year journal: mono for every sentence, a handwritten face for
 * titles and big numbers, lilac tiles instead of outlines, square ink blocks for buttons.
 */

export const palettes = {
  light: {
    /** Lilac-grey paper; raised and sunken are the deeper lilac tiles that sit on it. */
    paper: '#DCDAE1',
    paperRaised: '#CDCAE3',
    paperSunken: '#C5C2DD',
    /** One ultramarine ink for every word and stroke (9.6:1 on paper). */
    ink: '#1C0FC2',
    inkSoft: '#4A41C9',
    /** Faint ink carries content (meal times, day letters, macro labels), so it reads at 3:1. */
    inkFaint: '#746ECF',
    line: '#C2BFDB',
    accent: '#1C0FC2',
    accentInk: '#F1F0FA',
    soil: '#77749C',
    /** Never red: a deep burnt orange. */
    danger: '#9A4A12',
    /** Macro hues, the felt-tip set without the red. Protein = orange, carbs = sky, fat = green. */
    macro: { protein: '#DE8526', carbs: '#3F8FD9', fat: '#5E982E' },
    /** Chart ink for the target line and bars on paper. A logged bar is `inkFaint`. */
    chart: { bar: '#C2BFDB', barLogged: '#746ECF', target: '#1C0FC2' },
    area: {
      body: '#5E982E',
      money: '#DE8526',
      people: '#B8579E',
      travel: '#3F8FD9',
      work: '#1C0FC2',
      projects: '#7A4FD0',
    },
  },
  dark: {
    paper: '#0F0C36',
    paperRaised: '#1D1958',
    paperSunken: '#171447',
    ink: '#DCDAFF',
    inkSoft: '#A7A3EC',
    inkFaint: '#7772C4',
    line: '#2E2A78',
    accent: '#CFCCFF',
    accentInk: '#0F0C36',
    soil: '#8E8AB8',
    danger: '#F0A566',
    macro: { protein: '#F0A65A', carbs: '#7DB8F0', fat: '#93C766' },
    chart: { bar: '#2E2A78', barLogged: '#7772C4', target: '#DCDAFF' },
    area: {
      body: '#93C766',
      money: '#F0A65A',
      people: '#DE8FC8',
      travel: '#7DB8F0',
      work: '#CFCCFF',
      projects: '#B093F0',
    },
  },
} as const;

export type ColorScheme = keyof typeof palettes;
export type Palette = (typeof palettes)[ColorScheme];
export type AreaKey = keyof Palette['area'];

export const space = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;

/** `button` is nearly square: One Year's buttons are blocks, not pills. */
export const radius = { button: 4, sm: 10, md: 16, lg: 28, photo: 18, pill: 999 } as const;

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
  /** The camera roll picker's tray: one chosen photo. */
  trayW: 96,
  trayH: 120,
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
  monoItalic: 'IBMPlexMono_400Regular_Italic',
  monoMedium: 'IBMPlexMono_500Medium',
  /** The handwritten face: titles and big numbers. */
  hand: 'Gaegu_400Regular',
  handBold: 'Gaegu_700Bold',
} as const;

export const type = {
  display: { fontFamily: fonts.hand, fontSize: 44, lineHeight: 46 },
  title: { fontFamily: fonts.handBold, fontSize: 28, lineHeight: 32 },
  body: { fontFamily: fonts.mono, fontSize: 15, lineHeight: 23 },
  note: { fontFamily: fonts.monoItalic, fontSize: 14, lineHeight: 21 },
  label: { fontFamily: fonts.monoMedium, fontSize: 12, lineHeight: 16, letterSpacing: 1.2 },
  mono: { fontFamily: fonts.mono, fontSize: 14, lineHeight: 20 },
  /**
   * The mono rule, three sizes with a reason each:
   * - `mono` 14 is a statement in the body: "eaten at 1:05 pm · change", "62 / 120 g", a kcal.
   * - `link` 13 is a link or a subordinate line: every LinkLabel (dock, bar, "change",
   *   portions, quick adds), a diary caption under its title, the week's kcal under a letter.
   * - `label` 12 is a tracked label ("protein", "still open", a day letter) and is never
   *   untracked: a number that will not fit at 12 tracked is set in `link`, not in a
   *   zero-tracked label.
   * Sentences (`body`) are mono too, at 15; only titles and figures are handwritten.
   */
  link: { fontFamily: fonts.mono, fontSize: 13, lineHeight: 18 },
  /** Big numbers (today's kcal, weekly average), written by hand like the title above them. */
  figure: { fontFamily: fonts.hand, fontSize: 64, lineHeight: 60 },
  /** Small caption under a figure. */
  caption: { fontFamily: fonts.monoItalic, fontSize: 13, lineHeight: 18 },
  /** The words on a button: small mono, like a typed label on a block. */
  button: { fontFamily: fonts.monoMedium, fontSize: 13, lineHeight: 18, letterSpacing: 0.4 },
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
