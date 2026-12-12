import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Artwork, type Asset } from './assets';

// "Powers of ten" dive: the camera falls from one level into the next (galaxy → Earth → skin → cell → DNA).
// Each level zooms ×9 towards its target point while the next level grows out of that point.
export type DiveLevel = {
  label?: string; // shown at the bottom, e.g. 'الأرض'
  scale?: string; // small size note, e.g. '١٢٬٧٤٢ كم'
  at?: [number, number]; // the point the camera dives into, % of the frame (default the centre)
  img?: string; // a picture in public/
  animation?: Asset; // or any library scene
  draw?: (typeof dives)[number]; // or a built-in drawing
};
export type DiveScene = { dive: DiveLevel[]; from: number; to: number; look?: never };
export const dives = ['galaxy', 'earth', 'skin', 'cell', 'dna', 'sea', 'leaf'] as const;

const { sin, cos, PI } = Math;
const smooth = (u: number) => {
  const p = Math.max(0, Math.min(1, u));
  return p * p * (3 - 2 * p);
};
const each = (n: number, fn: (i: number) => React.ReactNode) =>
  Array.from({ length: n }, (_, i) => <React.Fragment key={i}>{fn(i)}</React.Fragment>);
const rnd = (i: number) => Math.abs(sin(i * 127.1 + 311.7) * 43758.5453) % 1;

function Galaxy({ t, id }: { t: number; id: string }) {
  return (
    <>
      <radialGradient id={id + 'g'}>
        <stop stopColor="#fff2d0" />
        <stop offset=".25" stopColor="#c9a2ff" stopOpacity=".6" />
        <stop offset="1" stopColor="#090418" stopOpacity="0" />
      </radialGradient>
      <rect width="1920" height="1080" fill="#05030f" />
      {each(260, (i) => (
        <circle
          cx={rnd(i) * 1920}
          cy={rnd(i + 999) * 1080}
          r={rnd(i + 5) * 1.8 + 0.4}
          fill="#fff"
          opacity={0.3 + 0.6 * rnd(i + 7)}
        />
      ))}
      <ellipse
        cx="960"
        cy="540"
        rx="620"
        ry="300"
        fill={`url(#${id}g)`}
        transform={`rotate(-18 960 540)`}
      />
      <g transform={`translate(960 540) rotate(${-18 + t * 25}) scale(1 0.48)`}>
        {each(900, (i) => {
          const arm = i % 2;
          const r = 30 + (i / 900) * 600;
          const a = r / 110 + arm * PI + (rnd(i) - 0.5) * 0.7;
          return (
            <circle
              cx={r * cos(a)}
              cy={r * sin(a)}
              r={1 + rnd(i + 3) * 2.2}
              fill={rnd(i + 2) > 0.8 ? '#9fd4ff' : '#ffe3b8'}
              opacity={0.85 - (r / 600) * 0.5}
            />
          );
        })}
      </g>
      <circle cx="960" cy="540" r="40" fill="#fff6dc" opacity=".9" filter={`url(#${id}b)`} />
    </>
  );
}

