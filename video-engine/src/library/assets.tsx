import { Lungs, Heart, Iris, Elbow, Drum, Valve, Swallow, Pulse, Skin, Stomach, Blink } from './body';
import {
  Division,
  Osmosis,
  Diffusion,
  Channel,
  Enzyme,
  Vesicle,
  Chromosomes,
  Bridge,
  Reflex,
  EEG,
  Dendrite,
  Vision,
} from './micro';
import { Orbit, Lunar, Expansion, Comet, Redshift, Bee, Ant, Butterfly, Fish, Flower } from './world';
import {
  Walk,
  Read,
  Write,
  Teach,
  Potter,
  Clock,
  Wheel,
  Sail,
  Scroll,
  Balance,
  Astrolabe,
} from './stories';
import React from 'react';
import {
  Barrier,
  DeepSea,
  MountainRoot,
  Plates,
  RainCycle,
  StormCloud,
  WindPollen,
  StarBirth,
  SkyShield,
  SunPath,
  Fingerprint,
  PainSkin,
  Forelock,
} from './topics';

const { sin, cos, PI } = Math;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const ease = (t: number, a = 0, b = 1) => {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
type Motion = { t: number; id: string };
const gold = '#ffcb71',
  mint = '#68eed1',
  ivory = '#fff5db';

function Stars() {
  return (
    <>
      {range(146).map((i) => (
        <circle
          key={i}
          cx={480 + 470 * sin(i * 112.4)}
          cy={270 + 263 * cos(i * 72.3)}
          r={i % 9 === 0 ? 1.7 : 0.8}
          fill={ivory}
          opacity={0.25 + (i % 6) * 0.11}
        />
      ))}
    </>
  );
}

export function Eclipse({ t, id }: Motion) {
  const x = 212 + 268 * ease(t, 0, 0.9);
  return (
    <>
      <Stars />
      <circle cx="480" cy="270" r="269" fill={`url(#${id}halo)`} />
      <g transform="translate(480 270)">
        {range(118).map((i) => (
          <path
            key={i}
            transform={`rotate(${(i * 360) / 118})`}
            d={`M-5 -125 Q-4 -170 8 ${-152 - 58 * sin(i * 63 + t) ** 2} Q2 -155 5 -125`}
            fill={gold}
            opacity={0.1 + 0.22 * cos(i) ** 2}
          />
        ))}
        <circle r="138" fill={gold} stroke={ivory} strokeWidth="5" />
        <circle cx={x - 480} r="137" fill="#09132a" stroke="#36405b" />
        <circle cx="137" r={14 * (1 - ease(t, 0.72, 0.92))} fill="white" />
      </g>
    </>
  );
}

export function Helix({ t }: Motion) {
  // Orthographic projection. Draw the far side of each rung first.
  const point = (i: number, s: number) => {
    const a = i * 0.244 + 2 * PI * t;
    return { x: 96 + i * 12, y: 270 + s * 125 * sin(a), z: s * cos(a) };
  };
  const parts = range(65).flatMap((i) =>
    [-1, 1].map((s) => {
      const p = point(i, s),
        q = point(i + 1, s);
      return {
        z: p.z,
        node: (
          <g key={i + '-' + s} opacity={0.69 + 0.31 * p.z}>
            {i % 2 === 0 && (
              <line
                x1={p.x}
                y1="270"
                x2={p.x}
                y2={p.y}
                stroke={['#fb8675', gold, mint, '#a19cef'][(i / 2 + (s > 0 ? 2 : 0)) % 4]}
                strokeWidth="10"
              />
            )}
            {i < 64 && (
              <line
                x1={p.x}
                y1={p.y}
                x2={q.x}
                y2={q.y}
                stroke={s > 0 ? '#46b9c9' : '#ff866e'}
                strokeWidth={14 + 3 * p.z}
                strokeLinecap="round"
              />
            )}
            {i % 2 === 0 && <circle cx={p.x} cy={p.y} r={10 + 3 * p.z} fill={s > 0 ? mint : gold} />}
          </g>
        ),
      };
    }),
  );
  return <>{parts.sort((a, b) => a.z - b.z).map((p) => p.node)}</>;
}

export function Blood({ t, id }: Motion) {
  const y = (x: number) => 270 + 46 * sin(x * 0.007);
  const path = 'M-20 264 C230 350 350 190 570 235 S820 330 990 287';
  return (
    <>
      {['#692439', '#c94b4a', '#f79078', '#420f27'].map((stroke, i) => (
        <path
          key={i}
          d={path}
          strokeLinecap="round"
          stroke={stroke}
          strokeWidth={370 - [0, 25, 75, 86][i]}
          fill="none"
        />
      ))}
      {range(85).map((i) => {
        const x = (i * 317 + t * 650) % 980;
        return (
          <circle
            key={i}
            cx={x}
            cy={y(x) + 99 * sin(i * 81)}
            r={(i % 4) + 1}
            fill="#ffbe91"
            opacity=".36"
          />
        );
      })}
      {range(18).map((i) => {
        const x = (((i % 6) * 205 + 68 * Math.floor(i / 6) + t * (846 + (i % 3) * 61)) % 1230) - 126;
        const a = i * 17.2 + t * 5;
        return (
          <g
            key={i}
            transform={`translate(${x} ${y(x) + 77 * ((i % 3) - 1) + 12 * sin(a)}) rotate(${25 * sin(a)}) scale(${0.66 + (i % 3) * 0.19} ${0.23 + 0.64 * cos(a) ** 2})`}
          >
            <circle r="53" fill={`url(#${id}disc)`} stroke="#ff826d" strokeWidth="2" />
            <path
              d="M-39 -11 Q-29 -44 4 -40"
              fill="none"
              stroke="#ffd3a5"
              strokeWidth="5"
              strokeLinecap="round"
              opacity=".7"
            />
          </g>
        );
      })}
    </>
  );
}

export function Synapse({ t }: Motion) {
  const signal = ease(t, 0.04, 0.49);
  return (
    <g strokeLinecap="round">
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s < 0 ? 165 : 810} 270) scale(${-s} 1)`}>
          {[-70, -34, 0, 34, 70].map((a) => (
            <g key={a} transform={`rotate(${a})`}>
              <path
                d="M0 0 Q-40 -30 -88 0 T-180 -25 M-80 -4 L-117 -53 M-108 7 L-154 56"
                fill="none"
                stroke="#459cb0"
                strokeWidth="9"
              />
            </g>
          ))}
          <circle r="62" fill="#459cb0" />
          <circle r="39" fill="#123854" stroke={mint} strokeWidth="3" />
          <circle r="29" fill={gold} opacity={s < 0 ? 1 - signal : ease(t, 0.76, 0.9)} />
        </g>
      ))}
      <path
        d="M213 270H621 Q652 270 665 220 Q697 192 697 270 T665 320 Q652 270 621 270"
        fill="#459cb0"
        stroke="#459cb0"
        strokeWidth="18"
      />
      {range(6).map((i) => (
        <rect key={i} x={243 + 65 * i} y="247" width="54" height="46" rx="20" fill={mint} opacity=".8" />
      ))}
      <path
        d="M213 270H683"
        stroke={gold}
        pathLength="1"
        strokeDasharray={`${signal} 1`}
        strokeWidth="9"
        opacity={1 - ease(t, 0.49, 0.64)}
      />
      {range(12).map((i) => {
        const p = ease(t, 0.47 + (i % 3) * 0.03, 0.73 + (i % 4) * 0.04);
        return (
          <circle
            key={i}
            cx={686 + p * 68}
            cy={230 + i * 7 + sin(p * PI) * sin(i) * 16}
            r="5"
            fill={gold}
            opacity={ease(t, 0.42, 0.5) * (1 - ease(p, 0.9, 1))}
          />
        );
      })}
    </g>
  );
}

export function Seed({ t }: Motion) {
  const h = ease(t, 0.21, 0.94);
  return (
    <>
      <path d="M0 331 Q170 305 339 330 T680 323 T960 325 V540H0Z" fill="#462c38" />
      {range(115).map((i) => (
        <ellipse
          key={i}
          cx={(i * 217) % 960}
          cy={360 + (170 * ((i * 71) % 113)) / 113}
          rx={(i % 8) + 2}
          ry="3"
          fill="#98614a"
          opacity=".55"
        />
      ))}
      <g transform="translate(480 342)" strokeLinecap="round">
        {[-1, 0, 1].map((i) => (
          <path
            key={i}
            d={`M0 0 Q-22 56 ${i * 43} 85 T${i * 87} ${157 - 32 * i * i}`}
            fill="none"
            stroke="#ffe0a3"
            strokeWidth={i ? 5 : 10}
            pathLength="1"
            strokeDasharray={`${ease(t, i ? 0.27 : 0.02, i ? 0.86 : 0.58)} 1`}
          />
        ))}
        <path d={`M0 0 Q-32 ${-113 * h} 0 ${-222 * h}`} stroke="#8adb87" strokeWidth="13" fill="none" />
        {[-1, 1].map((s) => (
          <g key={s}>
            <ellipse
              cx={s * (10 + 16 * h)}
              rx="17"
              ry="32"
              transform={`rotate(${s * 43 * h})`}
              fill="#cd804e"
              stroke={gold}
              strokeWidth="3"
            />
            <g
              transform={`translate(0 ${-222 * h + 8}) scale(${s * ease(t, 0.4 + 0.07 * s, 0.96)} ${ease(t, 0.4, 0.96)}) rotate(${28 - 43 * h})`}
            >
              <path d="M0 0 Q36 -93 157 -18 Q80 56 0 0" fill={s > 0 ? mint : '#80cd71'} />
              <path
                d="M0 0 L129 -16 M47 -6 L77 -31 M79 -10 L104 4"
                stroke="#27816b"
                fill="none"
                strokeWidth="4"
              />
            </g>
          </g>
        ))}
      </g>
    </>
  );
}

export function Observer({ t }: Motion) {
  const p = ease(t, 0.06, 0.82),
    a = -0.46 * p;
  const x = 402 + 164 * cos(a),
    y = 230 + 164 * sin(a);
  return (
    <>
      <Stars />
      <circle cx="818" cy="94" r="39" fill={ivory} />
      <circle cx="804" cy="81" r="35" fill="#112039" />
      <path d="M0 410L140 317L325 420L670 300L800 362L960 324V540H0" fill="#183553" />
      <path d="M0 450Q440 373 960 437V540H0" fill="#0d1c33" />
      <g strokeLinecap="round">
        <path d={`M${x} ${y}L480 480 M${x} ${y}L695 480`} stroke="#b07648" strokeWidth="16" />
        <path d="M205 540L245 337Q265 275 328 275Q395 274 405 369L442 540Z" fill="#268a91" />
        <path d="M246 339Q302 367 349 314L376 540H216Z" fill="#175572" />
        <g transform={`rotate(${a * 15} 385 230)`}>
          <rect x="292" y="161" width="102" height="136" rx="48" fill="#db925e" />
          <path d="M298 211Q335 273 395 250Q409 313 340 330Q279 289 298 211" fill="#302337" />
          <path d="M295 245Q225 143 327 127Q398 126 405 195L303 213Z" fill="#f9daac" />
          <path
            d="M273 169Q319 190 395 168M281 195L371 179"
            stroke="#cc9763"
            strokeWidth="6"
            fill="none"
          />
          <circle
            cx="378"
            cy="226"
            r={6 - 5 * ease(t, 0.025, 0.06) * (1 - ease(t, 0.06, 0.095))}
            fill="#201c34"
          />
        </g>
        <g transform={`translate(402 230) rotate(${(a * 180) / PI})`}>
          <path d="M0 0H294" stroke={gold} strokeWidth="21" />
          <rect x="63" y="-23" width="245" height="46" rx="8" fill="#b77743" />
          <rect x="77" y="-16" width="217" height="11" fill={gold} />
          {[62, 272, 305].map((v) => (
            <rect key={v} x={v} y="-32" width="15" height="64" rx="5" fill={gold} />
          ))}
          <circle cx="164" r="15" fill="#43304a" />
        </g>
        <path
          d={`M316 335L414 ${386 - 35 * p}L${402 + 92 * cos(a)} ${248 + 92 * sin(a)}`}
          stroke="#36a29e"
          strokeWidth="47"
          fill="none"
          strokeLinejoin="round"
        />
        <circle cx={402 + 92 * cos(a)} cy={243 + 92 * sin(a)} r="21" fill="#db925e" />
      </g>
    </>
  );
}

export const library = {
  blood: [Blood, 'تدفّق الدم', 'Blood flow'],
  helix: [Helix, 'اللولب المزدوج', 'DNA rotation'],
  synapse: [Synapse, 'انتقال الإشارة العصبية', 'Neural transmission'],
  seed: [Seed, 'إنبات البذرة', 'Germination'],
  observer: [Observer, 'راصد النجوم', 'Astronomer'],
  eclipse: [Eclipse, 'كسوف الشمس', 'Solar eclipse'],
  lungs: [Lungs, 'تمدّد الرئتين', 'Breathing'],
  heart: [Heart, 'نبضة القلب', 'Heartbeat'],
  iris: [Iris, 'استجابة الحدقة', 'Pupil response'],
  elbow: [Elbow, 'ثني المرفق', 'Elbow flexion'],
  drum: [Drum, 'طبلة الأذن', 'Eardrum'],
  valve: [Valve, 'الصمام الوريدي', 'Venous valve'],
  swallow: [Swallow, 'حركة المريء', 'Peristalsis'],
  pulse: [Pulse, 'موجة النبض', 'Pulse wave'],
  skin: [Skin, 'إفراز العرق', 'Sweat gland'],
  stomach: [Stomach, 'حركة المعدة', 'Stomach churning'],
  blink: [Blink, 'رمشة العين', 'Blink'],
  division: [Division, 'انقسام الخلية', 'Cell division'],
  osmosis: [Osmosis, 'التناضح', 'Osmosis'],
  diffusion: [Diffusion, 'الانتشار', 'Diffusion'],
  channel: [Channel, 'قناة أيونية', 'Ion channel'],
  enzyme: [Enzyme, 'عمل الإنزيم', 'Enzyme action'],
  vesicle: [Vesicle, 'الإخراج الخلوي', 'Exocytosis'],
  chromosomes: [Chromosomes, 'انفصال الكروموسومات', 'Chromosome separation'],
  bridge: [Bridge, 'نصفا الدماغ', 'Brain hemispheres'],
  reflex: [Reflex, 'رد الفعل المنعكس', 'Withdrawal reflex'],
  eeg: [EEG, 'موجات الدماغ', 'Brain waves'],
  dendrite: [Dendrite, 'تفرّع الخلية العصبية', 'Branch growth'],
  vision: [Vision, 'التصالب البصري', 'Visual pathways'],
  orbit: [Orbit, 'مدارات الكواكب', 'Planetary orbits'],
  lunar: [Lunar, 'أطوار القمر', 'Moon phases'],
  expansion: [Expansion, 'تمدّد الكون', 'Cosmic expansion'],
  comet: [Comet, 'ذيل المذنّب', 'Comet tails'],
  redshift: [Redshift, 'الانزياح الأحمر', 'Redshift'],
  bee: [Bee, 'نحلة وزهرة', 'Bee landing'],
  ant: [Ant, 'خطوات النملة', 'Ant gait'],
  butterfly: [Butterfly, 'جناحا الفراشة', 'Butterfly flight'],
  fish: [Fish, 'سباحة الأسماك', 'Fish propulsion'],
  flower: [Flower, 'تفتّح الزهرة', 'Bloom'],
  walk: [Walk, 'خطوات المسافر', 'Walking'],
  read: [Read, 'تقليب الصفحات', 'Reading'],
  write: [Write, 'الناسخ', 'Scribe'],
  teach: [Teach, 'شرح الرسم البياني', 'Teaching'],
  potter: [Potter, 'صانع الفخار', 'Potter'],
  clock: [Clock, 'المزولة الشمسية', 'Sundial'],
  wheel: [Wheel, 'الناعورة', 'Water wheel'],
  sail: [Sail, 'سفينة شراعية', 'Sailing'],
  scroll: [Scroll, 'المخطوطة', 'Manuscript'],
  balance: [Balance, 'ميزان الكفّتين', 'Balance scale'],
  astrolabe: [Astrolabe, 'الإسطرلاب', 'Astrolabe'],
  barrier: [Barrier, 'حاجز بين بحرين', 'Barrier between seas'],
  deepsea: [DeepSea, 'ظلمات البحر', 'Deep-sea darkness'],
  mountain: [MountainRoot, 'جذر الجبل', 'Mountain root'],
  plates: [Plates, 'حركة الصفائح', 'Moving plates'],
  rain: [RainCycle, 'دورة المطر', 'Water cycle'],
  storm: [StormCloud, 'سحاب كالجبال', 'Storm cloud'],
  pollen: [WindPollen, 'الرياح لواقح', 'Wind pollination'],
  starbirth: [StarBirth, 'ولادة نجم', 'Star birth'],
  shield: [SkyShield, 'السقف المحفوظ', 'Sky shield'],
  sunpath: [SunPath, 'الشمس تجري', 'The sun moves'],
  fingerprint: [Fingerprint, 'البصمة', 'Fingerprint'],
  pain: [PainSkin, 'مستقبلات الألم', 'Pain receptors'],
  forelock: [Forelock, 'الناصية', 'Forelock'],
} as const;
export type Asset = keyof typeof library;
export const names = Object.keys(library) as Asset[];

export function Artwork({
  name,
  t,
  transparent = false,
}: {
  name: Asset;
  t: number;
  transparent?: boolean;
}) {
  const id = React.useId().replace(/[^a-z0-9]/gi, '');
  const [Draw, title] = library[name];
  return (
    <svg
      style={{ width: '100%', height: '100%', display: 'block' }}
      viewBox="0 0 960 540"
      aria-label={title}
    >
      <defs>
        <radialGradient id={id + 'bg'}>
          <stop stopColor={name === 'blood' ? '#75263c' : '#153954'} />
          <stop offset="1" stopColor={name === 'blood' ? '#210f24' : '#09152b'} />
        </radialGradient>
        <radialGradient id={id + 'halo'}>
          <stop stopColor="#fff4cc" />
          <stop offset=".51" stopColor="#ffd995" />
          <stop offset="1" stopColor="#ee653c" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id + 'disc'} fx=".39" fy=".36">
          {['#73122e', '#bb2136', '#ff6556', '#d92135', '#841332'].map((c, i) => (
            <stop key={i} offset={[0, 0.34, 0.67, 0.85, 1][i]} stopColor={c} />
          ))}
        </radialGradient>
      </defs>
      {!transparent && <rect width="960" height="540" fill={`url(#${id}bg)`} />}
      <Draw t={Math.max(0, Math.min(t, 1))} id={id} />
    </svg>
  );
}
