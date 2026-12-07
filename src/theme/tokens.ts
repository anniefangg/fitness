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
    inkFaint: '#A39B8E',
    line: '#D9D0C1',
    accent: '#6F8F5B',
    accentInk: '#FBF8F2',
    soil: '#8A6E55',
    danger: '#A5523F',
    /** Macro hues: warm, never red. Protein = clay, carbs = wheat, fat = olive. */
    macro: { protein: '#B07A5A', carbs: '#C9A24E', fat: '#8F9B5E' },
    /** Chart ink for the target line and bars on paper. */
    chart: { bar: '#D9D0C1', barLogged: '#B5A98F', target: '#2B2823' },
    area: {
      body: '#6F8F5B',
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
  /** Big quiet numbers (today's kcal, weekly average). Serif, not mono, so it reads as prose. */
  figure: { fontFamily: fonts.serif, fontSize: 44, lineHeight: 48 },
  /** Small serif caption under a figure. */
  caption: { fontFamily: fonts.serifItalic, fontSize: 13, lineHeight: 18 },
} as const;

export type TypeVariant = keyof typeof type;

export const theme = (scheme: ColorScheme) => ({
  scheme,
  color: palettes[scheme],
  space,
  radius,
  type,
});

export type Theme = ReturnType<typeof theme>;