function Earth({ t, id }: { t: number; id: string }) {
  const spin = t * 160;
  return (
    <>
      <radialGradient id={id + 'o'} cx=".38" cy=".35">
        <stop stopColor="#5fc2ff" />
        <stop offset=".6" stopColor="#1360a8" />
        <stop offset="1" stopColor="#061a3d" />
      </radialGradient>
      <radialGradient id={id + 'a'}>
        <stop offset=".9" stopColor="#7cc8ff" stopOpacity="0" />
        <stop offset=".93" stopColor="#9fdcff" stopOpacity=".7" />
        <stop offset="1" stopColor="#8fd3ff" stopOpacity="0" />
      </radialGradient>
      <clipPath id={id + 'c'}>
        <circle cx="960" cy="540" r="400" />
      </clipPath>
      <rect width="1920" height="1080" fill="#020611" />
      {each(150, (i) => (
        <circle
          cx={rnd(i) * 1920}
          cy={rnd(i + 99) * 1080}
          r={rnd(i + 3) * 1.4 + 0.3}
          fill="#fff"
          opacity={0.5 * rnd(i + 8)}
        />
      ))}
      <circle cx="960" cy="540" r="432" fill={`url(#${id}a)`} />
      <circle cx="960" cy="540" r="400" fill={`url(#${id}o)`} />
      <g clipPath={`url(#${id}c)`} filter={`url(#${id}s)`}>
        {each(14, (i) => {
          const x = ((rnd(i) * 1400 + spin * (1 + rnd(i + 4) * 0.3)) % 1400) + 260;
          const y = 260 + rnd(i + 11) * 560;
          return (
            <ellipse
              cx={x}
              cy={y}
              rx={60 + rnd(i + 2) * 140}
              ry={40 + rnd(i + 6) * 90}
              fill={rnd(i + 1) > 0.5 ? '#3f8f4a' : '#b89a5c'}
              opacity=".85"
            />
          );
        })}
        {each(18, (i) => {
          const x = ((rnd(i + 50) * 1500 + spin * 1.6) % 1500) + 200;
          return (
            <ellipse
              cx={x}
              cy={220 + rnd(i + 60) * 640}
              rx={80 + rnd(i + 61) * 160}
              ry={10 + rnd(i + 62) * 16}
              fill="#fff"
              opacity=".55"
            />
          );
        })}
      </g>
      <radialGradient id={id + 'n'} cx=".3" cy=".28">
        <stop stopColor="#fff" stopOpacity=".28" />
        <stop offset=".35" stopColor="#fff" stopOpacity="0" />
        <stop offset=".7" stopColor="#000" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity=".75" />
      </radialGradient>
      <circle cx="960" cy="540" r="400" fill={`url(#${id}n)`} />
    </>
  );
}

function SkinMacro({ t, id }: { t: number; id: string }) {
  return (
    <>
      <radialGradient id={id + 's'} cx=".45" cy=".4">
        <stop stopColor="#f2b79a" />
        <stop offset="1" stopColor="#9c5a45" />
      </radialGradient>
      <rect width="1920" height="1080" fill={`url(#${id}s)`} />
      {each(26, (j) => (
        <path
          d={`M-50 ${j * 46 - 40} C 480 ${j * 46 + 40 * sin(j)}, 1300 ${j * 46 - 60}, 1980 ${j * 46 + 10}`}
          stroke="#7d4434"
          strokeOpacity=".35"
          strokeWidth="5"
          fill="none"
        />
      ))}
      {each(40, (i) => (
        <circle
          cx={rnd(i) * 1920}
          cy={rnd(i + 30) * 1080}
          r={4 + rnd(i + 2) * 5}
          fill="#5e2c22"
          opacity={0.45}
        />
      ))}
      <circle cx="960" cy="540" r={70 + 8 * sin(t * PI * 2)} fill="#ffd8c2" opacity=".35" />
    </>
  );
}

function Cell({ t, id }: { t: number; id: string }) {
  return (
    <>
      <radialGradient id={id + 'm'}>
        <stop offset=".75" stopColor="#ffb4c8" stopOpacity=".12" />
        <stop offset=".95" stopColor="#ff9ab8" stopOpacity=".7" />
        <stop offset="1" stopColor="#ff9ab8" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={id + 'n'} cx=".4" cy=".38">
        <stop stopColor="#d8b4ff" />
        <stop offset="1" stopColor="#5b2a9e" />
      </radialGradient>
      <rect width="1920" height="1080" fill="#2a0c1e" />
      {each(8, (i) => (
        <circle
          cx={rnd(i) * 1920}
          cy={rnd(i + 40) * 1080}
          r={240}
          fill={`url(#${id}m)`}
          opacity=".5"
        />
      ))}
      <ellipse cx="960" cy="540" rx={520 + 10 * sin(t * 6)} ry={420} fill={`url(#${id}m)`} />
      <ellipse cx="960" cy="540" rx="520" ry="420" fill="#ff8fae" opacity=".12" />
      {each(26, (i) => {
        const a = (i / 26) * PI * 2 + t;
        const r = 200 + rnd(i) * 200;
        return (
          <ellipse
            cx={960 + r * cos(a)}
            cy={540 + r * 0.78 * sin(a)}
            rx={18 + rnd(i + 3) * 20}
            ry={9 + rnd(i + 5) * 8}
            fill={i % 3 ? '#ffc36e' : '#8ef0d6'}
            opacity=".8"
            transform={`rotate(${a * 57} ${960 + r * cos(a)} ${540 + r * 0.78 * sin(a)})`}
          />
        );
      })}
      <circle cx="960" cy="540" r="150" fill={`url(#${id}n)`} />
      <circle cx="960" cy="540" r="150" fill="none" stroke="#efdcff" strokeWidth="4" opacity=".6" />
      <circle cx="935" cy="520" r="38" fill="#3c1470" opacity=".8" />
    </>
  );
}

