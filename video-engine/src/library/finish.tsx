import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";

// Shared cinematic finish and camera helpers for the episode timeline.

export type Finish = {
  grade?: "warm" | "cool" | "neutral"; // one colour style for the whole episode
  grain?: number; // film grain strength, 0–0.2 (default 0.06)
  vignette?: number; // dark corners, 0–1 (default 0.5)
  push?: number; // slow push-in on every 3D, animated and footage shot (default 0.06 = 6%)
};
export type Punch = {
  until?: number; // seconds from the start where punch-ins are used (default 60)
  every?: number; // a long shot gets a new framing every N seconds (default 3)
};

export const finishOf = (
  f: boolean | Finish | undefined,
): Required<Finish> | null =>
  // One shared cinema look is ON by default; only `finish: false` turns it off.
  f === false || f === null
    ? null
    : {
        grade: "warm",
        grain: 0.06,
        vignette: 0.5,
        push: 0.06,
        ...(f === true || f === undefined ? {} : f),
      };
export const punchOf = (
  p: boolean | Punch | undefined,
): Required<Punch> | null =>
  p ? { until: 60, every: 3, ...(p === true ? {} : p) } : null;

// Framings for punch-ins: zoom and the point the camera moves towards.
const framings = [
  { s: 1, x: 50, y: 50 },
  { s: 1.16, x: 44, y: 46 },
  { s: 1.08, x: 58, y: 42 },
  { s: 1.22, x: 50, y: 56 },
];

// Seconds (relative to the shot) at which a punch-in cut happens.
export function punchCuts(
  start: number,
  end: number,
  p: Required<Punch> | null,
) {
  const cuts: number[] = [];
  if (!p) return cuts;
  const len = end - start;
  if (len <= p.every * 1.3) return cuts;
  const n = Math.round(len / p.every);
  const step = len / n;
  for (let k = 1; k < n; k++)
    if (start + k * step < p.until) cuts.push(k * step);
  return cuts;
}

// Wraps one shot. `lead` = frames of the incoming dissolve before the shot's own start.
// Shots that carry an on-screen label (footage, 3D) read this and move only their picture, so the label never crops.
export const CameraContext = React.createContext<React.CSSProperties | null>(
  null,
);
export const useCamera = () => React.useContext(CameraContext) ?? {};
// The vertical Short crops the sides, so it hides the labels inside shots and draws its own.
export const HideLabels = React.createContext(false);

export function ShotCamera({
  start,
  end,
  lead,
  push,
  punch,
  inner,
  children,
}: {
  inner?: boolean;
  start: number;
  end: number;
  lead: number;
  push: number;
  punch: Required<Punch> | null;
  children: React.ReactNode;
}) {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = Math.max(0, (f - lead) / fps);
  const len = Math.max(0.1, end - start);
  const p = Math.min(1, local / len);
  const cuts = punchCuts(start, end, punch);
  const k = cuts.filter((c) => local >= c).length;
  const fr = framings[k % framings.length];
  const scale = (1 + push * p) * fr.s;
  const style: React.CSSProperties = {
    transform: `scale(${scale})`,
    transformOrigin: `${fr.x}% ${fr.y}%`,
  };
  if (inner)
    return (
      <CameraContext.Provider value={scale === 1 ? null : style}>
        {children}
      </CameraContext.Provider>
    );
  if (scale === 1) return <>{children}</>;
  return (
    <AbsoluteFill
      style={{
        transform: `scale(${scale})`,
        transformOrigin: `${fr.x}% ${fr.y}%`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
}

const grades = {
  warm: {
    filter: "contrast(1.08) saturate(1.08) sepia(0.1) brightness(0.98)",
    tint: "#ff9f4a",
  },
  cool: {
    filter: "contrast(1.08) saturate(0.95) brightness(0.98)",
    tint: "#2f7fd8",
  },
  neutral: { filter: "contrast(1.06)", tint: "" },
};

// Colour style for everything under it (pictures, 3D, footage). Overlays and captions stay outside.
export function Graded({
  finish,
  children,
}: {
  finish: Required<Finish> | null;
  children: React.ReactNode;
}) {
  if (!finish) return <>{children}</>;
  const g = grades[finish.grade];
  return (
    <AbsoluteFill style={{ filter: g.filter }}>
      {children}
      {g.tint && (
        <AbsoluteFill
          style={{
            background: g.tint,
            opacity: 0.07,
            mixBlendMode: "soft-light",
          }}
        />
      )}
    </AbsoluteFill>
  );
}

// Dark corners + moving film grain, drawn above the pictures and below the text.
export function FilmFinish({ finish }: { finish: Required<Finish> | null }) {
  const f = useCurrentFrame();
  if (!finish) return null;
  return (
    <>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,${finish.vignette}) 100%)`,
        }}
      />
      {finish.grain > 0 && (
        <AbsoluteFill
          style={{
            opacity: finish.grain,
            mixBlendMode: "overlay",
            backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='${f % 12}'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`,
          }}
        />
      )}
    </>
  );
}
