import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

// Extra overlay cards for the episode timeline (used by Story.tsx).
const GOLD = '#ffcd6e';
const GREEN = '#7ee0a6';
const RED = '#ff6b6b';
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const glow = (c: string) => `0 0 30px ${c}aa, 0 4px 18px #000c`;
const ar = (s: string | number) => String(s).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]);

export type TimelineOverlay = {
  kind: 'timeline';
  from: number;
  to: number;
  title?: string;
  // first item = the Quran (set quran: true), then the discoveries, in order. `at` = second it appears.
  items: { at: number; year: string | number; text: string; who?: string; quran?: boolean }[];
  gap?: { at: number; text: string }; // e.g. {at: 31, text: 'أكثر من ١٢٠٠ سنة'}
};
export type MythOverlay = {
  kind: 'myth';
  from: number;
  to: number;
  myth: string; // the old belief (right card, crossed out at truthAt)
  truth: string; // the real science (left card, appears at truthAt)
  truthAt: number;
  mythTitle?: string;
  truthTitle?: string;
};

function useCard(dur: number) {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inn = spring({ frame: f, fps, config: { damping: 16, mass: 0.7 } });
  const out = interpolate(f, [dur - 10, dur], [1, 0], clamp);
  return { f, fps, inn, out };
}

// "Quran then, science now": a line draws from right (past) to left (present); each year pops in on cue.
export function Timeline({ o, dur }: { o: TimelineOverlay; dur: number }) {
  const { f, fps, inn, out } = useCard(dur);
  const t = o.from + f / fps;
  const n = o.items.length;
  const R = 1660,
    L = 260,
    Y = 560;
  const xs = o.items.map((_, i) => (n === 1 ? (R + L) / 2 : R - ((R - L) * i) / (n - 1)));
  const shown = o.items.map((it) =>
    spring({ frame: (t - it.at) * fps, fps, config: { damping: 13 } }),
  );
  const lastOn = shown.reduce((m, s, i) => (s > 0.01 ? i : m), 0);
  const lineTo = xs[0] - (xs[0] - xs[lastOn]) * Math.min(1, shown[lastOn] * 1.2);
  const gap = o.gap ? spring({ frame: (t - o.gap.at) * fps, fps, config: { damping: 15 } }) : 0;
  return (
    <AbsoluteFill
      style={{ opacity: out, background: `rgba(3,6,14,${0.72 * inn})`, direction: 'rtl' }}
    >
      {o.title && (
        <div
          style={{
            position: 'absolute',
            top: 150,
            width: '100%',
            textAlign: 'center',
            fontSize: 66,
            fontWeight: 900,
            color: 'white',
            opacity: inn,
            textShadow: glow(GOLD),
          }}
        >
          {o.title}
        </div>
      )}
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <line
          x1={R + 60}
          y1={Y}
          x2={L - 60}
          y2={Y}
          stroke="#ffffff22"
          strokeWidth={6}
          strokeLinecap="round"
        />
        <line
          x1={R + 60}
          y1={Y}
          x2={lineTo}
          y2={Y}
          stroke={GOLD}
          strokeWidth={6}
          strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 8px ${GOLD})` }}
        />
        {o.gap && n > 1 && (
          <g opacity={gap}>
            <path
              d={`M${xs[0]} ${Y + 150} Q ${(xs[0] + xs[n - 1]) / 2} ${Y + 150 + 120 * gap} ${xs[n - 1]} ${Y + 150}`}
              stroke={GOLD}
              strokeWidth={4}
              fill="none"
              strokeDasharray="14 10"
            />
          </g>
        )}
      </svg>
      {o.items.map((it, i) => {
        const s = shown[i];
        const c = it.quran ? GREEN : GOLD;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: xs[i] - 210,
              width: 420,
              top: 0,
              height: 1080,
              opacity: Math.min(1, s * 1.4),
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: Y - 22,
                left: 188,
                width: 44,
                height: 44,
                borderRadius: 22,
                background: c,
                boxShadow: `0 0 ${30 * s}px ${c}`,
                transform: `scale(${s})`,
              }}
            />
            <div
              style={{
                position: 'absolute',
                bottom: 1080 - Y + 46,
                width: '100%',
                textAlign: 'center',
                transform: `translateY(${(1 - s) * 30}px)`,
              }}
            >
              {it.quran && (
                <div style={{ fontSize: 34, fontWeight: 900, color: GREEN }}>القرآن الكريم</div>
              )}
              <div
                style={{
                  fontSize: 92,
                  fontWeight: 900,
                  color: c,
                  lineHeight: 1.05,
                  textShadow: glow(c),
                }}
              >
                {ar(it.year)}
              </div>
            </div>
            <div
              style={{
                position: 'absolute',
                top: Y + 44,
                width: '100%',
                textAlign: 'center',
                transform: `translateY(${(1 - s) * -20}px)`,
              }}
            >
              <div style={{ fontSize: 40, fontWeight: 700, color: 'white', lineHeight: 1.3 }}>
                {it.text}
              </div>
              {it.who && (
                <div style={{ fontSize: 30, color: '#cfd8ea', marginTop: 8 }}>{it.who}</div>
              )}
            </div>
          </div>
        );
      })}
      {o.gap && n > 1 && (
        <div
          style={{
            position: 'absolute',
            top: Y + 290,
            width: '100%',
            textAlign: 'center',
            fontSize: 58,
            fontWeight: 900,
            color: GOLD,
            opacity: gap,
            transform: `scale(${0.8 + 0.2 * gap})`,
            textShadow: glow(GOLD),
          }}
        >
          {o.gap.text}
        </div>
      )}
    </AbsoluteFill>
  );
}

// "Old belief vs true science": the belief card is stamped wrong, then the science card slides in.
export function Myth({ o, dur }: { o: MythOverlay; dur: number }) {
  const { f, fps, inn, out } = useCard(dur);
  const rv = spring({ frame: f - (o.truthAt - o.from) * fps, fps, config: { damping: 14 } });
  const card = (title: string, text: string, color: string, shown: number, faded: number) => (
    <div
      style={{
        width: 760,
        minHeight: 380,
        padding: '40px 46px',
        borderRadius: 26,
        background: 'linear-gradient(180deg, #0b1220e6, #05080ff2)',
        border: `2px solid ${color}88`,
        boxShadow: `0 0 ${40 * shown}px ${color}44, 0 30px 70px #000b`,
        opacity: shown * (1 - 0.55 * faded),
        transform: `translateY(${(1 - shown) * 60}px) scale(${1 - 0.06 * faded})`,
        position: 'relative',
      }}
    >
      <div style={{ fontSize: 38, fontWeight: 900, color }}>{title}</div>
      <div
        style={{ fontSize: 54, fontWeight: 700, color: 'white', lineHeight: 1.4, marginTop: 16 }}
      >
        {text}
      </div>
    </div>
  );
  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        opacity: out,
        background: `rgba(0,0,0,${0.55 * inn})`,
        direction: 'rtl',
      }}
    >
      <div style={{ display: 'flex', gap: 70, alignItems: 'center' }}>
        <div style={{ position: 'relative' }}>
          {card(o.mythTitle ?? 'كان الناس يظنون', o.myth, RED, inn, rv)}
          <svg width={760} height={380} style={{ position: 'absolute', inset: 0, opacity: rv }}>
            <line
              x1={60}
              y1={60}
              x2={60 + 640 * Math.min(1, rv * 1.3)}
              y2={60 + 260 * Math.min(1, rv * 1.3)}
              stroke={RED}
              strokeWidth={14}
              strokeLinecap="round"
            />
          </svg>
          <div
            style={{
              position: 'absolute',
              top: 130,
              left: 220,
              fontSize: 90,
              fontWeight: 900,
              color: RED,
              border: `8px solid ${RED}`,
              borderRadius: 18,
              padding: '0 30px',
              opacity: rv,
              transform: `rotate(-12deg) scale(${2 - rv})`,
            }}
          >
            خطأ
          </div>
        </div>
        {card(o.truthTitle ?? 'والعلم اليوم يقول', o.truth, GREEN, rv, 0)}
      </div>
    </AbsoluteFill>
  );
}