function Dna({ t }: { t: number; id: string }) {
  const ph = t * PI * 2;
  return (
    <>
      <rect width="1920" height="1080" fill="#07061a" />
      <g transform="translate(960 540) rotate(-28)">
        {each(46, (i) => {
          const x = -1100 + i * 48;
          const a = i * 0.42 + ph;
          const y1 = 170 * sin(a),
            y2 = -170 * sin(a),
            front = cos(a) > 0;
          return (
            <>
              <line
                x1={x}
                y1={y1}
                x2={x}
                y2={y2}
                stroke={i % 2 ? '#ffcb71' : '#68eed1'}
                strokeWidth="9"
                opacity=".75"
              />
              <circle cx={x} cy={y1} r={front ? 20 : 15} fill="#7fb8ff" opacity={front ? 1 : 0.6} />
              <circle cx={x} cy={y2} r={front ? 15 : 20} fill="#ff8fae" opacity={front ? 0.6 : 1} />
            </>
          );
        })}
      </g>
    </>
  );
}

function Sea({ t, id }: { t: number; id: string }) {
  return (
    <>
      <linearGradient id={id + 'sea'} x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#2ba3d6" />
        <stop offset=".5" stopColor="#0b4a7a" />
        <stop offset="1" stopColor="#020b1f" />
      </linearGradient>
      <rect width="1920" height="1080" fill={`url(#${id}sea)`} />
      {each(12, (i) => (
        <path
          d={`M${-200 + i * 180 + 60 * sin(t * 3 + i)} 0 L${-100 + i * 180} 1080 L${-40 + i * 180} 1080 Z`}
          fill="#bfe9ff"
          opacity={0.05 + 0.04 * rnd(i)}
        />
      ))}
      {each(60, (i) => (
        <circle
          cx={rnd(i) * 1920}
          cy={(rnd(i + 3) * 1080 - t * 200 * (0.5 + rnd(i + 4)) + 1080) % 1080}
          r={2 + rnd(i + 5) * 5}
          fill="#e6f7ff"
          opacity=".5"
        />
      ))}
    </>
  );
}

function Leaf({ t }: { t: number; id: string }) {
  return (
    <>
      <rect width="1920" height="1080" fill="#123d1c" />
      {each(30, (j) => (
        <path
          d={`M960 ${j * 40 - 60} Q ${600 - j * 6} ${j * 40 + 80}, -40 ${j * 40 + 300}`}
          stroke="#9bd66c"
          strokeOpacity=".4"
          strokeWidth="6"
          fill="none"
        />
      ))}
      {each(30, (j) => (
        <path
          d={`M960 ${j * 40 - 60} Q ${1320 + j * 6} ${j * 40 + 80}, 1960 ${j * 40 + 300}`}
          stroke="#9bd66c"
          strokeOpacity=".4"
          strokeWidth="6"
          fill="none"
        />
      ))}
      <rect x="944" y="0" width="32" height="1080" fill="#c6f08f" opacity=".7" />
      {each(50, (i) => (
        <ellipse
          cx={rnd(i) * 1920}
          cy={rnd(i + 9) * 1080}
          rx="16"
          ry="7"
          fill="#64c25a"
          opacity={0.4 + 0.3 * sin(t * 6 + i)}
        />
      ))}
    </>
  );
}

