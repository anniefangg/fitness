/**
 * What the app hands the widgets. A widget runs on its own, outside the app, and cannot
 * reach the theme or any module constant, so everything it draws with arrives here: the
 * colours (from the design tokens), the words, and the garden as pictures the app drew.
 */
import { palettes } from '@/theme';

export type WidgetInk = { paper: string; ink: string; faint: string };

export type GardenWidgetProps = {
  /** "2026" */
  year: string;
  /** "213 days written" */
  written: string;
  /** file:// pictures of the year garden: wide for the medium widget, tall for the large one. */
  wide: string;
  tall: string;
  light: WidgetInk;
  dark: WidgetInk;
};

export type TodayWidgetProps = {
  /** "sunday" */
  weekday: string;
  /** "13.12" */
  date: string;
  /** file:// picture of today's plant; empty when nothing is written today (a dot is drawn). */
  plant: string;
  light: WidgetInk;
  dark: WidgetInk;
};

export type LockWidgetProps = {
  /** file:// picture of the last ten weeks, for the rectangular lock screen widget. */
  recent: string;
  /** file:// picture of today's plant; empty when nothing is written today. */
  plant: string;
  /** "213 days written", for the inline widget. */
  written: string;
};

/** Where a tap on a widget lands in the app. */
export const WIDGET_URL = 'lifegarden://food/days';

/** The widgets' colours, read from the design tokens. */
export const widgetInks = (): { light: WidgetInk; dark: WidgetInk } => ({
  light: {
    paper: palettes.light.paper,
    ink: palettes.light.ink,
    faint: palettes.light.inkFaint,
  },
  dark: { paper: palettes.dark.paper, ink: palettes.dark.ink, faint: palettes.dark.inkFaint },
});
