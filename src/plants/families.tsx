import type { ReactNode } from 'react';
import { Circle, G, Path, Rect } from 'react-native-svg';

import type { AreaKey } from '@/domain';

import { Flower, GROUND_Y, type Ink, Leaf, Planted, Sprout, Stem, stroke } from './parts';

type Grown = (ink: Ink) => ReactNode;
/** Stages 2, 3 and 4 for one family. Stages 0 and 1 are shared (planted, sprout). */
type Family = [Grown, Grown, Grown];

const leafPairs = (ink: Ink, ys: number[], size: number) =>
  ys.flatMap((y, i) => [
    <Leaf key={`l${i}`} x={50} y={y} dir={-1} size={size} ink={ink} />,
    <Leaf key={`r${i}`} x={50} y={y} dir={1} size={size} ink={ink} />,
  ]);

/** Body: herbs. Pairs of leaves on a soft stem, then tiny flowers. */
const herbs: Family = [
  (ink) => (
    <G>
      <Stem to={62} bend={2} ink={ink} />
      {leafPairs(ink, [78, 68], 11)}
    </G>
  ),
  (ink) => (
    <G>
      <Stem to={48} bend={3} ink={ink} />
      {leafPairs(ink, [80, 70, 60, 52], 13)}
    </G>
  ),
  (ink) => (
    <G>
      <Stem to={36} bend={3} ink={ink} />
      {leafPairs(ink, [80, 70, 60, 50, 42], 14)}
      {[34, 30, 38].map((y, i) => (
        <Circle key={i} cx={46 + i * 4} cy={y} r={2.4} fill={ink.accent} {...stroke(ink, 1)} />
      ))}
    </G>
  ),
];

const trunk = (ink: Ink, top: number, width: number) => (
  <Path
    d={`M${50 - width} ${GROUND_Y} Q${50 - width / 2} ${(GROUND_Y + top) / 2} 50 ${top} Q${50 + width / 2} ${(GROUND_Y + top) / 2} ${50 + width} ${GROUND_Y}`}
    fill={ink.line}
    fillOpacity={0.15}
    {...stroke(ink)}
  />
);
const canopy = (ink: Ink, cy: number, r: number) => (
  <Path
    d={`M${50 - r} ${cy} q0 ${-r} ${r} ${-r} q${r} 0 ${r} ${r} q0 ${r * 0.8} ${-r} ${r * 0.8} q${-r} 0 ${-r} ${-r * 0.8} Z`}
    fill={ink.fill}
    fillOpacity={0.35}
    {...stroke(ink)}
  />
);
const fruit = (ink: Ink, spots: [number, number][]) =>
  spots.map(([x, y], i) => (
    <Circle key={i} cx={x} cy={y} r={3} fill={ink.accent} {...stroke(ink, 1.1)} />
  ));

/** Money: fruit trees. The canopy fills out, then fruit appears. */
const fruitTree: Family = [
  (ink) => (
    <G>
      {trunk(ink, 64, 2)}
      {canopy(ink, 62, 10)}
    </G>
  ),
  (ink) => (
    <G>
      {trunk(ink, 54, 3)}
      {canopy(ink, 50, 16)}
      {fruit(ink, [
        [44, 50],
        [57, 45],
      ])}
    </G>
  ),
  (ink) => (
    <G>
      {trunk(ink, 50, 4)}
      {canopy(ink, 44, 22)}
      {fruit(ink, [
        [38, 44],
        [50, 36],
        [62, 42],
        [45, 54],
        [58, 53],
      ])}
    </G>
  ),
];

const stems = (ink: Ink, tops: [number, number][]) =>
  tops.map(([x, y], i) => (
    <Path
      key={i}
      d={`M50 ${GROUND_Y} Q${(50 + x) / 2} ${(GROUND_Y + y) / 2 + 6} ${x} ${y}`}
      fill="none"
      {...stroke(ink, 1.5)}
    />
  ));

/** People: wildflowers. More stems, then open flowers. */
const wildflowers: Family = [
  (ink) => (
    <G>
      {stems(ink, [
        [44, 64],
        [56, 60],
      ])}
      <Circle cx={44} cy={62} r={3} fill={ink.accent} fillOpacity={0.5} {...stroke(ink, 1.1)} />
      <Circle cx={56} cy={58} r={3} fill={ink.accent} fillOpacity={0.5} {...stroke(ink, 1.1)} />
      <Leaf x={50} y={80} dir={1} size={9} ink={ink} />
    </G>
  ),
  (ink) => (
    <G>
      {stems(ink, [
        [38, 56],
        [52, 46],
        [64, 58],
      ])}
      <Flower x={38} y={54} r={3.5} ink={ink} />
      <Flower x={52} y={44} r={3.5} ink={ink} />
      <Circle cx={64} cy={56} r={3} fill={ink.accent} fillOpacity={0.5} {...stroke(ink, 1.1)} />
      <Leaf x={50} y={80} dir={-1} size={10} ink={ink} />
      <Leaf x={50} y={78} dir={1} size={10} ink={ink} />
    </G>
  ),
  (ink) => (
    <G>
      {stems(ink, [
        [30, 52],
        [42, 40],
        [54, 34],
        [66, 44],
        [74, 58],
      ])}
      <Flower x={30} y={50} r={4} ink={ink} />
      <Flower x={42} y={38} r={4.5} ink={ink} />
      <Flower x={54} y={32} r={5} ink={ink} />
      <Flower x={66} y={42} r={4.5} ink={ink} />
      <Flower x={74} y={56} r={4} ink={ink} />
      <Leaf x={50} y={80} dir={-1} size={12} ink={ink} />
      <Leaf x={50} y={78} dir={1} size={12} ink={ink} />
    </G>
  ),
];

