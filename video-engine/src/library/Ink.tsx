import React from 'react';

import { box, cos, dot, draw, each, ease, line, path, sin } from './draw';

type Point = [number, number];
const graphite = '#302823',
  brass = '#b77b38',
  paper = '#f5efdf',
  honey = '#e9b64f',
  teal = '#165451';
function curve(x: number, y: number, rx: number, ry: number): Point[] {
  return Array.from({ length: 81 }, (_, i) => [
    x + rx * cos((i * Math.PI) / 40),
    y + ry * sin((i * Math.PI) / 40),
  ]);
}
function trace(points: Point[], p: number) {
  const lengths = points.map(([x, y], i) =>
    i ? Math.hypot(x - points[i - 1][0], y - points[i - 1][1]) : 0,
  );
  let d = p * lengths.reduce((a, b) => a + b, 0);
  let i = 1;
  while (i < points.length - 1 && d > lengths[i]) d -= lengths[i++];
  const [x, y] = points[i - 1],
    [u, v] = points[i];
  return [x + ((u - x) * d) / lengths[i], y + ((v - y) * d) / lengths[i]];
}
function nib(x: number, y: number) {
  return (
    <g transform={`translate(${x} ${y}) rotate(39)`}>
      {path('M0 0L-9 -28L0 -48L9 -28Z', graphite, 1.4, honey)}
      {line(0, -3, 0, -24, graphite, 1.5)}
      {dot(0, -24, 2.7, graphite)}
      {box(-12, -219, 24, 180, teal, 9)}
      {box(-12, -62, 24, 8, brass, 2)}
      {line(-8, -202, -8, -71, '#618982', 2.3)}
      {box(-13, -246, 26, 85, graphite, 6)}
      {box(-13, -170, 26, 7, honey, 2)}
      {line(5, -241, 5, -189, honey, 3)}
    </g>
  );
}
function arm(t: number) {
  const elapsed = Math.max(0, t - 5.18);
  return 0.173 * (1 - Math.exp(-2.8 * elapsed) * cos(elapsed * 8));
}
function strokes(angle: number): Point[][] {
  const beam = 188 * cos(angle),
    lift = 188 * sin(angle);
  const parts: Point[][] = [
    [
      [-77, 186],
      [-65, 166],
      [-31, 162],
      [-15, 142],
      [15, 142],
      [31, 162],
      [65, 166],
      [77, 186],
      [-77, 186],
    ],
    [
      [-10, 142],
      [-6, -114],
      [0, -139],
      [6, -114],
      [10, 142],
    ],
    [
      [-beam, -89 - lift],
      [0, -103],
      [beam, -89 + lift],
    ],
    curve(0, -103, 14, 14),
  ];
  for (const s of [-1, 1]) {
    const x = s * beam,
      y = -89 + s * lift;
    parts.push(
      [
        [x - 75, y + 144],
        [x, y],
        [x + 75, y + 144],
      ],
      [
        [x - 76, y + 144],
        [x - 65, y + 158],
        [x - 34, y + 171],
        [x, y + 175],
        [x + 34, y + 171],
        [x + 65, y + 158],
        [x + 76, y + 144],
        [x - 76, y + 144],
      ],
      curve(x, y, 5, 5),
    );
  }
  return parts;
}
function coin(x: number, y: number) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {box(-35, -12, 70, 15, brass, 4)}
      {each(13, (i) => line(i * 5 - 30, -8, i * 5 - 30, 0, honey, 2))}
      {dot(0, -12, 35, honey, 6)}
      {path('M-35 -12v12q35 9 70 0v-12', graphite, 2)}
      <ellipse cy="-12" rx="35" ry="6" fill="none" stroke={graphite} strokeWidth="2" />
    </g>
  );
}
export function InkArtwork({ t, standalone = true }: { t: number; standalone?: boolean }) {
  const a = arm(t);
  const parts = strokes(a);
  const timings = [0, 0.39, 0.76, 1.22, 1.38, 1.8, 2.08, 2.21, 2.62, 2.93, 3.08];
  const at = timings.findIndex((end, i) => i > 0 && t < end) - 1;
  const inkIn = ease(t, 2.98, 3.55);
  const pos = (i: number) => ease(t, timings[i], timings[i + 1]);
  const [x, y] = at < 0 ? [0, 0] : trace(parts[at], pos(at));
  return (
    <svg width="100%" height="100%" viewBox="0 0 960 540" style={{ background: paper }}>
      <defs>
        <filter id="paper-grain">
          <feTurbulence type="fractalNoise" baseFrequency=".77" numOctaves="3" stitchTiles="stitch" />
        </filter>
      </defs>
      <rect width="960" height="540" filter="url(#paper-grain)" opacity=".12" />
      <g transform="translate(323 251)">
        <g opacity={inkIn}>
          {dot(0, 192, 140, '#d9cbb2', 8)}
          {[0, 1, 5, 8].map((i) => (
            <polygon key={i} points={parts[i].join(' ')} fill={i === 1 ? brass : honey} />
          ))}
          {dot(0, -103, 14, brass)}
          {dot(0, -103, 6, honey)}
          {each(15, (i) => line(-53 + i * 7, 168, -59 + i * 7, 181, brass, 1))}
        </g>
        {parts.map((p, i) => (
          <g key={i}>{pos(i) > 0 && draw('M' + p.join('L'), graphite, i === 2 ? 6 : 2.6, pos(i))}</g>
        ))}
        {[-1, 1].map((s) => (
          <g key={s}>
            {[0, 1, 2, 3].slice(0, s < 0 ? 3 : 4).map((i) => {
              const time = t - (i === 3 ? 4.76 : 3.17 + i * 0.25);
              if (time < 0) return null;
              const fall = 226 * (1 - Math.min(1, time / 0.42) ** 2);
              const rebound =
                time > 0.42 ? 12 * Math.abs(sin((time - 0.42) * 16)) * Math.exp(-10 * (time - 0.42)) : 0;
              return (
                <g key={i} opacity={ease(time, 0, 0.1)}>
                  {coin(s * 188 * cos(a), 49 + s * 188 * sin(a) - 17 * i - fall - rebound)}
                </g>
              );
            })}
          </g>
        ))}
        {at >= 0 && nib(x, y)}
      </g>
      <g direction="rtl" fontFamily="Arial, sans-serif" textAnchor="end">
        {standalone && (
          <text x="657" y="146" fontSize="23" fontWeight="bold" fill={brass}>
            العلم في حكاية
          </text>
        )}
        <g opacity={ease(t, 0.49, 1.03)}>
          <text x="646" y="235" fontSize="53" fontWeight="bold" fill={graphite}>
            ما الذي رجّح
          </text>
          <text x="711" y="310" fontSize="64" fontWeight="bold" fill={teal}>
            الكفّة؟
          </text>
        </g>
        {draw('M870 340Q748 329 658 344', brass, 4, ease(t, 5.45, 6.14))}
        <text x="662" y="396" fontSize="29" fill={graphite} opacity={ease(t, 5.9, 6.5)}>
          عملة إضافية واحدة
        </text>
      </g>
    </svg>
  );
}
