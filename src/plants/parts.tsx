/**
 * Placeholder plant parts. Simple line drawings on a 100×100 canvas with the
 * ground at y=86. Real illustrations will replace these via the registry.
 */
import { Circle, Ellipse, G, Path } from 'react-native-svg';

export type Ink = { line: string; fill: string; accent: string };

export const GROUND_Y = 86;

export const stroke = (ink: Ink, width = 1.8) => ({
  stroke: ink.line,
  strokeWidth: width,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
});

export function Ground({ ink }: { ink: Ink }) {
  return <Path d="M20 86 Q35 84 50 86 T80 86" fill="none" {...stroke(ink, 1.4)} opacity={0.6} />;
}

/** A leaf from (x, y) pointing left (dir -1) or right (dir 1). */
export function Leaf({
  x,
  y,
  dir,
  size,
  ink,
}: {
  x: number;
  y: number;
  dir: 1 | -1;
  size: number;
  ink: Ink;
}) {
  const tipX = x + dir * size;
  const tipY = y - size * 0.55;
  const d = `M${x} ${y} Q${x + dir * size * 0.45} ${y - size * 0.95} ${tipX} ${tipY} Q${x + dir * size * 0.6} ${y + size * 0.05} ${x} ${y} Z`;
  return <Path d={d} fill={ink.fill} fillOpacity={0.45} {...stroke(ink, 1.4)} />;
}

export function Stem({
  from = GROUND_Y,
  to,
  x = 50,
  bend = 0,
  ink,
}: {
  from?: number;
  to: number;
  x?: number;
  bend?: number;
  ink: Ink;
}) {
  const mid = (from + to) / 2;
  return <Path d={`M${x} ${from} Q${x + bend} ${mid} ${x} ${to}`} fill="none" {...stroke(ink)} />;
}

export function Sprout({ ink }: { ink: Ink }) {
  return (
    <G>
      <Stem to={74} ink={ink} />
      <Leaf x={50} y={76} dir={-1} size={9} ink={ink} />
      <Leaf x={50} y={76} dir={1} size={9} ink={ink} />
    </G>
  );
}

/** Stage 0: a mound of soil with a seed tucked in. */
export function Planted({ ink }: { ink: Ink }) {
  return (
    <G>
      <Path d="M36 86 Q50 76 64 86" fill={ink.fill} fillOpacity={0.15} {...stroke(ink, 1.4)} />
      <Ellipse cx={50} cy={82} rx={2.6} ry={1.8} fill={ink.line} />
    </G>
  );
}

export function Flower({
  x,
  y,
  r,
  ink,
  petals = 5,
}: {
  x: number;
  y: number;
  r: number;
  ink: Ink;
  petals?: number;
}) {
  return (
    <G>
      {Array.from({ length: petals }, (_, i) => {
        const a = (i / petals) * Math.PI * 2 - Math.PI / 2;
        return (
          <Circle
            key={i}
            cx={x + Math.cos(a) * r}
            cy={y + Math.sin(a) * r}
            r={r * 0.75}
            fill={ink.accent}
            fillOpacity={0.55}
            {...stroke(ink, 1.1)}
          />
        );
      })}
      <Circle cx={x} cy={y} r={r * 0.55} fill={ink.line} />
    </G>
  );
}
