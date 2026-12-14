import { forwardRef } from 'react';
import Svg, { Circle, G, Path } from 'react-native-svg';

import { daySeed, plantFor, type YearDay } from '@/features/food/domain/garden';

import { PLANTS } from './gardenPlants';

/** The plants are drawn on a 24-unit field and fill a little more than their cell. */
const FIELD = 24;
const OVERGROW = 1.12;

type Props = {
  days: readonly YearDay[];
  columns: number;
  /** One cell's side, in points. */
  cell: number;
  /** Plants, and the dots of days already past. */
  ink: string;
  /** The dots of days still to come. */
  faint: string;
  /** Underline this day's cell. */
  today?: string;
};

/**
 * The garden as one picture: a plant per written day, a dot per day with nothing or still
 * to come. Used by the days page and, drawn off screen, as the source of the widgets'
 * pictures, so both always show the same garden.
 */
export const GardenPicture = forwardRef<Svg, Props>(function GardenPicture(
  { days, columns, cell, ink, faint, today },
  ref,
) {
  const rows = Math.ceil(days.length / columns);
  const scale = (cell / FIELD) * OVERGROW;
  const inset = (cell - FIELD * scale) / 2;
  const dot = Math.max(0.8, cell / 20);
  const sway = cell / 44;
  return (
    <Svg ref={ref} width={columns * cell} height={rows * cell} pointerEvents="none">
      {days.map((d, i) => {
        const x = (i % columns) * cell;
        const y = Math.floor(i / columns) * cell;
        if (d.written) {
          return (
            <G key={d.day} transform={`translate(${x + inset} ${y + inset}) scale(${scale})`}>
              <Path
                d={PLANTS[plantFor(d.day, PLANTS.length)]}
                stroke={ink}
                strokeWidth={1.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </G>
          );
        }
        // Dots sit a touch off the grid, as if placed by hand.
        const n = daySeed(d.day);
        return (
          <Circle
            key={d.day}
            cx={x + cell / 2 + ((n % 5) - 2) * sway}
            cy={y + cell / 2 + (((n >> 3) % 5) - 2) * sway}
            r={dot}
            fill={d.future ? faint : ink}
          />
        );
      })}
      {days.map((d, i) =>
        today !== undefined && d.day === today ? (
          <Path
            key="today"
            d={`M${(i % columns) * cell + cell * 0.2} ${
              Math.floor(i / columns) * cell + cell - 0.5
            }h${cell * 0.6}`}
            stroke={ink}
            strokeWidth={1.5}
            strokeLinecap="round"
          />
        ) : null,
      )}
    </Svg>
  );
});
