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
} from './draw';

export function Lungs({ t }: Frame) {
  const p = sin(t * PI) ** 2;
  return (
    <>
      {line(480, 62, 480, 217, ivory, 34)}
      {each(8, (i) => line(462, 70 + 16 * i, 498, 70 + 16 * i, sea, 6))}
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(480 192) scale(${s * (1 + 0.14 * p)} ${1 + 0.21 * p})`}>
          {path('M22 18 Q49 -127 121 -56 Q205 23 182 161 Q165 213 37 166 Q4 162 22 18', red, 6, pink)}
          {path('M0 0Q80 25 91 140', ivory, 16)}
          {each(5, (i) =>
            path(
              `M${36 + i * 13} ${18 + i * 21} q${i % 2 ? -45 : 55} 4 ${i % 2 ? -40 : 68} 42`,
              ivory,
              6,
            ),
          )}
        </g>
      ))}
      {path(`M220 440 Q480 ${305 + p * 125} 740 440`, mint, 15)}
    </>
  );
}
export function Heart({ t }: Frame) {
  const beat = sin(PI * ease(t, 0.18, 0.82)) ** 2;
  return (
    <g transform={`translate(480 271) scale(${1 - 0.13 * beat} ${1 - 0.09 * beat})`}>
      {path('M-44 -36V-110C-44 -210 116 -203 122 -92V-27', red, 48)}
      {each(3, (i) => line(2 + i * 34, -158, i * 40 - 7, -201, pink, 15))}
      {path('M-96 0V-151 M-44 -6Q-46 -96 46 -95H169', sky, 33)}
      {path('M-130 -50Q-149 -117 -63 -100C82 -123 161 -29 133 172Q-14 176 -130 -50', red, 7, pink)}
      {path('M-124 -64Q-19 -97 30 35L93 159Q-20 129 -124 -64', blue)}
      {path('M-12 -69Q50 -20 55 56L103 142M43 3L100 -22M62 69L18 38', ivory, 5)}
      {each(5, (i) => dot(120, -22 - 118 * ease(t, 0.24 + 0.04 * i, 0.58 + 0.04 * i), 7, gold))}
    </g>
  );
}
export function Iris({ t }: Frame) {
  const r = 79 - 50 * ease(t, 0.22, 0.84);
  return (
    <>
      {path('M141 270Q480 -65 819 270Q480 605 141 270', sky, 7, ivory)}
      {dot(480, 270, 156, sea)}
      {each(74, (i) => (
        <g transform={`rotate(${(i * 360) / 74} 480 270)`}>
          {line(480, 270 + r, 480, 393 + 23 * sin(i) ** 2, i % 3 ? mint : blue, 4)}
        </g>
      ))}
      {dot(480, 270, r, ink)}
      {dot(435, 211, 24, 'white')}
      {dot(469, 187, 9, 'white')}
      <g opacity={ease(t, 0.08, 0.25)}>
        {each(4, (i) => line(121 + 55 * i, 57, 181 + 55 * i, 126, gold, 9))}
      </g>
    </>
  );
}
export function Elbow({ t }: Frame) {
  const p = ease(t);
  return (
    <>
      {line(236, 118, 461, 360, ivory, 38)}
      {dot(236, 118, 33, ivory)}
      <g transform={`translate(461 360) rotate(${-54 * p})`}>
        {[-1, 1].map((i) => (
          <g key={i}>{line(0, i * 9, 250, i * 14, ivory, 13)}</g>
        ))}
        {dot(273, 0, 47, pink, 31)}
        {each(4, (i) => line(298, i * 13 - 19, 343 - 6 * Math.abs(i - 1.5), i * 15 - 21, pink, 11))}
        {line(257, -16, 300, -51, pink, 15)}
      </g>
      {dot(461, 360, 34, ivory)}
      <g transform="rotate(46 363 218)">
        {dot(363, 218, 156 - 19 * p, red, 32 + 24 * p)}
        {dot(352, 205, 99, pink, 12 + 10 * p)}
      </g>
    </>
  );
}
export function Drum({ t }: Frame) {
  const d = 19 * sin(t * turn * 4) * sin(PI * t);
  return (
    <>
      {path(
        'M454 343C439 453 365 414 365 335C365 270 262 154 395 116Q509 91 472 218L632 218V330Z',
        red,
        15,
        pink,
      )}
      {path('M389 173Q449 150 409 249L452 271H646', plum, 37)}
      {path(`M620 205 Q${632 + d * 2} 270 640 344`, ivory, 12)}
      {line(633 + d, 271, 696, 217, gold, 14)}
      {line(696, 217, 753 + d * 0.37, 269, gold, 12)}
      {path('M739 266C753 139 922 252 836 319C761 379 732 254 807 248Q861 253 805 292', mint, 16)}
      {each(5, (i) => (
        <g opacity={sin(PI * ((t + i / 5) % 1))}>
          {draw(`M${42 + 244 * ((t + i / 5) % 1)} 207q51 63 0 126`, gold, 7, 1)}
        </g>
      ))}
    </>
  );
}
export function Valve({ t }: Frame) {
  const open = sin(PI * ease(t, 0.12, 0.9)),
    x = 438 + 126 * open;
  return (
    <>
      {box(42, 144, 876, 252, plum, 46)}
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(0 270) scale(1 ${s})`}>
          {line(42, 126, 918, 126, pink, 32)}
          {path(`M344 115 Q445 94 ${x} ${94 * open}`, ivory, 13)}
        </g>
      ))}
      {each(6, (i) => dot(88 + i * 44 + 520 * ease(t, 0.16, 0.84), 250 + 40 * (i % 2), 23, pink, 13))}
    </>
  );
}
export function Swallow({ t }: Frame) {
  const y = 99 + 350 * ease(t);
  return (
    <>
      {[-1, 1].map((s) => (
        <g key={s}>
          {each(25, (i) => {
            const z = 64 + i * 17,
              width =
                62 + 17 * Math.exp(-((z - y) ** 2) / 1800) - 45 * Math.exp(-((z - y + 67) ** 2) / 1300);
            return line(480 + s * width, z, 480 + s * (width + 53), z, i % 2 ? red : pink, 17);
          })}
        </g>
      ))}
      {dot(480, y, 49, gold, 40)}
      {dot(469, y - 12, 20, ivory, 8)}
    </>
  );
}
export function Pulse({ t }: Frame) {
  const center = 820 * ease(t) + 70;
  const pts = Array.from({ length: 170 }, (_, i) => {
    const x = 57 + i * 5;
    return [x, Math.exp(-((x - center) ** 2) / 4000)] as const;
  });
  return (
    <>
      {box(48, 158, 864, 224, plum)}
      {[-1, 1].map((s) => (
        <g key={s}>
          {path(
            pts.map(([x, p], i) => (i ? 'L' : 'M') + x + ' ' + (270 + s * (106 + 47 * p))).join(''),
            pink,
            31,
          )}
        </g>
      ))}
      {each(16, (i) => dot(96 + i * 48, 233 + 74 * (i % 2), 23, red, 14))}
      {draw('M71 96H319L352 90L369 103L390 36L414 129L442 96H895', mint, 6, t)}
    </>
  );
}
export function Skin({ t }: Frame) {
  const p = ease(t, 0.33, 0.83);
  return (
    <>
      {box(120, 197, 720, 224, '#ca6b50', 26)}
      {each(3, (j) => each(12, (i) => dot(150 + i * 60, 327 + 36 * j, 29, gold, 18)))}
      {box(120, 174, 720, 43, ivory, 18)}
      {path('M275 372Q270 271 420 290C560 324 562 219 497 274S436 210 480 190V160', sky, 13)}
      {path(`M480 161q${-58 * p} ${-12 * p} 0 ${-77 * p}q${58 * p} ${65 * p} 0 ${77 * p}`, sky)}
      {draw(
        'M275 372Q270 271 420 290C560 324 562 219 497 274S436 210 480 190V160',
        mint,
        8,
        ease(t, 0, 0.5),
      )}
    </>
  );
}
export function Stomach({ t }: Frame) {
  return (
    <>
      {path(
        'M425 51V180C576 6 754 178 656 340C574 494 389 333 322 404L276 447L228 396Q266 293 365 309Q419 301 368 199V51',
        red,
        21,
        pink,
      )}
      {path('M378 318Q506 356 651 264Q618 393 463 365Z', red)}
      {each(10, (i) =>
        dot(513 + 98 * cos(i * 2 + t * turn), 283 + 49 * sin(i * 2 + t * turn), 13 - 6 * t, gold),
      )}
      {each(3, (i) => path(`M${476 + 52 * i} 171q${25 * sin(i + turn * t)} 38 0 68`, ivory, 8))}
    </>
  );
}
export function Blink({ t }: Frame) {
  const h = 159 * (1 - sin(PI * ease(t, 0.15, 0.85)) ** 4);
  return (
    <>
      {path(`M153 267Q480 ${267 - 2 * h} 807 267Q480 ${267 + 2 * h} 153 267`, ivory)}
      {dot(480, 267, Math.min(125, 2 * h), sea, h * 0.87)}
      {dot(480, 267, Math.min(66, h), ink, h * 0.41)}
      {path(`M153 267Q480 ${267 - 2 * h} 807 267`, pink, 19)}
      {path('M201 127Q412 -6 724 98', gold, 22)}
    </>
  );
}
