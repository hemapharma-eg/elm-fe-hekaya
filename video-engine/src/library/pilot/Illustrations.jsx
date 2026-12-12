import React from 'react';
import { each, draw, path, line, dot, ring, ease, PI, sin, cos } from '../draw';
const gold = '#ffcc72',
  bone = '#fee7c3',
  teal = '#63e5ce',
  deep = '#113a46',
  coral = '#ff7068';
const Pair = ({ x, y, t, r = 11 }) => (
  <g transform={`translate(${x} ${y}) rotate(${t * 205})`}>
    {dot(0, 0, r * 3.6, 'url(#aura)')}
    {[-1, 1].map((s) => (
      <g key={s}>{dot(0.71 * s * r, 0, r, 'url(#oxygen)')}</g>
    ))}
  </g>
);
export function Definitions() {
  return (
    <defs>
      <radialGradient id="aura">
        <stop stopColor={gold} stopOpacity=".9" />
        <stop offset="1" stopColor="#f38515" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="oxygen" fx=".22" fy=".21">
        <stop stopColor="#fffada" />
        <stop offset=".46" stopColor="#ffcd4f" />
        <stop offset="1" stopColor="#a55912" />
      </radialGradient>
      <radialGradient id="disk" fx=".47" fy=".39">
        {['#70162a', '#d43939', '#ff8874', '#dd3645', '#71152b'].map((c, i) => (
          <stop key={c} offset={[0, 0.31, 0.58, 0.82, 1][i]} stopColor={c} />
        ))}
      </radialGradient>
      <linearGradient id="tissue" x2="0" y2="1">
        <stop stopColor="#872640" />
        <stop offset="1" stopColor="#270f2a" />
      </linearGradient>
      <filter id="haze">
        <feGaussianBlur stdDeviation="5" />
      </filter>
    </defs>
  );
}
export function CupAir({ t }) {
  return (
    <>
      {each(5, (i) => (
        <path
          d={`M${297 + i * 13} 204 q${23 * sin(7 * t + i)} -30 -3 -60 t${21 * cos(5 * t + i)} -62 t-19 -70`}
          stroke="#fff5da"
          fill="none"
          strokeWidth={6 + i}
          opacity={0.185 + 0.095 * sin(t * 5 + i)}
          filter="url(#haze)"
        />
      ))}
      {each(33, (i) =>
        dot(
          34 + 386 * (0.5 + 0.5 * sin(i * 3.64)) + 19 * t,
          60 + ((i * 39) % 314) - 46 * t,
          0.45 + (i % 4) * 0.23,
          '#ffe1af88',
        ),
      )}
    </>
  );
}
const cell = (x, y, tilt, size = 1) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${size})`}>
    {dot(0, 0, 75, 'url(#disk)', 42)}
    {path('M-57 -12Q-33 -40 9 -34', '#ffab91', 3)}
  </g>
);
export function Exchange({ t, exit = false }) {
  const p = exit ? ease(t, 0.16, 0.81) : ease(t, 0.52, 0.93);
  const x = exit ? 309 + 265 * p : 543 - 95 * p,
    y = exit ? 142 + 222 * p : 132 + 208 * p;
  return (
    <>
      {exit ? (
        <g>
          {path('M0 0H960V204Q460 243 0 204Z', 'url(#tissue)')}
          {each(5, (i) => cell((127 + 196 * i + 119 * t) % 1030, 115 + sin(i) * 28, -18 + 9 * t, 0.85))}
          {each(3, (i) => (
            <g transform={`translate(0 ${278 + i * 77})`}>
              {path('M-20 12Q460 -36 987 4', i === 1 ? '#af5260' : '#783044', 65)}
              {each(35, (j) =>
                line(28 * j, -28 - 17 * sin(j * 0.09), 28 * j + 7, 27 - 17 * sin(j * 0.09), '#e4937e66', 6),
              )}
            </g>
          ))}
          {cell(309 + 26 * t, 143, 6, 1.11)}
        </g>
      ) : (
        <g>
          {path('M0 259Q260 214 486 249T960 224V540H0Z', 'url(#tissue)')}
          {path('M0 244Q260 199 486 234T960 209', teal, 7)}
          {path('M0 259Q260 214 486 249T960 224', coral, 8)}
          {each(32, (i) => dot(i * 31, 234 - 17 * sin(i * 0.18), 12, '#b4f0d0', 4))}
          {each(16, (i) => (
            <g
              transform={`translate(${45 + i * 58} ${81 + ((i * 67) % 104) + 12 * sin(i + 4 * t)}) rotate(${i * 47 + t * 64})`}
              opacity=".5"
            >
              {dot(-4, 0, 6, teal)}
              {dot(4, 0, 6, teal)}
            </g>
          ))}
          {each(5, (i) => cell(28 + 205 * i + 80 * (t - 1), 346 + 19 * sin(i), 22 * cos(i + t), 1.15))}
          <g opacity={ease(t, 0.08, 0.32) * (1 - ease(t, 0.47, 0.56))}>
            {path('M491 242L568 185H749', bone, 1.7)}
            {dot(491, 242, 5, gold)}
            <text x="752" y="167" fill={bone} fontSize="21" textAnchor="end" direction="ltr">
              الحاجز الرقيق
            </text>
          </g>
        </g>
      )}
      {each(8, (i) => (
        <g opacity={0.45 - i * 0.045}>{dot(x + (exit ? -1 : 1) * i * 2, y - i * 5, 5 - i * 0.4, gold)}</g>
      ))}
      <Pair x={x} y={y + 6 * sin(9 * t)} t={t} r={14} />
    </>
  );
}
export function Circulation({ t }) {
  const scale = 1 - 0.07 * Math.pow(Math.max(0, sin(12 * PI * t)), 4);
  const route =
    'M853 198C724 235 635 183 561 225Q513 278 581 358C605 388 558 403 540 337C506 213 458 89 579 87Q663 87 650 184';
  return (
    <g>
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(480 239) scale(${s} 1)`}>
          {path(
            'M115 -14Q234 -242 362 -73C427 25 370 204 277 175Q144 147 115 -14',
            '#246074',
            3,
            '#143949',
          )}
          {each(7, (i) => path(`M154 0Q232 ${i * 6} ${244 + i * 20} ${i * 41 - 115}`, '#38868b', 3))}
        </g>
      ))}
      {path('M105 208Q222 249 394 227M853 198C724 235 635 183 561 225', coral, 18)}
      <g transform={`translate(480 273) scale(${scale})`}>
        {path('M19 -63Q-13 -192 63 -187Q165 -203 166 -86', '#bd3546', 34)}
        {each(3, (i) => line(42 + i * 27, -180, 46 + i * 34, -213, coral, 13))}
        {path('M-93 -16V-146M-50 7Q-58 -144 83 -125', '#569dc1', 28)}
        {path(
          'M-132 -58Q-117 -147 -29 -94Q108 -169 144 16Q158 75 116 158Q35 156 -56 80Q-138 21 -132 -58',
          '#fa967b',
          5,
          '#97314b',
        )}
        {path('M-113 -51Q-94 -122 -32 -75L4 -28Q-32 4 23 87Q-129 41 -113 -51', '#337e9e')}
        {path('M31 -75Q102 -114 119 -33L74 -9L17 -26Z M18 1L118 -7Q145 53 105 128Q55 118 18 1', coral)}
        {path('M6 -25Q22 60 91 138M18 -19L50 6M118 -17L89 6', bone, 5)}
      </g>
      {draw(route, gold, 6, ease(t, 0.04, 1))}
      {each(3, (i) => (
        <g opacity={ease(t, 0.4, 0.7)}>{ring(549, 319, 21 + 49 * ((t * 3 + i / 3) % 1), '#ffd09065', 2)}</g>
      ))}
    </g>
  );
}
export function Power({ t }) {
  const p = ease(t);
  return (
    <g transform="translate(450 260) rotate(-13)">
      {path(
        'M-248 0C-261 -176 -66 -116 26 -128C268 -184 352 121 149 116Q-281 177 -248 0',
        coral,
        14,
        '#743046',
      )}
      {path(
        'M-215 6Q-228 -89 -149 -75L-133 42Q-111 88 -85 42L-76 -84Q-51 -105 -36 -64L-21 32Q7 83 27 26L41 -86Q78 -129 89 -77L101 22Q139 76 148 22L153 -56Q243 -33 218 48Q206 79 169 75Q-211 127 -215 6',
        gold,
        10,
        '#a54540',
      )}
      {each(16, (i) => dot(-195 + i * 27, 6 + 49 * cos(i * 3 + t * 6), 4 + (i % 3), bone))}
      <Pair x={-343 + 179 * p} y={-86 + p * 89} t={t} />
      {each(5, (i) => {
        const u = ease(t, 0.24 + i * 0.09, 0.63 + i * 0.09);
        return (
          <g opacity={u}>
            {dot(167 + 202 * u, 20 + i * 43 - 92, 28, 'url(#aura)')}
            {dot(167 + 202 * u, 20 + i * 43 - 92, 8, gold)}
          </g>
        );
      })}
    </g>
  );
}
