import React from 'react';
export const ink = '#09162e',
  sky = '#69c5f3',
  blue = '#257caa',
  sea = '#168b93',
  mint = '#65ebc9',
  ivory = '#ffebc8',
  pink = '#fa7469',
  red = '#b43c53',
  gold = '#ffc467',
  plum = '#512f53',
  lilac = '#ae97ff';
export const { sin, cos, PI } = Math;
export const turn = 2 * PI;
export type Frame = { t: number };
export function each(n: number, fn: (i: number) => React.ReactNode) {
  return Array.from({ length: n }, (_, i) => <React.Fragment key={i}>{fn(i)}</React.Fragment>);
}
export function ease(t: number, a = 0, b = 1) {
  const u = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}
export const dot = (x: number, y: number, r: number, c: string, h = r) => (
  <ellipse cx={x} cy={y} rx={r} ry={h} fill={c} />
);
export const path = (d: string, c: string, w = 0, fill = 'none') => (
  <path
    d={d}
    stroke={w ? c : 'none'}
    strokeWidth={w}
    strokeLinejoin="round"
    strokeLinecap="round"
    fill={w ? fill : c}
  />
);
export const line = (x: number, y: number, X: number, Y: number, c: string, w: number) =>
  path(`M${x} ${y}L${X} ${Y}`, c, w);
export const box = (x: number, y: number, w: number, h: number, c: string, r = 8) => (
  <rect x={x} y={y} width={w} height={h} rx={r} fill={c} />
);
export const ring = (x: number, y: number, r: number, c: string, w = 3) => (
  <circle cx={x} cy={y} r={r} stroke={c} strokeWidth={w} fill="none" />
);
export const draw = (d: string, c: string, w: number, p: number) => (
  <path
    d={d}
    fill="none"
    pathLength="1"
    strokeDasharray={`${p} 1`}
    stroke={c}
    strokeWidth={w}
    strokeLinecap="round"
  />
);
export const skyfield = () =>
  each(94, (i) =>
    dot(480 + 478 * sin(i * 24), 265 + 263 * cos(i * 13), i % 5 === 0 ? 1.7 : 0.75, ivory),
  );
