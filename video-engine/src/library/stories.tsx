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

const skin = '#db8955',
  wood = '#9e5544';
function Face({ t, talk = false }: { t: number; talk?: boolean }) {
  const blink = 1 - 0.93 * sin(PI * ease(t, 0.51, 0.59));
  return (
    <g>
      {box(-19, -28, 38, 55, skin)}
      {box(-58, -139, 116, 125, skin, 48)}
      {path('M-52 -68Q-112 -171 21 -164Q86 -158 58 -103Q-14 -83 -40 -112L-41 -64', ink)}
      {dot(-51, -61, 13, skin)}
      {[-1, 1].map((s) => (
        <g key={s}>
          {dot(11 + s * 24, -75, 6, ink, 8 * blink)}
          {line(s * 24 + 3, -93, s * 24 + 19, -94, ink, 5)}
        </g>
      ))}
      {talk ? dot(14, -41, 14, plum, 3 + 8 * sin(PI * t * 9) ** 2) : path('M1 -45q13 12 27 0', plum, 4)}
    </g>
  );
}
function Torso({ t, talk = false, coat = sea }: { t: number; talk?: boolean; coat?: string }) {
  return (
    <>
      {path('M-97 213L-84 58Q-85 -4 -20 -10H25Q91 2 84 66L96 213Z', coat)}
      {path('M-28 -9L0 28L32 -8', ivory, 8)}
      {line(0, 31, 0, 203, ink, 5)}
      <Face t={t} talk={talk} />
    </>
  );
}
function Arm({ x, y, X, Y, coat = sea }: { x: number; y: number; X: number; Y: number; coat?: string }) {
  return (
    <>
      {path(`M${x} 35L${x * 1.5} ${y}L${X} ${Y}`, coat, 36)}
      {dot(X, Y, 20, skin)}
    </>
  );
}
export function Walk({ t }: Frame) {
  const a = turn * 3 * t;
  return (
    <>
      {line(64, 476, 896, 476, sea, 7)}
      <g transform={`translate(${194 + 558 * t} ${202 + 5 * cos(2 * a)})`}>
        {[-1, 1].map((s) => {
          const x = 75 * s * cos(a),
            y = 252 - 41 * Math.max(0, s * sin(a));
          return (
            <g key={s}>
              {path(`M0 118L${x * 0.48 + 25} 193L${x} ${y}`, s > 0 ? blue : ink, 33)}
              {line(x, y, x + 30, y + 4, ivory, 17)}
            </g>
          );
        })}
        <g transform="scale(.69 .69)">
          <Torso t={t} />
          <Arm x={-53} y={108} X={-116 * cos(a)} Y={187 - 23 * cos(a) ** 2} coat={blue} />
        </g>
      </g>
    </>
  );
}
export function Read({ t }: Frame) {
  const a = PI * ease(t, 0.16, 0.86),
    x = 156 * cos(a),
    y = 68 * sin(a);
  return (
    <g transform="translate(480 231)">
      <Torso t={t} coat={blue} />
      {[-1, 1].map((s) => (
        <g key={s} transform={`scale(${s} 1)`}>
          {path('M0 86L164 41V219L0 253Z', gold, 12, ivory)}
          {each(5, (i) => line(23, 105 + 24 * i, 133, 76 + 24 * i, wood, 4))}
          {dot(161, 158, 22, skin)}
        </g>
      ))}
      {path(`M0 86L${x} ${43 - y}V${214 - y}L0 253Z`, gold, 3, '#fff7e9')}
    </g>
  );
}
export function Write({ t }: Frame) {
  const p = ease(t),
    x = 203 - 247 * p,
    y = 154 + 9 * sin(p * turn * 5);
  return (
    <g transform="translate(422 219)">
      <Torso t={t} coat={red} />
      {box(-422, 118, 960, 240, wood)}
      {path('M-93 128H253L289 238H-151Z', ivory)}
      {draw(
        Array.from(
          { length: 141 },
          (_, i) => (i ? 'L' : 'M') + (203 - (247 * i) / 140) + ' ' + (154 + 9 * sin((i * turn) / 28)),
        ).join(''),
        ink,
        4,
        p,
      )}
      <Arm x={61} y={97} X={x + 28} Y={y - 53} coat={pink} />
      {line(x, y, x + 63, y - 121, ink, 7)}
      {path(`M${x + 39} ${y - 82}q-9 -61 68 -88q-14 79 -68 88`, gold)}
      {dot(-130, 176, 28, plum, 37)}
      {box(-156, 130, 52, 21, ink)}
    </g>
  );
}
export function Teach({ t }: Frame) {
  const p = ease(t, 0.04, 0.47);
  return (
    <>
      {box(363, 70, 520, 318, wood, 18)}
      {box(377, 84, 492, 290, '#124d51', 12)}
      {line(455, 316, 789, 316, ivory, 5)}
      {line(455, 316, 455, 132, ivory, 5)}
      {draw('M466 300Q625 312 768 131', gold, 10, ease(t, 0.38, 0.92))}
      <g transform="translate(225 245)">
        <Torso t={t} talk coat={blue} />
        <Arm x={63} y={91} X={154 + 46 * p} Y={143 - 95 * p} />
        {line(
          154 + 46 * p,
          143 - 95 * p,
          292 + 253 * ease(t, 0.38, 0.92),
          177 - 112 * p - 179 * ease(t, 0.38, 0.92),
          ivory,
          6,
        )}
      </g>
    </>
  );
}
export function Potter({ t }: Frame) {
  const p = ease(t),
    w = 126 - 51 * p,
    h = 65 + 105 * p;
  return (
    <g transform="translate(480 218)">
      <Torso t={t} />
      {dot(0, 235, 234, wood, 47)}
      {dot(0, 222, 220, gold, 39)}
      {each(8, (i) =>
        dot(
          190 * cos((i * PI) / 4 + t * turn * 3),
          222 + 30 * sin((i * PI) / 4 + t * turn * 3),
          8,
          wood,
        ),
      )}
      {path(`M-81 219 Q-164 174 ${-w} ${219 - h}H${w}Q164 174 81 219Z`, pink)}
      {dot(0, 219 - h, w, red, 21)}
      {dot(0, 219 - h, w - 15, plum, 13)}
      {[-1, 1].map((s) => (
        <Arm key={s} x={66 * s} y={94} X={s * (w + 16)} Y={237 - h} coat={blue} />
      ))}
    </g>
  );
}

