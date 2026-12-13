import { router } from 'expo-router';

/**
 * The journal pages' navigation, in one place so every dock goes where its word says.
 *
 * "today" pops everything above Today (`dismissTo`), never one page back: from a day
 * reached through the week, `back()` would open the week. Day ↔ week use `navigate`, so
 * going back and forth never stacks a new page per tap.
 */
export const goToday = () => {
  try {
    router.dismissTo('/food');
  } catch {
    router.navigate('/food');
  }
};

export const goWeek = () => router.navigate('/food/week');

export const goDays = () => router.navigate('/food/days');

export const goDay = (day: string) =>
  router.navigate({ pathname: '/food/day/[day]', params: { day } });
