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

export function Division({ t }: Frame) {
  const p = ease(t),
    d = 179 * p;
  return (
    <>
      {p < 0.81 && box(480 - d, 270 - 129 * (1 - p / 0.81), 2 * d, 258 * (1 - p / 0.81), sea, 0)}
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${480 + s * d} 270)`}>
          {dot(0, 0, 137, sea, 156)}
          {dot(0, 0, 126, '#135469', 144)}
        </g>
      ))}
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${480 + s * d} 270)`}>
          {dot(0, 0, 59, lilac)}
          {dot(7, -7, 48, plum)}
          {each(5, (i) => path(`M-27 ${i * 12 - 27}q18 14 51 0`, pink, 5))}
        </g>
      ))}
    </>
  );
}
export function Osmosis({ t }: Frame) {
  const p = ease(t),
    d = 65 * p;
  return (
    <>
      {box(197, 198 + d, 280, 229 - d, blue, 0)}
      {box(483, 198 - d, 280, 229 + d, sea, 0)}
      {path('M191 93V432H769V93', ivory, 11)}
      {each(15, (i) => line(480, 88 + 23 * i, 480, 99 + 23 * i, ivory, 9))}
      {each(12, (i) => dot(528 + (i % 4) * 64, 293 + 46 * Math.floor(i / 4), 12, pink))}
      {each(7, (i) => dot(243 + i * 29 + 297 * p, 267 + i * 23, 7, mint))}
    </>
  );
}
export function Diffusion({ t }: Frame) {
  const p = ease(t);
  return (
    <>
      {box(140, 84, 680, 372, '#123c5b', 46)}
      {each(90, (i) => {
        const x = 213 + 83 * (i % 3),
          y = 138 + 65 * (i % 5);
        return dot(
          x + p * (182 + ((i * 173) % 580) - x),
          y + p * (112 + ((i * 149) % 316) - y) + sin(i + t * turn) * 9,
          7 + (i % 4),
          i % 3 ? mint : gold,
        );
      })}
    </>
  );
}
export function Channel({ t }: Frame) {
  const p = sin(PI * ease(t, 0.12, 0.88));
  return (
    <>
      {each(24, (i) => {
        const x = 88 + 34 * i;
        return Math.abs(x - 480) < 102
          ? null
          : [-1, 1].map((s) => (
              <g key={s}>
                {line(x - 7, 270 + s * 11, x, 270 + s * 65, sky, 4)}
                {line(x + 7, 270 + s * 11, x, 270 + s * 65, sky, 4)}
                {dot(x, 270 + s * 69, 14, mint)}
              </g>
            ));
      })}
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${480 + s * (43 + 32 * p)} 270) rotate(${s * 9 * p})`}>
          {box(-42, -107, 84, 214, lilac, 36)}
          {line(7, -76, 7, 76, plum, 7)}
        </g>
      ))}
      {each(3, (i) => dot(480, 76 + i * 36 + 308 * ease(t, 0.24, 0.76), 13, gold))}
    </>
  );
}
export function Enzyme({ t }: Frame) {
  const y = 59 + 153 * ease(t, 0.05, 0.44),
    d = 151 * ease(t, 0.6, 0.95);
  return (
    <>
      {path(
        'M266 300Q277 151 394 166L443 267H517L565 166C737 131 764 466 475 447Q277 454 266 300',
        mint,
        9,
        sea,
      )}
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${480 + s * d} ${y - 0.77 * d}) scale(${s} 1)`}>
          {path('M2 -44H75L33 48H2Z', s === 1 ? gold : pink)}
        </g>
      ))}
    </>
  );
}
export function Vesicle({ t }: Frame) {
  const p = ease(t, 0.04, 0.59),
    y = 389 - 162 * p;
  return (
    <>
      {path('M82 159H878V465H82Z', '#144661')}
      {line(82, 159, 878, 159, mint, 15)}
      <g opacity={1 - ease(t, 0.52, 0.71)}>
        {dot(480, y, 71, sea)}
        {ring(480, y, 71, mint, 9)}
      </g>
      {each(11, (i) =>
        dot(
          480 + 41 * cos(i * 2) + ease(t, 0.56, 1) * (i - 5) * 46,
          y + 39 * sin(i * 2) - 145 * ease(t, 0.54, 0.93),
          11,
          i % 2 ? gold : pink,
        ),
      )}
    </>
  );
}
export function Chromosomes({ t }: Frame) {
  const p = ease(t, 0.16, 0.9);
  return (
    <>
      {dot(480, 270, 330, '#174866', 195)}
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(480 270) scale(${s} 1)`}>
          {dot(271, 0, 17, gold)}
          {each(3, (i) => (
            <g>
              {line(271, 0, 18 + 160 * p, 87 * (i - 1), sky, 3)}
              {path(
                `M${35 + 125 * p} ${87 * (i - 1) - 28}Q${-20 + 212 * p} ${87 * (i - 1)} ${35 + 125 * p} ${87 * (i - 1) + 28}`,
                i % 2 ? pink : mint,
                16,
              )}
            </g>
          ))}
        </g>
      ))}
    </>
  );
}

function Brain() {
  return (
    <>
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(480 267) scale(${s} 1)`}>
          {path(
            'M6 -155C38 -229 135 -201 139 -158Q241 -130 218 -45Q283 11 211 81Q223 146 144 152Q88 221 6 166Z',
            red,
            8,
            pink,
          )}
          {each(5, (i) =>
            path(`M35 ${i * 62 - 127}q51 -33 65 0t${i === 0 || i === 4 ? 32 : 75} -9`, red, 11),
          )}
        </g>
      ))}
    </>
  );
}
export function Bridge({ t }: Frame) {
  return (
    <>
      <Brain />
      {each(4, (i) => {
        const y = 211 + 41 * i,
          d = `M333 ${y} Q480 ${y - 48} 627 ${y}`;
        return (
          <>
            {path(d, plum, 16)}
            {draw(d, gold, 9, ease(t, 0.09 * i, 0.59 + 0.1 * i))}
          </>
        );
      })}
    </>
  );
}
export function Reflex({ t }: Frame) {
  const p = ease(t, 0.7, 0.94);
  return (
    <>
      {each(12, (i) => box(671, 75 + i * 31, 57, 27, ivory, 12))}

      {draw('M188 336Q233 262 411 289T701 172Q792 265 703 289L515 375', gold, 10, ease(t, 0, 0.75))}
      {dot(139, 397, 40, red)}
      {each(4, (i) => line(97 + i * 31, 447, 107 + i * 31, 479, gold, 8))}
      <g transform={`rotate(${32 * p} 562 388)`}>
        {path('M564 381L350 388L220 367L177 338', pink, 53)}
        {line(229, 363, 159, 364, ivory, 15)}
      </g>
    </>
  );
}
export function EEG({ t }: Frame) {
  const points = Array.from({ length: 410 }, (_, i) => {
    const p = ease(i, 140, 294);
    return (
      (i ? 'L' : 'M') +
      (70 + 2 * i) +
      ' ' +
      (273 + (19 + 78 * p) * sin(0.68 * i - 0.00072 * i * i) + 12 * cos(0.23 * i))
    );
  }).join('');
  return (
    <>
      {each(9, (i) => line(67, 111 + 40 * i, 895, 111 + 40 * i, '#20516b', 2))}
      {each(21, (i) => line(80 + i * 40, 111, 80 + i * 40, 431, '#20516b', 2))}
      {draw(points, mint, 5, ease(t))}
    </>
  );
}
export function Dendrite({ t }: Frame) {
  return (
    <>
      {line(50, 270, 265, 270, blue, 29)}
      {dot(265, 270, 88, sea)}
      {dot(265, 270, 46, ink)}
      {ring(265, 270, 43, mint, 5)}
      {each(5, (i) => {
        const y = 106 + 82 * i;
        return (
          <>
            {draw(`M307 266Q411 270 471 ${y}L628 ${y}`, mint, 15, ease(t, 0.03 * i, 0.6))}
            {[-1, 1].map((s) => (
              <g key={s}>
                {draw(
                  `M598 ${y}Q653 ${y + 5} 680 ${y + s * 28}L798 ${y + s * 33}`,
                  sky,
                  8,
                  ease(t, 0.53, 0.97),
                )}
              </g>
            ))}
          </>
        );
      })}
    </>
  );
}
export function Vision({ t }: Frame) {
  return (
    <>
      <g transform="translate(380 85) scale(.75)">
        <Brain />
      </g>
      {[-1, 1].map((s) => (
        <g key={s}>
          {dot(200, 270 + s * 124, 70, ivory)}
          {dot(153, 270 + s * 124, 39, sea)}
          {dot(139, 270 + s * 124, 22, ink)}
          {[-1, 1].map((k) => {
            const d = `M264 ${270 + s * 124} Q355 ${270 + s * 124} 430 ${270 + 54 * (s + k)} T767 ${270 + k * 113}`;
            return (
              <g key={k}>
                {path(d, sea, 14)}
                {draw(d, k === 1 ? gold : mint, 8, ease(t))}
              </g>
            );
          })}
        </g>
      ))}
    </>
  );
}
