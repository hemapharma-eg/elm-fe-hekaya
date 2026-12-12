import React from 'react';
import {
  registerRoot,
  Composition,
  AbsoluteFill,
  Freeze,
  Sequence,
  useCurrentFrame,
  Img,
  OffthreadVideo,
  staticFile,
  Audio,
} from 'remotion';
import { loadFont } from '@remotion/google-fonts/Cairo';
import { ThreeStage } from './ThreeStage';
import { Definitions, CupAir, Exchange, Circulation, Power } from './Illustrations';
import { each, ease, sin, cos, dot } from '../draw';
import captions from '../../../public/pilot/captions.json';

const { fontFamily } = loadFont('normal', { weights: ['400', '700', '900'], subsets: ['arabic'] });
const fps = 30,
  duration = 87;
const gold = '#ffd28a',
  cream = '#fff5df';
const cuts = [
  [0, 'cup', 'رحلة نَفَس واحد'],
  [5.25, 'atom', 'الأكسجين', 'O₂'],
  [13.3, 'lungs', 'الشهيق'],
  [20.34, 'tree', 'الشُّعَب الهوائية'],
  [25.68, 'sacs', 'الحويصلات', 'الهوائية'],
  [31.54, 'wall'],
  [42.38, 'protein', 'الهيموغلوبين'],
  [49.05, 'heart'],
  [55.04, 'flow'],
  [61.0, 'blood'],
  [62.72, 'release'],
  [69.0, 'power'],
  [72.13, 'muscle'],
  [74.68, 'lift'],
  [82.67, 'elbow'],
  [85.18, 'end'],
];
const three = ['cup', 'atom', 'tree', 'sacs', 'protein', 'muscle'];
const clips = {
  lungs: ['models/lungs', 2.33],
  flow: ['models/flow', 6],
  blood: ['models/blood', 2.1],
  elbow: ['models/elbow', 4],
  lift: ['pilot/lift', 8],
};
const at = (s) => Math.round(s * fps);
const canvas = { width: '100%', height: '100%', position: 'absolute', inset: 0 };
function Label({ kind, title, sub, t }) {
  const intro = kind === 'cup';
  const right = kind === 'tree' ? 104 : 125;
  return (
    <div
      dir="rtl"
      style={{
        position: 'absolute',
        right,
        top: intro ? 358 : kind === 'tree' ? 285 : 356,
        opacity: ease(t, 0.035, 0.21) * (1 - ease(t, 0.85, 1)),
        transform: 'translateY(' + (1 - ease(t, 0.04, 0.26)) * 18 + 'px)',
        textShadow: '0 4px 24px #00131c99',
        color: cream,
      }}
    >
      <div style={{ width: 84 * ease(t, 0, 0.29), height: 4, marginBottom: 15, background: gold }} />
      <div style={{ fontSize: intro ? 90 : kind === 'tree' ? 47 : 60, fontWeight: 900, lineHeight: 1.45 }}>
        {title}
      </div>
      {sub && (
        <div style={{ fontSize: kind === 'atom' ? 90 : 51, color: gold, fontWeight: 700, lineHeight: 1.4 }}>
          {sub}
        </div>
      )}
    </div>
  );
}
function Scene({ kind, title, sub, frames, proof }) {
  const f = useCurrentFrame(),
    t = Math.min(1, f / (proof ? 18 : frames));
  const isCup = kind === 'cup',
    clip = clips[kind],
    end = kind === 'end';
  return (
    <AbsoluteFill
      style={{
        opacity: proof ? 1 : ease(f, 0, 8),
        background: 'radial-gradient(ellipse at 43% 41%,#164654,#091f31 58%,#030f1c)',
      }}
    >
      {isCup && (
        <>
          <Img src={staticFile('pilot/dawn.png')} style={canvas} />
          <div
            style={{
              ...canvas,
              background:
                'radial-gradient(ellipse 14% 4.3% at 35% 70.5%,#170500e0,transparent),linear-gradient(90deg,transparent 35%,#060e0eb5)',
            }}
          />
        </>
      )}
      {clip && (
        <Freeze frame={Math.min(frames - 1, proof ? Math.floor(t * frames) : f)}>
          <OffthreadVideo
            muted
            style={kind === 'lungs' ? { ...canvas, top: '-6%', height: '100%' } : canvas}
            src={staticFile(clip[0] + '.mp4')}
            playbackRate={(clip[1] * fps) / frames}
          />
        </Freeze>
      )}
      {!clip && !isCup && (
        <svg viewBox="0 0 960 540" style={canvas}>
          {each(73, (i) =>
            dot(
              480 + 467 * sin(i * 12 + 0.09 * t),
              255 + 284 * cos(i * 13 + t * 0.08),
              0.42 + (i % 4) * 0.29,
              '#9ceade45',
            ),
          )}
        </svg>
      )}
      {three.includes(kind) && <ThreeStage kind={kind} t={t} />}
      <svg viewBox="0 0 960 540" style={canvas}>
        <Definitions />
        {isCup && <CupAir t={t} />}
        {kind === 'wall' && <Exchange t={t} />}
        {kind === 'release' && <Exchange t={t} exit />}
        {kind === 'heart' && <Circulation t={t} />}
        {kind === 'power' && <Power t={t} />}
      </svg>
      {title && <Label {...{ kind, title, sub, t }} />}
      {end && (
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', color: cream }}>
          <div style={{ fontSize: 88, fontWeight: 900 }}>العلم في حكاية</div>
          <div style={{ background: gold, height: 4, width: 340 * ease(t, 0, 0.48) }} />
          <div style={{ fontSize: 33, color: gold, marginTop: 27 }}>رحلة نَفَس واحد</div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
}
function Pilot({ proof = false }) {
  const frame = useCurrentFrame(),
    s = frame / fps;
  const times = proof ? cuts.map((_, i) => i * 18) : cuts.map((c) => at(c[0]));
  const ix = times.findLastIndex((v) => frame >= v);
  const [start, kind] = cuts[ix];
  const sec = proof ? start + ((frame % 18) / 18) * ((cuts[ix + 1]?.[0] ?? duration) - start) : s;
  const caption = captions.filter(([a]) => sec >= a).at(-1);
  const label = kind === 'lift' ? 'إعادة تمثيل' : kind === 'cup' ? 'مشهد مُولّد' : 'تصوير توضيحي';
  return (
    <AbsoluteFill style={{ background: '#050f19', fontFamily }}>
      {!proof && <Audio src={staticFile('pilot/mix.wav')} />}
      <AbsoluteFill style={{ opacity: proof ? 1 : 1 - ease(s, 86.51, 86.99) }}>
        {cuts.map(([start, kind, title, sub], i) => {
          const frames = at(cuts[i + 1]?.[0] ?? duration) - at(start);
          const span = proof ? 18 : frames;
          return (
            <Sequence key={kind} from={times[i]} durationInFrames={span + (proof ? 0 : 9)}>
              <Scene kind={kind} title={title} sub={sub} frames={frames} proof={proof} />
            </Sequence>
          );
        })}
        <AbsoluteFill
          style={{ background: 'linear-gradient(#0006,transparent 20%,transparent 68%,#0008 89%,#000b)' }}
        />
        {kind !== 'end' && (
          <>
            <div
              style={{
                position: 'absolute',
                right: 87,
                top: 50,
                fontWeight: 700,
                color: cream,
                fontSize: 32,
                borderRight: '4px solid ' + gold,
                paddingRight: 19,
              }}
            >
              العلم في حكاية
            </div>
            <div
              style={{
                position: 'absolute',
                left: 86,
                top: 56,
                fontWeight: 400,
                color: '#fff7e6ed',
                background: '#07132380',
                borderRadius: 6,
                padding: '2px 15px',
                fontSize: 26,
              }}
            >
              {label}
            </div>
          </>
        )}
        {caption?.[1] && (
          <div
            dir="rtl"
            style={{
              position: 'absolute',
              bottom: 73,
              left: 0,
              width: '100%',
              textAlign: 'center',
              fontSize: 48,
              fontWeight: 700,
              lineHeight: 1.58,
              color: 'white',
              textShadow: '0 2px 9px #000,0 0 20px #000a',
            }}
          >
            <span style={{ backgroundColor: '#020e18a6', borderRadius: 14, padding: '2px 30px 9px' }}>
              {caption[1]}
            </span>
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
}
const format = { fps, width: 1920, height: 1080 };
registerRoot(() => (
  <>
    <Composition
      {...format}
      id="Breath"
      component={Pilot}
      durationInFrames={duration * fps}
      defaultProps={{ proof: false }}
    />
    <Composition
      {...format}
      id="Proof"
      component={Pilot}
      durationInFrames={cuts.length * 18}
      defaultProps={{ proof: true }}
    />
  </>
));
