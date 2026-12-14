/**
 * The colours a widget starts with, before the app has ever handed it anything (the
 * widget gallery, a fresh install). This file must import nothing: the widget build
 * evaluates the widget files on their own, with the rest of the app stubbed out, so the
 * design tokens cannot be reached from here. A test holds these equal to the tokens;
 * once the app runs, it passes the tokens' own values as props.
 */
export const DEFAULT_WIDGET_INKS = {
  light: { paper: '#DCDAE1', ink: '#1C0FC2', faint: '#746ECF' },
  dark: { paper: '#0F0C36', ink: '#DCDAFF', faint: '#7772C4' },
};