const drawings = {
  galaxy: Galaxy,
  earth: Earth,
  skin: SkinMacro,
  cell: Cell,
  dna: Dna,
  sea: Sea,
  leaf: Leaf,
};

function Level({ level, t }: { level: DiveLevel; t: number }) {
  const id = 'dv' + React.useId().replace(/[^a-z0-9]/gi, '');
  if (level.img)
    return (
      <Img
        src={staticFile(level.img)}
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />
    );
  if (level.animation) return <Artwork name={level.animation} t={t} />;
  const Draw = drawings[level.draw ?? 'cell'];
  return (
    <svg viewBox="0 0 1920 1080" style={{ width: '100%', height: '100%', display: 'block' }}>
      <defs>
        <filter id={id + 'b'}>
          <feGaussianBlur stdDeviation="18" />
        </filter>
        <filter id={id + 's'}>
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>
      <Draw t={t} id={id} />
    </svg>
  );
}

const ZOOM = 9;

export function Dive({ scene, lead }: { scene: DiveScene; lead: number }) {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const len = Math.max(0.5, scene.to - scene.from);
  const n = scene.dive.length;
  // Hold the first level for a moment, then dive through the rest.
  const u = Math.max(0, (f - lead) / fps / len) * n;
  const k = Math.min(n - 1, Math.floor(u));
  const p = k === n - 1 ? 0 : smooth((u - k) * 1.05);
  const levels = [k, k + 1].filter((i) => i < n);
  const cur = scene.dive[k];
  const show = p > 0.55 ? scene.dive[Math.min(n - 1, k + 1)] : cur;
  const labelIn = smooth(((u % 1) - (p > 0.55 ? 0.6 : 0)) * 5);
  return (
    <AbsoluteFill
      style={{ background: '#000', opacity: lead ? Math.min(1, f / lead) : 1, overflow: 'hidden' }}
    >
      {levels.map((i) => {
        const L = scene.dive[i];
        const [ax, ay] = (i === k ? L.at : scene.dive[k].at) ?? [50, 50];
        const s = i === k ? ZOOM ** p : ZOOM ** (p - 1);
        const o = i === k ? 1 - smooth((p - 0.72) / 0.25) : smooth((p - 0.45) / 0.3);
        const blur = i === k ? 6 * smooth((p - 0.6) / 0.4) : 4 * (1 - smooth((p - 0.5) / 0.4));
        return (
          <AbsoluteFill
            key={i}
            style={{
              transform: `scale(${s})`,
              transformOrigin: `${ax}% ${ay}%`,
              opacity: o,
              filter: blur > 0.2 ? `blur(${blur}px)` : undefined,
            }}
          >
            <Level level={L} t={Math.min(1, (u - i + 1) / 2)} />
          </AbsoluteFill>
        );
      })}
      <AbsoluteFill
        style={{
          background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.55) 100%)',
        }}
      />
      {show.label && (
        <div
          style={{
            position: 'absolute',
            left: 80,
            bottom: 150,
            direction: 'rtl',
            display: 'flex',
            alignItems: 'baseline',
            gap: 22,
            opacity: labelIn,
            transform: `translateY(${(1 - labelIn) * 20}px)`,
          }}
        >
          <div
            style={{ fontSize: 64, fontWeight: 900, color: '#fff', textShadow: '0 4px 20px #000' }}
          >
            {show.label}
          </div>
          {show.scale && (
            <div
              style={{
                fontSize: 30,
                color: '#ffcd6e',
                borderBottom: '3px solid #ffcd6e',
                paddingBottom: 4,
              }}
            >
              {show.scale}
            </div>
          )}
        </div>
      )}
    </AbsoluteFill>
  );
}
