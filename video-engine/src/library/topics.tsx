import React from 'react';

// Topic scenes for the Quran-science series: seas, earth, weather, space and body.
// 960×540 drawings driven by t (0 → 1), like the rest of the library. Simplified, not to scale.
type Motion = { t: number; id: string };
const { sin, cos, PI, max, min } = Math;
const each = (n: number, fn: (i: number) => React.ReactNode) =>
  Array.from({ length: n }, (_, i) => <React.Fragment key={i}>{fn(i)}</React.Fragment>);
const ease = (t: number, a = 0, b = 1) => {
  const x = min(1, max(0, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
const rnd = (i: number) => Math.abs(sin(i * 127.1 + 311.7) * 43758.5453) % 1;
const gold = '#ffcb71',
  ivory = '#fff5db',
  mint = '#68eed1';
const label = (x: number, y: number, text: string, o: number, c = ivory) => (
  <text
    x={x}
    y={y}
    fill={c}
    opacity={o}
    fontSize="22"
    fontWeight="700"
    textAnchor="middle"
    style={{ direction: 'rtl' }}
  >
    {text}
  </text>
);

// Two seas meet but keep their own colour and saltiness: a soft barrier between them.
export function Barrier({ t, id }: Motion) {
  const p = ease(t, 0.1, 0.7);
  return (
    <>
      <linearGradient id={id + 'l'} x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#1f8fbf" />
        <stop offset="1" stopColor="#062a4d" />
      </linearGradient>
      <linearGradient id={id + 'r'} x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#2fb39a" />
        <stop offset="1" stopColor="#0a3d3a" />
      </linearGradient>
      <linearGradient id={id + 'b'} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#fff" stopOpacity="0" />
        <stop offset=".5" stopColor="#fff" stopOpacity=".55" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
      <rect width="960" height="540" fill="#9fd6f2" />
      <rect y="90" width="480" height="450" fill={`url(#${id}l)`} />
      <rect x="480" y="90" width="480" height="450" fill={`url(#${id}r)`} />
      {each(3, (k) => (
        <path
          d={`M0 ${92 + k * 3} ${Array.from({ length: 17 }, (_, i) => `L${i * 60} ${92 + 6 * sin(i * 0.9 + t * 8 + k)}`).join('')}`}
          stroke="#e8f7ff"
          strokeOpacity={0.5 - k * 0.15}
          strokeWidth="3"
          fill="none"
        />
      ))}
      <path
        d={`M480 90 ${Array.from({ length: 10 }, (_, i) => `Q ${480 + 22 * sin(i * 1.7 + t * 4)} ${120 + i * 45} 480 ${135 + i * 45}`).join(' ')}`}
        stroke={`url(#${id}b)`}
        strokeWidth={36 * p}
        fill="none"
        opacity={p}
      />
      {each(40, (i) => {
        const left = i % 2 === 0;
        const x = left ? 40 + rnd(i) * 390 : 530 + rnd(i) * 390;
        const y = 130 + ((rnd(i + 3) * 400 + t * 120 * (0.4 + rnd(i + 5))) % 400);
        return (
          <circle
            cx={x + 10 * sin(t * 6 + i)}
            cy={y}
            r={3 + rnd(i + 1) * 3}
            fill={left ? '#bfe9ff' : '#b8ffe9'}
            opacity=".55"
          />
        );
      })}
      {label(240, 130, 'بحر', ease(t, 0.2, 0.35), '#0b3d63')}
      {label(720, 130, 'بحر آخر', ease(t, 0.2, 0.35), '#0b4d44')}
      {label(480, 520, 'حاجز لا يختلط', ease(t, 0.55, 0.75), gold)}
    </>
  );
}

// Layers of darkness in the deep sea: light fades with depth, and hidden waves move below the surface.
export function DeepSea({ t, id }: Motion) {
  const d = ease(t, 0, 0.85);
  return (
    <>
      <linearGradient id={id + 'd'} x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#4fb6e8" />
        <stop offset=".3" stopColor="#0f4c84" />
        <stop offset=".65" stopColor="#051a3a" />
        <stop offset="1" stopColor="#00040c" />
      </linearGradient>
      <rect width="960" height="540" fill="#0b1020" />
      <g transform={`translate(0 ${-540 * 0.9 * d})`}>
        <rect width="960" height="1100" fill={`url(#${id}d)`} />
        <rect width="960" height="60" fill="#cfeeff" opacity=".35" />
        {each(8, (i) => (
          <path
            d={`M${80 + i * 120} 0 L${40 + i * 120 - 60 * d} 520 L${100 + i * 120 - 60 * d} 520 Z`}
            fill="#e6f7ff"
            opacity={0.08 * (1 - d)}
          />
        ))}
        {[300, 560, 820].map((y, k) => (
          <path
            key={k}
            d={`M0 ${y} ${Array.from({ length: 9 }, (_, i) => `Q ${i * 120 + 60} ${y + 30 * sin(t * 6 + i + k)} ${(i + 1) * 120} ${y}`).join(' ')}`}
            stroke="#7fd1ff"
            strokeOpacity={0.35 - k * 0.08}
            strokeWidth="4"
            fill="none"
          />
        ))}
        {each(30, (i) => (
          <circle
            cx={rnd(i) * 960}
            cy={650 + rnd(i + 2) * 400}
            r={1.5 + rnd(i + 4) * 2.5}
            fill="#9ff"
            opacity={0.3 + 0.5 * sin(t * 9 + i) ** 2}
          />
        ))}
      </g>
      <rect x="880" y="40" width="10" height="460" rx="5" fill="#ffffff20" />
      <circle cx="885" cy={40 + 460 * d} r="13" fill={gold} />
      {label(
        840,
        50 + 450 * d,
        `${Math.round(d * 1000)}`.replace(/\d/g, (x) => '٠١٢٣٤٥٦٧٨٩'[+x]) + ' م',
        1,
        gold,
      )}
      {label(480, 520, 'ظلمات بعضها فوق بعض', ease(t, 0.7, 0.9), gold)}
    </>
  );
}

// A mountain is like a peg: most of it goes deep under the ground as a root.
export function MountainRoot({ t, id }: Motion) {
  const cut = ease(t, 0.15, 0.6);
  return (
    <>
      <linearGradient id={id + 's'} x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#f6c28b" />
        <stop offset="1" stopColor="#7cb6e6" />
      </linearGradient>
      <linearGradient id={id + 'm'} x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#a48467" />
        <stop offset="1" stopColor="#4d3a2c" />
      </linearGradient>
      <rect width="960" height="540" fill={`url(#${id}s)`} />
      <rect y={230} width="960" height="310" fill="#5b4636" opacity={cut} />
      <rect y={330} width="960" height="210" fill="#8a3b22" opacity={cut * 0.9} />
      {each(5, (i) => (
        <line
          x1="0"
          x2="960"
          y1={250 + i * 16}
          y2={252 + i * 16}
          stroke="#3e2f24"
          strokeOpacity={0.4 * cut}
        />
      ))}
      <path d="M260 230 L420 70 L480 110 L560 50 L720 230 Z" fill={`url(#${id}m)`} />
      <path
        d="M420 70 L450 95 L480 110 L520 80 L560 50 L540 90 L500 120 L450 110 Z"
        fill="#fff"
        opacity=".85"
      />
      <path
        d={`M300 230 Q 490 ${230 + 290 * cut} 690 230 Z`}
        fill="#6b5240"
        stroke={gold}
        strokeWidth={4 * cut}
        strokeDasharray="10 8"
      />
      <rect y="0" width="960" height="232" fill="none" />
      <path d="M0 230 L260 230 M720 230 L960 230" stroke="#3a5a2a" strokeWidth="10" />
      <line
        x1="800"
        y1="70"
        x2="800"
        y2="228"
        stroke={ivory}
        strokeWidth="3"
        opacity={ease(t, 0.55, 0.7)}
      />
      <line
        x1="800"
        y1="232"
        x2="800"
        y2={232 + 280 * cut}
        stroke={gold}
        strokeWidth="3"
        opacity={ease(t, 0.55, 0.7)}
      />
      {label(860, 155, 'القمة', ease(t, 0.6, 0.75))}
      {label(860, 400, 'الجذر', ease(t, 0.65, 0.8), gold)}
      {label(480, 520, 'الجبال أوتاد', ease(t, 0.75, 0.9), gold)}
    </>
  );
}

// The Earth's plates slowly move apart; hot rock rises between them.
export function Plates({ t, id }: Motion) {
  const g = 30 * ease(t, 0.1, 0.9);
  return (
    <>
      <radialGradient id={id + 'h'} cx=".5" cy="1">
        <stop stopColor="#ffdf7a" />
        <stop offset=".4" stopColor="#ff6a2a" />
        <stop offset="1" stopColor="#5a0d05" />
      </radialGradient>
      <rect width="960" height="540" fill="#0e1424" />
      <rect y="250" width="960" height="290" fill={`url(#${id}h)`} />
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * g} 0)`}>
          <path
            d={
              s < 0 ? 'M0 170 L470 170 L455 300 L0 300 Z' : 'M490 170 L960 170 L960 300 L505 300 Z'
            }
            fill="#4b5a44"
          />
          <path
            d={
              s < 0 ? 'M0 170 L470 170 L468 186 L0 186 Z' : 'M490 170 L960 170 L960 186 L492 186 Z'
            }
            fill="#6e8a4e"
          />
          {each(5, (i) => (
            <line
              x1={s < 0 ? 0 : 495}
              x2={s < 0 ? 462 : 960}
              y1={205 + i * 18}
              y2={205 + i * 18}
              stroke="#2e382a"
              strokeOpacity=".5"
            />
          ))}
          <path
            d={s < 0 ? 'M120 320 q -40 40 0 80' : 'M840 320 q 40 40 0 80'}
            stroke={gold}
            strokeWidth="5"
            fill="none"
            markerEnd=""
            opacity=".8"
          />
        </g>
      ))}
      <path
        d={`M${480 - g} 300 Q 480 ${200 - 20 * sin(t * 10)} ${480 + g} 300 Z`}
        fill="#ffb347"
        opacity=".9"
      />
      {each(12, (i) => (
        <circle
          cx={470 + 20 * sin(i + t * 6)}
          cy={300 - ((t * 400 + i * 40) % 160)}
          r={4 + rnd(i) * 4}
          fill="#ffd27a"
          opacity=".7"
        />
      ))}
      {label(480, 120, 'الصفائح تتحرك ببطء', ease(t, 0.3, 0.5), gold)}
    </>
  );
}

// The water cycle: the sun lifts water, clouds gather it, rain brings it back.
export function RainCycle({ t, id }: Motion) {
  const rain = ease(t, 0.55, 0.7);
  return (
    <>
      <linearGradient id={id + 's'} x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#7cc4f0" />
        <stop offset="1" stopColor="#dff2ff" />
      </linearGradient>
      <rect width="960" height="540" fill={`url(#${id}s)`} />
      <circle cx="120" cy="90" r="50" fill="#ffd45a" />
      <circle cx="120" cy="90" r={70 + 6 * sin(t * 20)} fill="#ffd45a" opacity=".3" />
      <rect y="400" width="520" height="140" fill="#1c74b0" />
      <path d="M520 400 L960 360 L960 540 L520 540 Z" fill="#5d8f45" />
      <path d="M700 370 L800 230 L900 365 Z" fill="#7a6a58" />
      {each(14, (i) => {
        const y = 400 - ((t * 900 + i * 37) % 260);
        return (
          <path
            d={`M${80 + i * 30} ${y} q 6 -10 0 -20`}
            stroke="#ffffff"
            strokeOpacity={0.7 * (1 - rain)}
            strokeWidth="3"
            fill="none"
          />
        );
      })}
      <g transform={`translate(${220 * ease(t, 0.2, 0.55)} 0)`} opacity={ease(t, 0.15, 0.35)}>
        {[0, 1, 2, 3].map((i) => (
          <circle
            key={i}
            cx={430 + i * 45}
            cy={130 - (i % 2) * 22}
            r={46}
            fill={rain > 0.1 ? '#8b9bb0' : '#ffffff'}
          />
        ))}
        {each(30, (i) => (
          <line
            x1={410 + rnd(i) * 160}
            x2={404 + rnd(i) * 160}
            y1={170 + ((t * 1600 + i * 47) % 200)}
            y2={186 + ((t * 1600 + i * 47) % 200)}
            stroke="#d9efff"
            strokeWidth="3"
            opacity={rain}
          />
        ))}
      </g>
      {label(260, 300, 'تبخّر', ease(t, 0.05, 0.2) * (1 - rain))}
      {label(700, 60, 'سحاب', ease(t, 0.35, 0.5))}
      {label(700, 330, 'مطر', rain, '#063a66')}
    </>
  );
}

// A tall storm cloud like a mountain: hail and lightning form inside it.
export function StormCloud({ t, id }: Motion) {
  const flash = t > 0.55 && t < 0.62 ? 1 : t > 0.8 && t < 0.84 ? 0.8 : 0;
  const grow = ease(t, 0, 0.5);
  return (
    <>
      <linearGradient id={id + 'c'} x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#f2f4f8" />
        <stop offset=".6" stopColor="#8a94a6" />
        <stop offset="1" stopColor="#3a4252" />
      </linearGradient>
      <rect width="960" height="540" fill={flash ? '#5b6680' : '#1d2433'} />
      <g transform={`translate(480 420) scale(1 ${0.4 + 0.6 * grow}) translate(-480 -420)`}>
        <path
          d="M250 420 Q 230 330 320 320 Q 330 200 430 210 Q 450 90 560 120 Q 650 110 640 220 Q 740 230 720 330 Q 760 380 710 420 Z"
          fill={`url(#${id}c)`}
        />
        <path
          d="M300 150 Q 480 90 680 150 L 640 175 Q 480 130 330 175 Z"
          fill="#e8ebf2"
          opacity={ease(t, 0.4, 0.55)}
        />
      </g>
      {each(20, (i) => (
        <circle
          cx={330 + rnd(i) * 360}
          cy={430 + ((t * 700 + i * 30) % 110)}
          r={4 + rnd(i + 2) * 4}
          fill="#e8f4ff"
          opacity={ease(t, 0.45, 0.6)}
        />
      ))}
      <path
        d="M520 300 L490 380 L530 380 L480 500"
        stroke="#fff6c8"
        strokeWidth="7"
        fill="none"
        opacity={flash}
        style={{ filter: 'drop-shadow(0 0 12px #fff6c8)' }}
      />
      {label(820, 150, 'سحاب كالجبال', ease(t, 0.5, 0.65))}
      {label(820, 470, 'برد', ease(t, 0.55, 0.7), '#cfe9ff')}
    </>
  );
}

// Winds carry pollen from flower to flower.
export function WindPollen({ t, id }: Motion) {
  return (
    <>
      <linearGradient id={id + 's'} x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#bfe3ff" />
        <stop offset="1" stopColor="#fff3d6" />
      </linearGradient>
      <rect width="960" height="540" fill={`url(#${id}s)`} />
      <rect y="440" width="960" height="100" fill="#6aa84f" />
      {[160, 800].map((x, k) => (
        <g key={k} transform={`rotate(${4 * sin(t * 10 + k)} ${x} 440)`}>
          <path
            d={`M${x} 440 Q ${x - 8} 360 ${x} 300`}
            stroke="#3f7d2e"
            strokeWidth="8"
            fill="none"
          />
          {each(6, (i) => (
            <ellipse
              cx={x + 26 * cos((i / 6) * PI * 2)}
              cy={290 + 26 * sin((i / 6) * PI * 2)}
              rx="22"
              ry="12"
              fill={k ? '#ff8fb1' : '#ffcf4a'}
              transform={`rotate(${i * 60} ${x + 26 * cos((i / 6) * PI * 2)} ${290 + 26 * sin((i / 6) * PI * 2)})`}
            />
          ))}
          <circle cx={x} cy="290" r="14" fill="#a8641c" />
        </g>
      ))}
      {each(5, (k) => (
        <path
          d={`M0 ${150 + k * 40} Q 480 ${110 + k * 40 + 30 * sin(t * 6 + k)} 960 ${150 + k * 40}`}
          stroke="#fff"
          strokeOpacity=".5"
          strokeWidth="3"
          fill="none"
          strokeDasharray="40 30"
          strokeDashoffset={-t * 900}
        />
      ))}
      {each(26, (i) => {
        const u = (t * 1.3 + rnd(i) * 0.5) % 1;
        return (
          <circle
            cx={170 + u * 620}
            cy={290 - 120 * sin(u * PI) + 20 * sin(i)}
            r="4.5"
            fill="#ffd54a"
            opacity={u < 0.95 ? 0.9 : 0}
          />
        );
      })}
      {label(480, 80, 'الرياح لواقح', ease(t, 0.3, 0.5), '#7a4a00')}
    </>
  );
}

// A cloud of gas pulls together and a new star lights up.
export function StarBirth({ t, id }: Motion) {
  const c = ease(t, 0.1, 0.75);
  const lit = ease(t, 0.7, 0.85);
  return (
    <>
      <radialGradient id={id + 'n'}>
        <stop stopColor="#ff9fd2" stopOpacity=".8" />
        <stop offset=".5" stopColor="#7a3cff" stopOpacity=".35" />
        <stop offset="1" stopColor="#05030f" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={id + 's'}>
        <stop stopColor="#fff" />
        <stop offset=".3" stopColor="#ffe6a8" />
        <stop offset="1" stopColor="#ff9a3c" stopOpacity="0" />
      </radialGradient>
      <rect width="960" height="540" fill="#05030f" />
      {each(120, (i) => (
        <circle
          cx={rnd(i) * 960}
          cy={rnd(i + 50) * 540}
          r={rnd(i + 3) * 1.3 + 0.3}
          fill="#fff"
          opacity={0.4 * rnd(i + 9)}
        />
      ))}
      <ellipse cx="480" cy="270" rx={420 - 300 * c} ry={260 - 180 * c} fill={`url(#${id}n)`} />
      {each(80, (i) => {
        const a = rnd(i) * PI * 2 + c * 4;
        const r = (60 + rnd(i + 1) * 320) * (1 - 0.8 * c);
        return (
          <circle
            cx={480 + r * cos(a)}
            cy={270 + r * 0.6 * sin(a)}
            r={2 + rnd(i + 2) * 2}
            fill="#ffc8f0"
            opacity={0.7 - 0.4 * lit}
          />
        );
      })}
      <circle
        cx="480"
        cy="270"
        r={20 + 140 * lit}
        fill={`url(#${id}s)`}
        opacity={0.3 + 0.7 * lit}
      />
      {label(480, 500, 'ولادة نجم', lit, gold)}
    </>
  );
}

// The sky as a protective roof: the atmosphere burns up meteors and turns back harmful rays.
export function SkyShield({ t, id }: Motion) {
  return (
    <>
      <radialGradient id={id + 'a'} cx=".5" cy="1.6" r="1.4">
        <stop offset=".62" stopColor="#1b6fd1" />
        <stop offset=".7" stopColor="#5fb6ff" stopOpacity=".7" />
        <stop offset=".78" stopColor="#9fd8ff" stopOpacity=".15" />
        <stop offset=".8" stopColor="#000" stopOpacity="0" />
      </radialGradient>
      <rect width="960" height="540" fill="#03060f" />
      {each(90, (i) => (
        <circle
          cx={rnd(i) * 960}
          cy={rnd(i + 40) * 260}
          r={rnd(i + 2) + 0.3}
          fill="#fff"
          opacity=".5"
        />
      ))}
      <rect width="960" height="540" fill={`url(#${id}a)`} />
      <ellipse cx="480" cy="900" rx="760" ry="520" fill="#2a6a3a" />
      {each(5, (i) => {
        const u = (t * 1.4 + i * 0.21) % 1;
        const x = 120 + i * 180 + 160 * u,
          y = -20 + 280 * u;
        const burn = y > 200;
        return (
          <g opacity={burn ? max(0, 1 - (y - 200) / 60) : 1}>
            <line
              x1={x - 60}
              y1={y - 60}
              x2={x}
              y2={y}
              stroke={burn ? '#ffb347' : '#ffffff'}
              strokeWidth={burn ? 6 : 3}
              strokeLinecap="round"
              opacity=".8"
            />
            <circle cx={x} cy={y} r={burn ? 8 : 4} fill={burn ? '#ffdf7a' : '#fff'} />
          </g>
        );
      })}
      {each(4, (i) => {
        const u = (t * 1.1 + i * 0.25) % 1;
        const y = 40 + 200 * min(1, u * 2);
        const back = u > 0.5;
        return (
          <path
            d={`M${700 + i * 50} ${back ? 240 - 200 * (u - 0.5) * 2 : y} l 14 -12 l 14 12 l 14 -12`}
            stroke="#c48bff"
            strokeWidth="4"
            fill="none"
            opacity={0.8}
          />
        );
      })}
      {label(480, 330, 'سقف محفوظ', ease(t, 0.4, 0.6), gold)}
    </>
  );
}

// The sun is not still: it runs along its own path, carrying the planets with it.
export function SunPath({ t, id }: Motion) {
  const x = 120 + 720 * ease(t, 0, 1);
  return (
    <>
      <radialGradient id={id + 's'}>
        <stop stopColor="#fff7d6" />
        <stop offset=".4" stopColor="#ffc24a" />
        <stop offset="1" stopColor="#ff7a1a" stopOpacity="0" />
      </radialGradient>
      <rect width="960" height="540" fill="#04030c" />
      {each(150, (i) => (
        <circle
          cx={rnd(i) * 960}
          cy={rnd(i + 70) * 540}
          r={rnd(i + 2) * 1.4 + 0.3}
          fill="#fff"
          opacity={0.25 + 0.4 * rnd(i + 5)}
        />
      ))}
      <path
        d="M60 330 Q 480 180 900 330"
        stroke={gold}
        strokeWidth="3"
        strokeDasharray="12 10"
        fill="none"
        opacity=".6"
      />
      {each(4, (k) => {
        const r = 40 + k * 22;
        const pts = Array.from({ length: 30 }, (_, j) => {
          const u = max(0, t - j * 0.004);
          const xx = 120 + 720 * ease(u, 0, 1);
          const yy = 330 - 150 * sin(((xx - 60) / 840) * PI) * 0.86;
          const a = u * 40 + k * 1.6;
          return `${xx + r * cos(a)},${yy + r * 0.4 * sin(a)}`;
        });
        return (
          <polyline
            points={pts.join(' ')}
            stroke={['#9fd4ff', '#ffb07a', '#7ee0a6', '#d4b3ff'][k]}
            strokeWidth="2.5"
            fill="none"
            opacity=".7"
          />
        );
      })}
      <circle
        cx={x}
        cy={330 - 150 * sin(((x - 60) / 840) * PI) * 0.86}
        r="34"
        fill={`url(#${id}s)`}
      />
      {label(480, 480, 'والشمس تجري لمستقر لها', ease(t, 0.4, 0.6), gold)}
    </>
  );
}

// Every fingerprint is unique: ridges draw themselves one by one.
export function Fingerprint({ t }: Motion) {
  const p = ease(t, 0, 0.8);
  return (
    <>
      <rect width="960" height="540" fill="#0c1222" />
      <g transform="translate(480 270)">
        {each(16, (i) => {
          const rx = 22 + i * 13,
            ry = 30 + i * 16;
          const len = 2 * PI * Math.sqrt((rx * rx + ry * ry) / 2);
          const shown = min(1, max(0, p * 18 - i));
          return (
            <ellipse
              rx={rx}
              ry={ry}
              cx={4 * sin(i)}
              cy={-6 + i * 1.5}
              fill="none"
              stroke={i % 4 === 0 ? gold : mint}
              strokeOpacity=".85"
              strokeWidth="5"
              strokeDasharray={`${len * shown * 0.86} ${len}`}
              transform={`rotate(${-8 + 3 * sin(i * 2.1)})`}
            />
          );
        })}
      </g>
      <rect
        x="0"
        y={540 * (1 - ease(t, 0.75, 1)) - 4}
        width="960"
        height="4"
        fill={mint}
        opacity={ease(t, 0.75, 0.8) * (1 - ease(t, 0.95, 1))}
      />
      {label(480, 515, 'بصمة لا تتكرر', ease(t, 0.7, 0.85), gold)}
    </>
  );
}

// Pain sensors live in the skin: a touch sends a signal up the nerve.
export function PainSkin({ t, id }: Motion) {
  const s = ease(t, 0.35, 0.8);
  return (
    <>
      <linearGradient id={id + 'k'} x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#f4c6a8" />
        <stop offset=".3" stopColor="#d98d74" />
        <stop offset="1" stopColor="#f2d6a2" />
      </linearGradient>
      <rect width="960" height="540" fill="#1a0f18" />
      <rect y="150" width="960" height="390" fill={`url(#${id}k)`} />
      <rect y="150" width="960" height="40" fill="#f8dcc8" />
      {each(9, (i) => (
        <g>
          <path
            d={`M${80 + i * 100} 200 q -14 30 0 60 q 14 30 0 60`}
            stroke="#ffe08a"
            strokeWidth="4"
            fill="none"
          />
          <circle cx={80 + i * 100} cy="200" r="8" fill="#ffe08a" />
        </g>
      ))}
      <path d="M480 200 Q 480 400 700 500 L 960 520" stroke="#ffe08a" strokeWidth="6" fill="none" />
      <path
        d="M480 200 Q 480 400 700 500 L 960 520"
        stroke="#fff"
        strokeWidth="10"
        fill="none"
        pathLength={1}
        strokeDasharray={`0.12 1`}
        strokeDashoffset={-s}
        opacity={s > 0 && s < 1 ? 1 : 0}
        style={{ filter: 'drop-shadow(0 0 10px #fff)' }}
      />
      <path d={`M480 ${40 + 100 * ease(t, 0.05, 0.3)} l -14 -40 h 28 z`} fill="#c9d3e6" />
      <circle
        cx="480"
        cy="190"
        r={30 * ease(t, 0.3, 0.4) * (1 - ease(t, 0.5, 0.7))}
        fill="#fff"
        opacity=".6"
      />
      {label(240, 120, 'مستقبلات الألم في الجلد', ease(t, 0.5, 0.7), gold)}
    </>
  );
}

// The front of the brain (behind the forehead) lights up when we plan, choose and decide.
export function Forelock({ t, id }: Motion) {
  const glow = ease(t, 0.3, 0.7);
  return (
    <>
      <radialGradient id={id + 'g'}>
        <stop stopColor="#ffe7a0" />
        <stop offset=".6" stopColor="#ffb347" stopOpacity=".55" />
        <stop offset="1" stopColor="#ff8a00" stopOpacity="0" />
      </radialGradient>
      <rect width="960" height="540" fill="#0b1020" />
      <path
        d="M640 470 Q 650 380 600 360 Q 690 300 660 190 Q 620 70 470 70 Q 330 70 300 170 Q 270 210 270 260 Q 250 290 280 300 Q 285 340 320 350 Q 340 400 400 400 L 420 470 Z"
        fill="#26324a"
        stroke="#4c6a96"
        strokeWidth="4"
      />
      <path
        d="M330 170 Q 380 100 470 95 Q 560 95 610 150 Q 640 200 620 260 Q 580 300 520 300 Q 440 310 380 280 Q 320 250 330 170 Z"
        fill="#c98aa0"
        opacity=".85"
      />
      {each(7, (i) => (
        <path
          d={`M${370 + i * 34} 120 q 14 40 -6 80 q -10 30 8 60`}
          stroke="#8d5a6e"
          strokeWidth="4"
          fill="none"
        />
      ))}
      <ellipse
        cx="350"
        cy="190"
        rx={120 * (0.4 + 0.6 * glow)}
        ry={90 * (0.4 + 0.6 * glow)}
        fill={`url(#${id}g)`}
        opacity={glow}
      />
      {each(10, (i) => {
        const a = (i / 10) * PI * 2 + t * 6;
        return (
          <circle
            cx={350 + 70 * cos(a) * glow}
            cy={190 + 50 * sin(a) * glow}
            r="4"
            fill="#fff4c6"
            opacity={glow}
          />
        );
      })}
      {label(200, 90, 'الناصية', glow, gold)}
      {label(200, 120, 'مركز القرار', ease(t, 0.55, 0.75))}
    </>
  );
}