export function Clock({ t }: Frame) {
  return (
    <g transform="translate(480 270)">
      {dot(0, 0, 214, wood)}
      {ring(0, 0, 204, gold, 8)}
      {dot(0, 0, 184, ivory)}
      {each(49, (i) => (
        <g transform={`rotate(${i * 3.5 - 84})`}>{line(0, -177, 0, i % 4 ? -163 : -144, wood, 4)}</g>
      ))}
      <g transform={`rotate(${-68 + 136 * t})`}>{path('M-12 6L0 -170L12 6Z', plum)}</g>
      {path('M-13 11L0 -91L17 11Z', gold)}
      {dot(0, 0, 13, red)}
    </g>
  );
}
export function Wheel({ t }: Frame) {
  return (
    <>
      {box(0, 368, 960, 192, blue, 0)}
      {each(28, (i) =>
        line(
          (i * 169 + 215 * t) % 980,
          402 + 31 * (i % 4),
          ((i * 169 + 215 * t) % 980) + 50,
          402 + 31 * (i % 4),
          sky,
          6,
        ),
      )}
      <g transform={`translate(480 255) rotate(${-222 * t})`}>
        {each(12, (i) => (
          <g transform={`rotate(${30 * i})`}>
            {line(0, 0, 0, 188, wood, 17)}
            {box(-32, 169, 64, 38, gold, 4)}
          </g>
        ))}
        {ring(0, 0, 150, wood, 28)}
        {ring(0, 0, 150, gold, 5)}
      </g>
      {path('M364 475L480 255L596 475', ivory, 30)}
      {dot(480, 255, 33, red)}
      {dot(480, 255, 15, gold)}
    </>
  );
}
export function Sail({ t }: Frame) {
  return (
    <>
      {dot(738, 126, 65, gold)}
      {path('M0 350L187 194L298 283L462 223L649 356Z', sea)}
      <g
        transform={`translate(${218 + 518 * t} ${352 + 10 * sin(turn * 3 * t)}) rotate(${5 * sin(turn * 2 * t)})`}
      >
        {line(0, 0, 0, -251, wood, 14)}
        {path(`M-13 -237Q${-213 + 19 * sin(4 * PI * t)} -103 -141 -29L-13 -49Z`, ivory)}
        {path('M12 -190L146 -28L12 -42Z', pink)}
        {path('M-189 -17H180L114 54H-114Z', wood)}
        {line(-165, -4, 152, -4, gold, 8)}
      </g>
      {each(4, (i) =>
        path(
          `M-180 ${386 + i * 47} ` + 'q50 -32 100 0t100 0 '.repeat(7) + 'V560H-180Z',
          i % 2 ? blue : '#184c70',
        ),
      )}
    </>
  );
}
export function Scroll({ t }: Frame) {
  const x = 55 + 265 * ease(t, 0.03, 0.73);
  return (
    <>
      {box(480 - x, 114, x * 2, 312, ivory)}
      {each(7, (i) =>
        draw(
          `M${466 + x} ${159 + i * 37}h${-(x * 2 - 65) * (i === 6 ? 0.56 : 1)}`,
          wood,
          6,
          ease(t, 0.18 + i * 0.054, 0.66 + i * 0.054),
        ),
      )}
      {[-1, 1].map((s) => (
        <g key={s}>
          {line(480 + s * x, 77, 480 + s * x, 463, wood, 18)}
          {box(456 + s * x, 103, 48, 334, gold, 21)}
          {box(461 + s * x, 109, 13, 318, ivory)}
        </g>
      ))}
    </>
  );
}
export function Balance({ t }: Frame) {
  const a = 0.22 * ease(t, 0.22, 0.94);
  return (
    <>
      {box(325, 439, 310, 35, wood)}
      {line(480, 447, 480, 89, gold, 24)}
      {[-1, 1].map((s) => {
        const x = 480 + s * 244 * cos(a),
          y = 144 + s * 244 * sin(a);
        return (
          <g key={s}>
            {line(480, 144, x, y, ivory, 13)}
            {path(`M${x - 94} ${y + 151}L${x} ${y}L${x + 94} ${y + 151}`, gold, 5)}
            {path(`M${x - 113} ${y + 151}q113 107 226 0Z`, gold)}
            {box(x - 38, y + 96, 76, 55, sea)}
            {s === 1 && box(x - 32, y + 40 - 101 * (1 - ease(t, 0, 0.28)), 64, 56, pink)}
          </g>
        );
      })}
      {dot(480, 144, 23, red)}
    </>
  );
}
export function Astrolabe({ t }: Frame) {
  return (
    <>
      {skyfield()}
      <g transform="translate(480 286)">
        {ring(0, -213, 31, gold, 11)}
        {dot(0, 0, 203, wood)}
        {ring(0, 0, 194, gold, 10)}
        {dot(0, 0, 165, ink)}
        {each(72, (i) => (
          <g transform={`rotate(${i * 5})`}>{line(0, -184, 0, i % 3 ? -176 : -166, ivory, 3)}</g>
        ))}
        {each(5, (i) => ring(0, 13 * i, 157 - 21 * i, sky, 2))}
        <g transform={`rotate(${157 * ease(t)})`}>
          {ring(0, -41, 110, gold, 9)}
          {each(7, (i) => (
            <g transform={`rotate(${i * 51} 0 -41)`}>{path('M-12 -148L0 -97L11 -150', gold)}</g>
          ))}
          {line(-165, 0, 165, 0, gold, 11)}
        </g>
        {dot(0, 0, 16, pink)}
      </g>
    </>
  );
}
