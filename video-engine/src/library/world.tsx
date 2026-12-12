import React from 'react';
import {
  Frame,
  each,
  ease,
  dot,
  box,
  path,
  ring,
  line,
  draw,
  ink,
  sky,
  blue,
  sea,
  mint,
  ivory,
  pink,
  red,
  gold,
  plum,
  lilac,
  PI,
  sin,
  cos,
  turn,
  skyfield,
} from './draw';

export function Orbit({ t }: Frame) {
  const bodies = [140, 236, 357].map((r, i) => {
    const a = i + turn * t * (357 / r) ** 1.5;
    return { x: 480 + r * cos(a), y: 270 + 0.52 * r * sin(a), r: 14 + i * 6, c: [ivory, pink, mint][i] };
  });
  return (
    <>
      {skyfield()}
      {[140, 236, 357].map((r) => (
        <ellipse
          key={r}
          cx="480"
          cy="270"
          rx={r}
          ry={0.52 * r}
          stroke={blue}
          fill="none"
          strokeWidth="2"
        />
      ))}
      {bodies
        .filter((b) => b.y < 270)
        .map((b) => (
          <g key={b.c}>{dot(b.x, b.y, b.r, b.c)}</g>
        ))}
      {dot(480, 270, 83, pink)}
      {dot(480, 270, 73, gold)}
      {bodies
        .filter((b) => b.y >= 270)
        .map((b) => (
          <g key={b.c}>{dot(b.x, b.y, b.r, b.c)}</g>
        ))}
    </>
  );
}
export function Lunar({ t }: Frame) {
  const a = t * turn;
  return (
    <>
      {skyfield()}
      {dot(480, 270, 159, ink)}
      {path(
        `M480 111 A159 159 0 0 ${t < 0.5 ? 1 : 0} 480 429 A${Math.abs(159 * cos(a))} 159 0 0 ${cos(a) < 0 === t < 0.5 ? 1 : 0} 480 111`,
        ivory,
      )}
      {ring(480, 270, 160, sky, 2)}
    </>
  );
}
export function Expansion({ t }: Frame) {
  const k = 0.43 + 0.57 * ease(t);
  return (
    <>
      {skyfield()}
      {each(15, (i) => (
        <g
          transform={`translate(${480 + ((i % 5) - 2) * 180 * k} ${270 + (Math.floor(i / 5) - 1) * 175 * k}) rotate(${i * 33}) scale(1 .55)`}
        >
          {each(40, (j) =>
            dot(1.16 * j * cos(j * 0.36), 1.16 * j * sin(j * 0.36), 4, j % 2 ? sky : lilac),
          )}
          {dot(0, 0, 12, gold)}
        </g>
      ))}
    </>
  );
}
export function Comet({ t }: Frame) {
  const p = ease(t),
    x = 155 + 669 * p,
    y = 362 - 243 * sin(PI * p);
  return (
    <>
      {skyfield()}
      {dot(480, 462, 85, gold)}
      <g transform={`translate(${x} ${y}) rotate(${(Math.atan2(y - 462, x - 480) * 180) / PI})`}>
        {path('M0 -21L318 3L0 21Z', blue)}
        {path('M0 -17L248 -7L0 11Z', mint)}
        {path('M0 0Q146 47 240 156Q71 47 0 25Z', ivory)}
        {dot(0, 0, 28, sky)}
        {dot(0, 0, 18, ivory)}
      </g>
    </>
  );
}
export function Redshift({ t }: Frame) {
  const p = ease(t);
  return (
    <>
      {skyfield()}
      {each(2, (j) => {
        const d = Array.from(
          { length: 385 },
          (_, i) =>
            (i ? 'L' : 'M') + (96 + 2 * i) + ' ' + (157 + 219 * j + 69 * sin((i * 0.16) / (1 + j * p))),
        ).join('');
        return (
          <>
            {line(96, 157 + j * 219, 864, 157 + j * 219, blue, 2)}
            {path(d, j ? `rgb(${103 + 145 * p},${192 - 87 * p},${241 - 145 * p})` : sky, 8)}
          </>
        );
      })}
    </>
  );
}

