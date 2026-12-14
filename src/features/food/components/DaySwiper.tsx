import { useState } from 'react';

import { DayPage } from './DayPage';
import { goToday } from './nav';

type Props = {
  /** The day the route asks for. */
  day: string;
  today: string;
};

/**
 * A day page that can be swiped to its neighbours. The route names the day it opens on;
 * swiping changes the day shown here without stacking a page per day, and arriving at a
 * route again (or pressing "today") starts over from the route's day.
 */
export function DaySwiper({ day, today }: Props) {
  const [opened, setOpened] = useState(day);
  const [shown, setShown] = useState(day);
  // The route moved on (a link, midnight): follow it.
  if (opened !== day) {
    setOpened(day);
    setShown(day);
  }
  return (
    <DayPage
      day={shown > today ? today : shown}
      today={today}
      onChangeDay={setShown}
      onGoToday={() => {
        setShown(day);
        goToday();
      }}
    />
  );
}
