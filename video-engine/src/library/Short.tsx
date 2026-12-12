import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/Cairo";
import { FPS, SceneLayer, OverlayView, type StoryData } from "../Story";
import { HideLabels } from "./finish";
import { footageLabel } from "./Documentary";
import { wombLabel } from "./womb";

const { fontFamily } = loadFont("normal", {
  weights: ["700", "900"],
  subsets: ["arabic"],
});
const GOLD = "#ffcd6e";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// A vertical 1080×1920 Short cut from the episode's own timeline: same shots, same voice, same music.
export type ShortProps = {
  data: StoryData; // the episode's data (episode.json → data)
  from: number; // start second in the episode
  to: number; // end second in the episode
  hook: string; // big line on top for the first seconds (≤ ~15 letters reads best)
  hookTo?: number; // seconds the hook stays (default 2.5)
  cta?: string; // end card line (default: the full episode is on the channel)
  focus?: number; // which part of the wide picture stays in view: 0 = right edge, 0.5 = middle, 1 = left edge
};

const shortCards = [
  "miracle",
  "fact",
  "myth",
  "timeline",
  "stat",
  "keyword",
  "quote",
];

export const shortSeconds = (p: Pick<ShortProps, "from" | "to">) =>
  Math.max(1, p.to - p.from);

// Up to three words at a time, current word in gold.
function BigWords({ data, from }: { data: StoryData; from: number }) {
  const f = useCurrentFrame();
  const t = from + f / FPS;
  const c = data.captions?.find((x) => t >= x.from && t < x.to);
  if (!c) return null;
  let cur = c.words.findIndex(
    (w, i) => t >= w.t && (i + 1 === c.words.length || t < c.words[i + 1].t),
  );
  if (cur < 0) cur = 0;
  const start = Math.floor(cur / 3) * 3;
  const words = c.words.slice(start, start + 3);
  return (
    <div
      style={{
        position: "absolute",
        top: 1180,
        left: 60,
        right: 60,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: 22,
        direction: "rtl",
      }}
    >
      {words.map((w, i) => {
        const on = start + i === cur;
        return (
          <span
            key={start + i}
            style={{
              display: "inline-block",
              fontSize: 92,
              fontWeight: 900,
              color: on ? GOLD : "white",
              transform: `scale(${on ? 1.08 : 1})`,
              textShadow:
                "3px 0 0 #000, -3px 0 0 #000, 0 3px 0 #000, 0 -3px 0 #000, 0 8px 24px #000",
            }}
          >
            {w.w}
          </span>
        );
      })}
    </div>
  );
}

