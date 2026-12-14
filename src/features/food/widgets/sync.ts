/**
 * Hands the garden to the widgets: writes the pictures the app drew into the folder the
 * widgets share with it, then gives each widget its new props. Everything native is
 * loaded on demand and any failure is swallowed, so a build without the widget module
 * (Expo Go, the web) simply has no widgets.
 */
import { addDays } from '../domain/day';
import { widgetDayLabels } from '../domain/garden';

import { widgetInks } from './types';

/** How many days ahead the "today" widgets are told about, so midnight turns the page. */
export const TIMELINE_DAYS = 7;

export type GardenPictures = {
  /** Base64 PNGs (no data: prefix). `plant` is null when nothing is written today. */
  wide: string;
  tall: string;
  recent: string;
  plant: string | null;
};

export type GardenWords = {
  today: string;
  year: string;
  written: string;
};

/** The first instant of local `day` on this device. */
const startOf = (day: string): Date => {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const syncWidgets = async (
  pictures: GardenPictures,
  words: GardenWords,
): Promise<boolean> => {
  try {
    const widgets = await import('expo-widgets');
    const dir = widgets.widgetsDirectory;
    if (!dir) return false;
    const { File } = await import('expo-file-system');

    const save = (name: string, base64: string): string => {
      const file = new File(dir, name);
      file.write(base64, { encoding: 'base64' });
      return file.uri;
    };
    // The plant's file is named by its day, so tomorrow's entry can't show today's plant.
    const wide = save('garden-wide.png', pictures.wide);
    const tall = save('garden-tall.png', pictures.tall);
    const recent = save('garden-recent.png', pictures.recent);
    const plant = pictures.plant ? save(`plant-${words.today}.png`, pictures.plant) : '';

    const [garden, today, lock] = await Promise.all([
      import('./GardenWidget'),
      import('./TodayWidget'),
      import('./LockWidget'),
    ]);
    const inks = widgetInks();

    garden.default.updateSnapshot({
      year: words.year,
      written: words.written,
      wide,
      tall,
      ...inks,
    });

    // Today now, then each coming day as a dot under its own name until the app is opened.
    const days = Array.from({ length: TIMELINE_DAYS + 1 }, (_, i) => addDays(words.today, i));
    today.default.updateTimeline(
      days.map((day, i) => ({
        date: i === 0 ? new Date() : startOf(day),
        props: { ...widgetDayLabels(day), plant: i === 0 ? plant : '', ...inks },
      })),
    );
    lock.default.updateTimeline(
      days.map((day, i) => ({
        date: i === 0 ? new Date() : startOf(day),
        props: { recent, plant: i === 0 ? plant : '', written: words.written },
      })),
    );
    return true;
  } catch {
    return false;
  }
};