const cactusBody = (ink: Ink, height: number, width: number) => (
  <G>
    <Rect
      x={50 - width / 2}
      y={GROUND_Y - height}
      width={width}
      height={height}
      rx={width / 2}
      fill={ink.fill}
      fillOpacity={0.35}
      {...stroke(ink)}
    />
    <Path
      d={`M50 ${GROUND_Y - height + 4} L50 ${GROUND_Y - 2}`}
      {...stroke(ink, 1)}
      opacity={0.5}
    />
  </G>
);
const arm = (ink: Ink, side: 1 | -1, y: number, len: number, up: number) => (
  <Path
    d={`M${50 + side * 6} ${y} h${side * len} q${side * 4} 0 ${side * 4} ${-4} v${-up}`}
    fill="none"
    {...stroke(ink, 6)}
    stroke={ink.fill}
    strokeOpacity={0.6}
  />
);

/** Travel: cacti. Taller, then arms, then a flower on top. */
const cactus: Family = [
  (ink) => cactusBody(ink, 18, 14),
  (ink) => (
    <G>
      {arm(ink, 1, 64, 6, 10)}
      {cactusBody(ink, 32, 14)}
    </G>
  ),
  (ink) => (
    <G>
      {arm(ink, 1, 62, 7, 14)}
      {arm(ink, -1, 70, 7, 10)}
      {cactusBody(ink, 44, 15)}
      <Flower x={50} y={40} r={3.5} ink={ink} />
    </G>
  ),
];

const tier = (ink: Ink, top: number, half: number, height: number) => (
  <Path
    d={`M50 ${top} L${50 + half} ${top + height} Q50 ${top + height - 3} ${50 - half} ${top + height} Z`}
    fill={ink.fill}
    fillOpacity={0.35}
    {...stroke(ink)}
  />
);

/** Work: small trees (pines). One tier per stage. */
const pine: Family = [
  (ink) => (
    <G>
      <Stem to={74} ink={ink} />
      {tier(ink, 58, 11, 18)}
    </G>
  ),
  (ink) => (
    <G>
      <Stem to={74} ink={ink} />
      {tier(ink, 56, 15, 20)}
      {tier(ink, 44, 11, 18)}
    </G>
  ),
  (ink) => (
    <G>
      <Stem to={74} ink={ink} />
      {tier(ink, 56, 18, 22)}
      {tier(ink, 42, 14, 20)}
      {tier(ink, 30, 10, 17)}
      <Circle cx={50} cy={29} r={2.5} fill={ink.accent} {...stroke(ink, 1)} />
    </G>
  ),
];

const vinePath = (ink: Ink, top: number) => {
  const turns = Math.floor((GROUND_Y - top) / 12);
  let d = `M50 ${GROUND_Y}`;
  for (let i = 0; i < turns; i++) {
    const y = GROUND_Y - (i + 1) * 12;
    d += ` Q${i % 2 ? 40 : 60} ${y + 6} 50 ${y}`;
  }
  return <Path d={d} fill="none" {...stroke(ink, 1.6)} />;
};
const stake = (ink: Ink, top: number) => (
  <Path d={`M50 ${GROUND_Y} L50 ${top}`} {...stroke(ink, 1)} opacity={0.4} />
);
const vineLeaves = (ink: Ink, ys: number[]) =>
  ys.map((y, i) => <Leaf key={i} x={50} y={y} dir={i % 2 ? -1 : 1} size={10} ink={ink} />);

/** Projects: vines climbing a stake, flowering at the top. */
const vine: Family = [
  (ink) => (
    <G>
      {stake(ink, 50)}
      {vinePath(ink, 62)}
      {vineLeaves(ink, [76, 66])}
    </G>
  ),
  (ink) => (
    <G>
      {stake(ink, 36)}
      {vinePath(ink, 46)}
      {vineLeaves(ink, [78, 68, 58, 50])}
    </G>
  ),
  (ink) => (
    <G>
      {stake(ink, 24)}
      {vinePath(ink, 26)}
      {vineLeaves(ink, [80, 70, 60, 50, 40, 32])}
      <Flower x={56} y={30} r={3.5} ink={ink} />
      <Flower x={44} y={44} r={3} ink={ink} />
    </G>
  ),
];

export const FAMILIES: Record<AreaKey, Family> = {
  body: herbs,
  money: fruitTree,
  people: wildflowers,
  travel: cactus,
  work: pine,
  projects: vine,
};

export const sharedStages = { planted: Planted, sprout: Sprout };