export function StudioShort({
  data,
  from,
  to,
  hook,
  hookTo = 2.5,
  cta,
  focus = 0.5,
}: ShortProps) {
  const f = useCurrentFrame();
  const { durationInFrames, width, height } = useVideoConfig();
  const shift = -Math.round(from * FPS);
  const scale = height / 1080;
  const left = -(1920 * scale - width) * (1 - focus);
  const total = durationInFrames;
  const hookIn = spring({ frame: f, fps: FPS, config: { damping: 13 } });
  const hookOut = interpolate(
    f,
    [hookTo * FPS - 8, hookTo * FPS],
    [1, 0],
    clamp,
  );
  const ctaFrom = total - 3 * FPS;
  const ctaIn = spring({
    frame: f - ctaFrom,
    fps: FPS,
    config: { damping: 14 },
  });
  const now = from + f / FPS;
  const shot = data.scenes.find((s) => now >= s.from && now < s.to);
  const label = !shot
    ? null
    : "footage" in shot
      ? footageLabel(shot)
      : "three" in shot
        ? wombLabel(shot)
        : null;
  const fade = interpolate(f, [0, 8, total - 12, total], [0, 1, 1, 0], clamp);
  const vol = (base: number) => (fr: number) =>
    base *
    interpolate(fr + shift, [0, 10, total - 15, total], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill
      style={{
        background: "black",
        fontFamily,
        direction: "rtl",
        opacity: fade,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left,
          width: 1920,
          height: 1080,
          transformOrigin: "0 0",
          transform: `scale(${scale})`,
        }}
      >
        <Sequence from={shift} layout="none">
          <AbsoluteFill>
            <HideLabels.Provider value={true}>
              <SceneLayer data={data} />
            </HideLabels.Provider>
          </AbsoluteFill>
        </Sequence>
      </div>
      {/* cards from the episode (miracle, fact, myth, timeline, stat, keyword) shown big in the middle */}
      <div
        style={{
          position: "absolute",
          top: (height - 1080 * 0.78) / 2 - 120,
          left: (width - 1920 * 0.78) / 2,
          width: 1920,
          height: 1080,
          transformOrigin: "0 0",
          transform: "scale(0.78)",
        }}
      >
        <Sequence from={shift} layout="none">
          {data.overlays
            .filter(
              (o) => shortCards.includes(o.kind) && o.to > from && o.from < to,
            )
            .map((o, i) => (
              <Sequence
                key={i}
                from={Math.round(o.from * FPS)}
                durationInFrames={Math.round((o.to - o.from) * FPS)}
              >
                <OverlayView o={o} />
              </Sequence>
            ))}
        </Sequence>
      </div>
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(0deg, #000a 0%, transparent 35%, transparent 75%, #0008 100%)",
        }}
      />
      {/* progress bar + brand */}
      <div
        style={{
          position: "absolute",
          top: 40,
          left: 50,
          right: 50,
          height: 8,
          background: "#ffffff30",
          borderRadius: 4,
        }}
      >
        <div
          style={{
            position: "absolute",
            right: 0,
            height: 8,
            borderRadius: 4,
            width: `${(f / total) * 100}%`,
            background: GOLD,
          }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          top: 70,
          right: 56,
          fontSize: 36,
          fontWeight: 700,
          color: "#ffffffd8",
        }}
      >
        {data.brand}
      </div>
      {label && (
        <div
          style={{
            position: "absolute",
            top: 120,
            right: 56,
            fontSize: 30,
            color: "#fff7e2",
            background: "#091424bf",
            padding: "6px 18px",
            borderRight: "4px solid #ffcb71",
          }}
        >
          {label}
        </div>
      )}
      {f < hookTo * FPS && (
        <div
          style={{
            position: "absolute",
            top: 300,
            left: 50,
            right: 50,
            textAlign: "center",
            opacity: hookOut,
            transform: `scale(${0.7 + 0.3 * hookIn})`,
          }}
        >
          <span
            style={{
              display: "inline-block",
              fontSize: hook.length > 16 ? 96 : 120,
              fontWeight: 900,
              lineHeight: 1.25,
              color: "#111",
              background: GOLD,
              padding: "10px 36px",
              borderRadius: 26,
              boxShadow: "0 20px 60px #000c",
            }}
          >
            {hook}
          </span>
        </div>
      )}
      {f < ctaFrom &&
        !data.overlays.some(
          (o) => shortCards.includes(o.kind) && now >= o.from && now < o.to,
        ) && <BigWords data={data} from={from} />}
      {f >= ctaFrom && (
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            background: `rgba(0,0,0,${0.6 * ctaIn})`,
          }}
        >
          <div
            style={{
              fontSize: 80,
              fontWeight: 900,
              color: "white",
              textAlign: "center",
              lineHeight: 1.35,
              padding: "0 70px",
              opacity: ctaIn,
              transform: `translateY(${(1 - ctaIn) * 40}px)`,
            }}
          >
            {cta ?? "الحلقة كاملة على القناة"}
          </div>
          <div
            style={{
              marginTop: 50,
              fontSize: 64,
              fontWeight: 900,
              color: "white",
              background: "#e62117",
              padding: "18px 70px",
              borderRadius: 60,
              opacity: ctaIn,
              transform: `scale(${1 + 0.05 * Math.sin(f / 4)})`,
              boxShadow: "0 0 40px #e6211788",
            }}
          >
            اشترك ▶
          </div>
        </AbsoluteFill>
      )}
      {/* the episode's own voice and music, from the same second */}
      <Sequence from={shift} layout="none">
        {data.audio && <Audio src={staticFile(data.audio)} volume={vol(1)} />}
        {data.music && (
          <Audio
            src={staticFile(data.music)}
            volume={vol(data.musicVolume ?? 0.09)}
          />
        )}
      </Sequence>
    </AbsoluteFill>
  );
}
