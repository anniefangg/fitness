import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';

import type { AreaKey, Stage } from '@/domain';
import { useTheme } from '@/theme';

import { FAMILIES, sharedStages } from './families';
import { Ground, type Ink, stroke } from './parts';

// The art lives between y=20 (tallest bloom) and y=92 (just below ground).
const CROP_VIEWBOX = '0 20 100 72';
const CROP_RATIO = 72 / 100;

type Props = {
  area: AreaKey;
  stage: Stage;
  size?: number;
  composted?: boolean;
};

/**
 * The single entry point for plant art. To use real illustrations, replace the
 * body of this component (or FAMILIES) with your own images keyed by area and
 * stage; nothing else in the app draws plants.
 */
export function Plant({ area, stage, size = 96, composted = false }: Props) {
  const t = useTheme();
  const ink: Ink = { line: t.color.ink, fill: t.color.area[area], accent: t.color.area[area] };

  let art;
  if (composted) art = <Compost ink={{ ...ink, fill: t.color.soil }} />;
  else if (stage === 0) art = <sharedStages.planted ink={{ ...ink, fill: t.color.soil }} />;
  else if (stage === 1) art = <sharedStages.sprout ink={ink} />;
  else art = FAMILIES[area][stage - 2](ink);

  return (
    <Svg
      width={size}
      height={size * CROP_RATIO}
      viewBox={CROP_VIEWBOX}
      accessibilityRole="image"
      accessibilityLabel={composted ? `${area} compost` : `${area} plant, stage ${stage} of 4`}
    >
      <Ground ink={ink} />
      {art}
    </Svg>
  );
}

/** Composted goals: a low mound of soil. */
function Compost({ ink }: { ink: Ink }) {
  return (
    <G>
      <Path d="M26 86 Q50 68 74 86 Z" fill={ink.fill} fillOpacity={0.45} {...stroke(ink, 1.4)} />
      {[
        [40, 81],
        [50, 77],
        [58, 82],
        [46, 84],
      ].map(([x, y], i) => (
        <Circle key={i} cx={x} cy={y} r={1.2} fill={ink.line} opacity={0.6} />
      ))}
    </G>
  );
}

/** A loose idea waiting in the seeds tray. */
export function Seed({ size = 28 }: { size?: number }) {
  const t = useTheme();
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20">
      <Ellipse
        cx={10}
        cy={11}
        rx={4.5}
        ry={6}
        transform="rotate(25 10 11)"
        fill={t.color.soil}
        fillOpacity={0.5}
        stroke={t.color.ink}
        strokeWidth={1.2}
      />
      <Path
        d="M9 7 Q11 10 10 14"
        stroke={t.color.ink}
        strokeWidth={0.8}
        fill="none"
        opacity={0.5}
      />
    </Svg>
  );
}