export function Bee({ t }: Frame) {
  const p = ease(t);
  return (
    <>
      {line(718, 284, 718, 540, sea, 16)}
      {each(9, (i) => (
        <g transform={`rotate(${40 * i} 718 300)`}>{dot(718, 222, 36, pink, 62)}</g>
      ))}
      {dot(718, 300, 57, gold)}
      <g
        transform={`translate(${173 + 425 * p} ${247 - 94 * sin(PI * p) + 24 * p}) rotate(${-15 + 26 * p})`}
      >
        {each(3, (i) => path(`M${i * 24 - 36} 19l-17 41h23`, ink, 8))}
        {dot(0, 0, 79, gold, 46)}
        {each(3, (i) => path(`M${i * 34 - 41} -36q-17 35 0 72`, ink, 15))}
        {[-1, 1].map((s) => (
          <g key={s} transform={`translate(0 -25) rotate(${s * 32 + 32 * sin(16 * PI * t)})`}>
            {dot(-14, -48, 26, sky, 54)}
          </g>
        ))}
        {dot(68, 0, 37, ink)}
        {dot(80, -8, 7, ivory)}
        {path('M78 -28q5 -43 38 -42', ink, 6)}
      </g>
    </>
  );
}
export function Ant({ t }: Frame) {
  const step = turn * 6 * t;
  return (
    <>
      {path('M0 371H960V540H0Z', '#614050')}
      {each(64, (i) => dot((i * 137) % 960, 392 + ((i * 33) % 139), 3 + (i % 7), '#916052'))}
      <g transform={`translate(${157 + 590 * t} 291)`}>
        {each(6, (i) => {
          const x = ((i % 3) - 1) * 45,
            a = step + PI * (i % 2),
            offset = i < 3 ? 0 : 21;
          return path(
            `M${x * 0.5} 0L${x * 1.6 + offset + 14 * cos(a)} -21L${x * 2 + offset + 28 * cos(a)} ${80 - 24 * Math.max(0, sin(a))}`,
            i < 3 ? red : pink,
            9,
          );
        })}
        {dot(-79, -7, 62, red, 42)}
        {dot(0, 0, 34, pink, 27)}
        {dot(63, -13, 42, red)}
        {dot(75, -24, 7, ivory)}
        {each(2, (i) => path(`M78 -39l${24 + i * 23} -42l39 ${14 * sin(step + i)}`, pink, 6))}
      </g>
    </>
  );
}
export function Butterfly({ t }: Frame) {
  return (
    <g transform={`translate(${345 + 260 * t} ${312 - 54 * sin(t * PI * 3)}) rotate(19)`}>
      {[-1, 1].map((s) => (
        <g key={s} transform={`scale(${s * (0.22 + 0.78 * cos(PI * t * 6) ** 2)} 1)`}>
          {path('M0 0C224 -312 321 -92 115 18C231 141 33 209 0 19Z', ink, 15, lilac)}
          {path('M0 0L163 -97M0 10L127 5M0 14L106 110', ink, 7)}
          {dot(165, -65, 33, ink)}
          {dot(165, -65, 19, gold)}
          {dot(82, 62, 25, ink)}
          {dot(82, 62, 13, mint)}
          {path('M0 -69Q21 -136 51 -127', ivory, 5)}
        </g>
      ))}
      {dot(0, 0, 17, ink, 103)}
    </g>
  );
}
export function Fish({ t }: Frame) {
  const a = t * turn * 4;
  return (
    <>
      {each(34, (i) =>
        ring(40 + ((i * 139) % 881), 530 - ((i * 79 + 193 * t) % 526), 4 + (i % 9), blue, 2),
      )}
      <g transform={`translate(${283 + 385 * t} ${270 + 32 * sin(a * 0.5)})`}>
        <g transform={`translate(-112 0) scale(${0.74 + 0.24 * cos(a)} 1) rotate(${16 * sin(a)})`}>
          {path('M0 0L-129 -88Q-89 0 -129 88Z', gold)}
        </g>
        {path('M-141 0Q-39 -182 150 0Q-25 177 -141 0', mint)}
        {path('M56 -58Q16 0 56 58', sea, 8)}
        {dot(87, -12, 14, ink)}
        <g transform={`rotate(${19 * sin(a)} 0 0)`}>{path('M0 0Q-68 -38 -69 50Q-22 40 0 0', gold)}</g>
      </g>
    </>
  );
}
export function Flower({ t }: Frame) {
  const p = ease(t);
  return (
    <>
      {line(480, 244, 480, 540, sea, 20)}
      {path('M482 484Q333 486 311 377Q439 357 482 484', mint)}
      {each(12, (i) => (
        <g transform={`translate(480 242) rotate(${(30 * i - 165) * (0.1 + 0.9 * p)})`}>
          {dot(0, -111, 42, i % 2 ? pink : red, 85)}
        </g>
      ))}
      {dot(480, 242, 39 + 20 * p, gold)}
      {each(18, (i) => dot(480 + 29 * cos((i * turn) / 18), 242 + 29 * sin((i * turn) / 18), 4, ivory))}
    </>
  );
}
