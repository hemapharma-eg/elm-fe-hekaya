import React from 'react';
import {DocumentaryClip, type Footage} from './library/Documentary';
import {Motion} from './library/Motion';
import type {Asset} from './library/assets';
import type {AnimatedScene} from './library/groups';
import {WombShot, type ThreeScene} from './library/womb';
import {Dive, type DiveScene} from './library/dive';
import {Globe, type GlobeScene} from './library/globe';
import {Timeline, Myth, type TimelineOverlay, type MythOverlay} from './library/overlays';
import {finishOf, punchOf, ShotCamera, Graded, FilmFinish, type Finish, type Punch} from './library/finish';
import {
  AbsoluteFill, Audio, Img, interpolate, random, Sequence, spring, Loop,
  staticFile, useCurrentFrame, useVideoConfig, Easing, delayRender, continueRender,
} from 'remotion';
import {countries} from './mapdata';
import {loadFont} from '@remotion/google-fonts/Cairo';

const {fontFamily} = loadFont('normal', {weights: ['400', '700', '900'], subsets: ['arabic']});

export const FPS = 25;
const GOLD = '#ffcd6e';
const BLUE = '#6fb6ff';
const ar = (s: string | number) => String(s).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// ---------------------------------------------------------------- story data
export type Scene = {img: string; from: number; to: number; move: 'in' | 'out' | 'left' | 'right' | 'up'; look?: 'archive' | 'mg-rod' | 'mg-paths' | 'mg-papyrus' | 'mg-mirror' | 'mg-pills' | 'mg-heart' | 'mg-split' | 'mg-sleep' | 'mg-cycles' | 'mg-verse'; credit?: string; title?: string; rows?: {y0: number; y1: number; at: number}[]; flat?: boolean; color?: boolean; split?: number};   // split: seconds before the 2nd phase of a motion graphic   // color: keep a diagram's real colours in the archive frame
export type Caption = {from: number; to: number; words: {t: number; w: string}[]};
export type MapPoint = {lon: number; lat: number; name: string; at: number; home?: boolean; below?: boolean};
export type Overlay =
  | {kind: 'stat'; from: number; to: number; value: number; pre?: string; post?: string; label: string}
  | {kind: 'chip'; from: number; to: number; text: string; small?: string}
  | {kind: 'quote'; from: number; to: number; text: string}
  | {kind: 'keyword'; from: number; to: number; text: string; sub?: string}
  | {kind: 'list'; from: number; to: number; title?: string; items: {at: number; text: string}[]}
  | {kind: 'compare'; from: number; to: number; right: [string, string]; left: [string, string]; leftAt: number}
  | {kind: 'question'; from: number; to: number; text: string}
  | {kind: 'chapter'; from: number; to: number; num: number; title: string}
  | {kind: 'map'; from: number; to: number; title?: string; points: MapPoint[]; route?: boolean}
  | {kind: 'fact'; from: number; to: number; text: string; title?: string}
  | {kind: 'quiz'; from: number; to: number; question: string; choices: string[]; answer: number; revealAt: number; label?: string; hint?: string}
  | TimelineOverlay   // 'Quran then, science now' line of years
  | MythOverlay       // old belief crossed out, true science appears
  | {kind: 'miracle'; from: number; to: number; n: number; total: number; title?: string};   // big 'المعجزة رقم N' card + small 'N من total' counter that stays in the corner

export type StoryData = {
  audio: string; duration: number; brand: string; chapter: string; chapters?: {at: number; title: string}[]; scenes: (Scene | AnimatedScene | Footage | ThreeScene | DiveScene | GlobeScene)[]; cinematic?: boolean; overlays: Overlay[];
  captions?: Caption[];   // word-by-word subtitles (tools/build_captions.py)
  depth?: string;         // folder of depth maps -> 3D parallax pictures (tools/make_depth.py), e.g. 'ep03/depth'
  music?: string;         // music bed file, e.g. 'sfx/music_dark.m4a'
  musicVolume?: number;   // default 0.09
  sfx?: boolean;          // automatic sound effects (whoosh, boom, hit, tick, riser)
  quiet?: [number, number][];   // seconds with no music (e.g. Quran recitation)
  finish?: boolean | Finish;    // one cinema look for every shot: colour style, dark corners, grain, slow push-in
  punch?: boolean | Punch;      // in the first minute, long shots get a new framing every ~3 s (punch-in zoom)
};

// ---------------------------------------------------------------- picture with slow cinematic camera move (+ 3D depth, + archive photo look)
const usePreload = (urls: string[]) => {
  const [h] = React.useState(() => delayRender('preload ' + urls.join(',')));
  React.useEffect(() => {
    Promise.all(urls.map((u) => new Promise<void>((ok) => { const i = new Image(); i.onload = () => i.decode().then(() => ok(), () => ok()); i.onerror = () => ok(); i.src = u; })))
      .then(() => continueRender(h));
  }, []);
};

const DepthPicture: React.FC<{src: string; depth: string; amount: number; id: string}> = ({src, depth, amount, id}) => {
  usePreload([src, depth]);
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feImage href={depth} x="0" y="0" width="1920" height="1080" preserveAspectRatio="xMidYMid slice" result="d" />
        <feDisplacementMap in="SourceGraphic" in2="d" scale={amount} xChannelSelector="R" yChannelSelector="A" />
      </filter>
      <image href={src} x="0" y="0" width="1920" height="1080" preserveAspectRatio="xMidYMid slice" filter={`url(#${id})`} />
    </svg>
  );
};

// ---------------------------------------------------------------- motion graphic: the rod's path through the skull (Ep 03, used when Gemini can't draw a scene)
// medical-scan look in the channel colours; skull model = public/ep03/archive/lateral_holo.png (600x600 space)
const RodScan: React.FC<{scene: Scene}> = ({scene}) => {
  usePreload([staticFile('ep03/archive/lateral_holo.png')]);
  const f = useCurrentFrame(); const t = f / FPS; const dur = scene.to - scene.from;
  const ease = (a: number, b: number) => Easing.inOut(Easing.cubic)(interpolate(t, [a, b], [0, 1], clamp));
  const zoom = 1.0 + 0.06 * (t / dur);
  const enter = ease(0.4, 2.6);                       // rod slides up from under the cheek to its exit point
  const A = {x: 196, y: 640}, B = {x: 150, y: -40};   // rod axis (bottom -> top), past both ends of the skull
  const len = Math.hypot(B.x - A.x, B.y - A.y), ux = (B.x - A.x) / len, uy = (B.y - A.y) / len;
  const L = 330;                                      // rod length in this drawing (~1.1 m to scale with the head)
  const travel = (len + L + 260) * enter;                  // goes all the way through and out of the top
  const tip = {x: A.x + ux * travel, y: A.y + uy * travel};
  const tail = {x: tip.x - ux * L, y: tip.y - uy * L};
  const trail = Math.min(1, ((len + L + 260) * enter) / len);
  const lobe = 0.55 + 0.45 * Math.sin(Math.max(0, t - 2.6) * 4) * ease(2.6, 3.2);
  const arc = ease(2.6, 5.4), lab1 = ease(3.0, 3.6), lab2 = ease(1.0, 1.6), lab3 = ease(5.2, 5.8);
  const scan = ((t * 0.45) % 1) * 600;
  const label = (x: number, y: number, o: number, big: string, small: string, c: string) => (
    <g opacity={o} transform={`translate(${x},${y + (1 - o) * 10})`}>
      <rect x={-6} y={-30} width={190} height={58} rx={10} fill="#05080fd0" stroke={c} strokeWidth={1.2} />
      <text x={86} y={-6} textAnchor="middle" fontSize={20} fontWeight={900} fill={c} style={{fontFamily}}>{big}</text>
      <text x={86} y={18} textAnchor="middle" fontSize={14} fill="#cfd8ea" style={{fontFamily}}>{small}</text>
    </g>
  );
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 45% 50%, #0f2238 0%, #050b14 70%)', opacity: interpolate(t, [0, 0.4], [0, 1], clamp)}}>
      <svg viewBox="-330 0 1260 709" width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <defs>
          <linearGradient id="rodg" gradientUnits="userSpaceOnUse" x1="130" y1="0" x2="222" y2="0"><stop offset="0" stopColor="#6b5a3a" /><stop offset=".45" stopColor="#ffe3a3" /><stop offset="1" stopColor="#7a6440" /></linearGradient>
          <filter id="gl"><feGaussianBlur stdDeviation="6" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0V30" fill="none" stroke="#6fb6ff14" strokeWidth="1" /></pattern>
        </defs>
        <rect x={-330} y={0} width={1260} height={709} fill="url(#grid)" />
        <g transform={`translate(300 354) scale(${zoom}) translate(-300 -300)`}>
          <circle cx={300} cy={300} r={290} fill="none" stroke="#6fb6ff22" strokeDasharray="4 10" />
          <image href={staticFile('ep03/archive/lateral_holo.png')} x={0} y={0} width={600} height={600} />
          <ellipse cx={240} cy={150} rx={150} ry={95} fill="#ff9a28" opacity={0.18 * lobe} filter="url(#gl)" />
          <rect x={0} y={scan} width={600} height={3} fill="#6fb6ff" opacity={0.25} />
          {/* glowing path the rod leaves behind */}
          <line x1={A.x} y1={A.y} x2={A.x + ux * len * trail} y2={A.y + uy * len * trail} stroke={GOLD} strokeWidth={70} opacity={0.22} filter="url(#gl)" />
          <line x1={A.x} y1={A.y} x2={A.x + ux * len * trail} y2={A.y + uy * len * trail} stroke={GOLD} strokeWidth={4} opacity={0.9} strokeDasharray="14 10" />
          {/* the rod itself */}
          <line x1={tail.x} y1={tail.y} x2={tip.x} y2={tip.y} stroke="url(#rodg)" strokeWidth={92} strokeLinecap="round" />
          <line x1={tail.x} y1={tail.y} x2={tip.x} y2={tip.y} stroke={GOLD} strokeWidth={96} strokeLinecap="round" opacity={0.2} filter="url(#gl)" />
          {/* flight: the rod lands ~25 m away */}
          <path d="M150 -10 Q 520 -160 880 520" fill="none" stroke={GOLD} strokeWidth={3} pathLength={1} opacity={arc > 0 ? 1 : 0} style={{strokeDasharray: `${arc} 1`}} />
          <circle cx={880} cy={520} r={9 * lab3} fill={GOLD} filter="url(#gl)" />
        </g>
        {label(-250, 470, lab2, 'العمود: ١١٠ سم', 'ووزنه حوالي ٦ كيلو', GOLD)}
        {label(560, 120, lab1, 'الفص الجبهي', 'ورا الجبهة بالظبط', '#ffb36b')}
        {label(690, 470, lab3, '٢٥ متر', 'المسافة اللي طار فيها', GOLD)}
        <text x={-310} y={698} fontSize={11} fill="#ffffff55" style={{fontFamily: 'sans-serif'}}>{scene.credit}</text>
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- motion graphic: the two face routes (Ep 04 Capgras). First half: both routes work ("دي أمي").
// Second half: the feeling route breaks ("دي واحدة شبهها!"). Flow goes right -> left (Arabic reading direction).
const PathsMG: React.FC<{scene: Scene}> = ({scene}) => {
  const f = useCurrentFrame(); const t = f / FPS; const D = scene.to - scene.from;
  const e = (a: number, b: number) => Easing.inOut(Easing.cubic)(interpolate(t, [a, b], [0, 1], clamp));
  const brk = D * 0.5;                                   // moment the feeling route breaks
  const eye = e(0.2, 0.8), top = e(0.8, 2.0), bot = e(1.6, 2.8), res = e(2.8, 3.4);
  const broken = e(brk, brk + 0.6), res2 = e(brk + 1.0, brk + 1.6);
  const flick = t > brk && t < brk + 0.8 ? (Math.sin(t * 60) > 0 ? 1 : 0.2) : 1;
  const EYE = {x: 1560, y: 540}, TOP = {x: 960, y: 300}, BOT = {x: 960, y: 780}, RES = {x: 360, y: 540};
  const curve = (a: {x: number; y: number}, b: {x: number; y: number}) => `M${a.x},${a.y} C${(a.x + b.x) / 2},${a.y} ${(a.x + b.x) / 2},${b.y} ${b.x},${b.y}`;
  const bez = (a: {x: number; y: number}, b: {x: number; y: number}, u: number) => {
    const mx = (a.x + b.x) / 2, v = 1 - u;
    return {x: v * v * v * a.x + 3 * v * v * u * mx + 3 * v * u * u * mx + u * u * u * b.x, y: v * v * v * a.y + 3 * v * v * u * a.y + 3 * v * u * u * b.y + u * u * u * b.y};
  };
  const pulse = (a: {x: number; y: number}, b: {x: number; y: number}, prog: number, c: string, n: number, key: string) => (
    <g key={key}>
      <path d={curve(a, b)} fill="none" stroke={c} strokeWidth={6} pathLength={1} style={{strokeDasharray: `${prog} 1`}} opacity={0.9} filter="url(#pg)" />
      {prog >= 1 && new Array(n).fill(0).map((_, i) => {
        const q = bez(a, b, (t * 0.5 + i / n) % 1);
        return <circle key={i} cx={q.x} cy={q.y} r={8} fill="white" filter="url(#pg)" />;
      })}
    </g>
  );
  const node = (p: {x: number; y: number}, o: number, title: string, sub: string, c: string, dim = 0, icon: 'face' | 'heart' = 'face') => (
    <g opacity={o * (1 - 0.65 * dim)} transform={`translate(${p.x},${p.y}) scale(${0.85 + 0.15 * o})`}>
      <circle r={86} fill="#05080f" stroke={c} strokeWidth={5} filter="url(#pg)" />
      <circle r={86 + 18 * Math.sin(t * 3) * o} fill="none" stroke={c} strokeOpacity={0.25} strokeWidth={2} />
      {icon === 'face'
        ? <g stroke={c} strokeWidth={5} fill="none" strokeLinecap="round"><circle r={36} /><circle cx={-13} cy={-8} r={3} fill={c} /><circle cx={13} cy={-8} r={3} fill={c} /><path d="M-15,12 Q0,26 15,12" /></g>
        : <path d="M0,30 C-50,-5 -30,-45 0,-20 C30,-45 50,-5 0,30Z" fill={c} opacity={0.9} />}
      <text y={-118} textAnchor="middle" fontSize={44} fontWeight={900} fill="white" style={{fontFamily}}>{title}</text>
      <text y={-72} textAnchor="middle" fontSize={28} fill="#cfd8ea" style={{fontFamily}}>{sub}</text>
    </g>
  );
  const red = '#ff5a5a';
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, #0f2238 0%, #050b14 75%)'}}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <defs>
          <filter id="pg"><feGaussianBlur stdDeviation="5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          <pattern id="pgrid" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M48 0H0V48" fill="none" stroke="#6fb6ff12" strokeWidth="1" /></pattern>
        </defs>
        <rect width={1920} height={1080} fill="url(#pgrid)" />
        {pulse(EYE, TOP, top, BLUE, 3, 'a')}
        <g opacity={flick * (1 - 0.8 * broken)}>{pulse(EYE, BOT, bot, '#ffb36b', 3, 'b')}</g>
        {pulse(TOP, RES, res, BLUE, 2, 'c')}
        <g opacity={1 - broken}>{pulse(BOT, RES, res, '#ffb36b', 2, 'd')}</g>
        {/* the break */}
        <g opacity={broken} transform={`translate(1260,${(EYE.y + BOT.y) / 2 + 40}) scale(${0.6 + 0.4 * broken})`}>
          <circle r={46} fill="#2a0b0b" stroke={red} strokeWidth={5} filter="url(#pg)" />
          <path d="M-20,-20 L20,20 M20,-20 L-20,20" stroke={red} strokeWidth={9} strokeLinecap="round" />
        </g>
        {/* eye */}
        <g opacity={eye} transform={`translate(${EYE.x},${EYE.y})`}>
          <path d="M-90,0 Q0,-70 90,0 Q0,70 -90,0Z" fill="#05080f" stroke="white" strokeWidth={5} filter="url(#pg)" />
          <circle r={30} fill={BLUE} /><circle r={13} fill="#05080f" />
          <text y={110} textAnchor="middle" fontSize={40} fontWeight={900} fill="white" style={{fontFamily}}>عينك شافت وش</text>
        </g>
        {node(TOP, top, 'التعرف على الوش', 'الوش ده أعرفه', BLUE)}
        {node(BOT, bot, 'اللوزة', 'الإحساس الدافي', '#ffb36b', broken, 'heart')}
        {/* result: normal -> capgras */}
        <g transform={`translate(${RES.x},${RES.y})`}>
          <g opacity={res * (1 - res2)}>
            <circle r={125} fill="#05080f" stroke={GOLD} strokeWidth={6} filter="url(#pg)" />
            <text y={20} textAnchor="middle" fontSize={54} fontWeight={900} fill={GOLD} style={{fontFamily}}>دي أمي</text>
          </g>
          <g opacity={res2} transform={`scale(${0.9 + 0.1 * res2})`}>
            <circle r={125} fill="#1a0707" stroke={red} strokeWidth={6} filter="url(#pg)" />
            <text y={-6} textAnchor="middle" fontSize={38} fontWeight={900} fill="white" style={{fontFamily}}>دي واحدة</text>
            <text y={42} textAnchor="middle" fontSize={38} fontWeight={900} fill={red} style={{fontFamily}}>شبهها!</text>
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- motion graphic: the real papyrus, red ink glowing (Ep 05). Camera drifts over the sheet;
// at 30% the red headings light up with a label, at 65% a second label. Base photo + red-ink layer from public/ep05/archive.
const PapyrusMG: React.FC<{scene: Scene}> = ({scene}) => {
  usePreload([staticFile('ep05/archive/papyrus_base.jpg'), staticFile('ep05/archive/papyrus_red.png')]);
  const f = useCurrentFrame(); const t = f / FPS; const D = scene.to - scene.from;
  const e = (a: number, b: number) => Easing.inOut(Easing.cubic)(interpolate(t, [a, b], [0, 1], clamp));
  const cam = Easing.inOut(Easing.sin)(interpolate(t, [0, D], [0, 1], clamp));
  const s = 1.15 + 0.35 * cam, x = 6 - 14 * cam, y = 4 - 8 * cam;
  const glow = e(D * 0.3, D * 0.3 + 1.2) * (0.75 + 0.25 * Math.sin(t * 4));
  const l1 = e(D * 0.3 + 0.4, D * 0.3 + 1.0), l2 = e(D * 0.65, D * 0.65 + 0.6);
  const lab = (o: number, big: string, small: string, top: number) => (
    <div style={{position: 'absolute', right: 110, top, opacity: o, transform: `translateX(${(1 - o) * 60}px)`, ...panel, padding: '18px 34px', borderRight: `6px solid ${GOLD}`}}>
      <div style={{fontSize: 30, color: '#cfd8ea'}}>{small}</div>
      <div style={{fontSize: 56, fontWeight: 900, color: GOLD}}>{big}</div>
    </div>
  );
  const img: React.CSSProperties = {position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'};
  return (
    <AbsoluteFill style={{background: '#120c06'}}>
      <AbsoluteFill style={{transform: `scale(${s}) translate(${x}%, ${y}%)`}}>
        <Img src={staticFile('ep05/archive/papyrus_base.jpg')} style={{...img, filter: `brightness(${1 - 0.3 * glow}) saturate(0.85)`}} />
        <Img src={staticFile('ep05/archive/papyrus_red.png')} style={{...img, opacity: glow, filter: 'drop-shadow(0 0 2px #ffb070) drop-shadow(0 0 5px #ff7a2c80)'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 40%, #000000b0 100%)'}} />
      {lab(l1, 'الحبر الأحمر', 'عنوان كل حالة', 150)}
      {lab(l2, '٤٨ حالة', 'من الراس للعمود الفقري', 400)}
      <div style={{position: 'absolute', bottom: 40, left: 60, fontSize: 18, color: '#ffffff70', direction: 'ltr', fontFamily: 'sans-serif'}}>{scene.credit}</div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- motion graphic: a mushaf verse (Ep 12 on). The real page crop sits in a gold frame;
// each line (rows: y0/y1 as 0–1 of the picture height, at = second it starts being recited) lights up in turn, the others dim.
const VerseMG: React.FC<{scene: Scene}> = ({scene}) => {
  usePreload([staticFile(scene.img)]);
  const f = useCurrentFrame(); const t = f / FPS; const D = scene.to - scene.from;
  const rows = scene.rows ?? [];
  const cur = rows.reduce((k, r, i) => (t + scene.from >= r.at ? i : k), -1);
  const inn = Easing.out(Easing.cubic)(interpolate(t, [0, 1.2], [0, 1], clamp));
  const cam = 1.02 + 0.03 * interpolate(t, [0, D], [0, 1], clamp);
  const W = 1500, H = W * 660 / 1275;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, #1d2a3f 0%, #0a0f18 75%)', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{position: 'absolute', top: 70, width: '100%', textAlign: 'center', fontFamily, direction: 'rtl', opacity: inn}}>
        <div style={{fontSize: 54, fontWeight: 900, color: GOLD, textShadow: '0 4px 18px #000'}}>{scene.title}</div>
      </div>
      <div style={{position: 'relative', width: W, height: H, transform: `scale(${cam * (0.94 + 0.06 * inn)})`, opacity: inn, marginTop: 40,
        border: `5px solid ${GOLD}`, borderRadius: 18, boxShadow: `0 0 60px #ffcd6e40, 0 20px 60px #000`, overflow: 'hidden', background: '#fffdf6'}}>
        <Img src={staticFile(scene.img)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
        {rows.map((r, i) => {
          const on = i === cur ? interpolate(t + scene.from, [r.at, r.at + 0.5], [0, 1], clamp) : 0;
          const past = cur > i;
          return (
            <React.Fragment key={i}>
              <div style={{position: 'absolute', left: 0, right: 0, top: r.y0 * H, height: (r.y1 - r.y0) * H, background: `rgba(255,205,110,${0.28 * on})`, mixBlendMode: 'multiply'}} />
              <div style={{position: 'absolute', left: 0, right: 0, top: r.y0 * H, height: (r.y1 - r.y0) * H, background: `rgba(255,253,246,${cur < 0 ? 0 : i === cur ? 0 : past ? 0.35 : 0.55})`}} />
            </React.Fragment>
          );
        })}
      </div>
      <div style={{position: 'absolute', bottom: 60, width: '100%', textAlign: 'center', fontFamily, direction: 'rtl', fontSize: 30, color: '#cfd8ea', opacity: inn}}>{scene.credit}</div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- motion graphic: Milner's mirror-drawing star (Ep 06 H.M.). Three "days"; each day the traced line
// gets steadier and the error bar shrinks, while a bubble says "first time I've seen this!".
const MirrorMG: React.FC<{scene: Scene}> = ({scene}) => {
  const f = useCurrentFrame(); const t = f / FPS; const D = scene.to - scene.from;
  const day = Math.min(2, Math.floor(t / (D / 3))); const tin = t - day * (D / 3), dd = D / 3;
  const e = (a: number, b: number, x = t) => Easing.inOut(Easing.cubic)(interpolate(x, [a, b], [0, 1], clamp));
  // five-point star around (1290,540)
  const C = {x: 1290, y: 520}, R1 = 300, R2 = 125;
  const pts = new Array(10).fill(0).map((_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R2 : R1; return {x: C.x + r * Math.cos(a), y: C.y + r * Math.sin(a)}; });
  const poly = (k: number) => pts.map((p) => ({x: C.x + (p.x - C.x) * k, y: C.y + (p.y - C.y) * k}));
  const path = (ps: {x: number; y: number}[]) => 'M' + ps.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join('L') + 'Z';
  const amp = [26, 12, 3][day];
  const prog = e(0.3, dd * 0.75, tin);
  const N = 400, trace: string[] = [];
  for (let i = 0; i <= N * prog; i++) {
    const u = i / N * 10, k = Math.floor(u) % 10, w = u - Math.floor(u);
    const a = pts[k], b = pts[(k + 1) % 10];
    const x = a.x + (b.x - a.x) * w, y = a.y + (b.y - a.y) * w;
    const nx = -(b.y - a.y), ny = b.x - a.x, L = Math.hypot(nx, ny) || 1;
    const n = amp * (Math.sin(i * 0.37 + day * 3) * 0.6 + Math.sin(i * 0.11 + 1.7) * 0.4);
    trace.push(`${(x + nx / L * n).toFixed(1)},${(y + ny / L * n).toFixed(1)}`);
  }
  const errs = [32, 14, 4], maxH = 420;
  const bubble = e(0.2, 0.7, tin) * (1 - e(dd * 0.55, dd * 0.7, tin));
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 60% 50%, #0f2238 0%, #050b14 75%)'}}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <defs><filter id="mg"><feGaussianBlur stdDeviation="4" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
        {/* star track (double outline like Milner's task) */}
        <path d={path(poly(1.12))} fill="none" stroke="#6fb6ff55" strokeWidth={4} />
        <path d={path(poly(0.88))} fill="none" stroke="#6fb6ff55" strokeWidth={4} />
        <polyline points={trace.join(' ')} fill="none" stroke={GOLD} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" filter="url(#mg)" />
        {/* mirror tag */}
        <g transform="translate(1290,940)"><rect x={-230} y={-34} width={460} height={64} rx={14} fill="#05080fd0" stroke="#ffffff30" />
          <text y={10} textAnchor="middle" fontSize={32} fill="#cfd8ea" style={{fontFamily}}>بيرسم وهو شايف إيده في مراية بس</text></g>
        {/* day label */}
        <text x={1290} y={110} textAnchor="middle" fontSize={64} fontWeight={900} fill="white" style={{fontFamily}}>{['اليوم الأول', 'اليوم التاني', 'اليوم التالت'][day]}</text>
        {/* error bars */}
        <text x={400} y={170} textAnchor="middle" fontSize={44} fontWeight={900} fill={GOLD} style={{fontFamily}}>عدد الأخطاء</text>
        {errs.map((v, i) => {
          const show = i < day ? 1 : i === day ? e(dd * 0.75, dd * 0.9, tin) : 0;
          const h = maxH * v / 32 * show, x = 520 - i * 150;
          return (
            <g key={i}>
              <rect x={x - 45} y={780 - h} width={90} height={h} rx={10} fill={i === 2 ? GOLD : BLUE} opacity={0.9} filter="url(#mg)" />
              <text x={x} y={830} textAnchor="middle" fontSize={32} fill="#cfd8ea" style={{fontFamily}}>{['يوم ١', 'يوم ٢', 'يوم ٣'][i]}</text>
              {show > 0.9 && <text x={x} y={760 - h} textAnchor="middle" fontSize={36} fontWeight={900} fill="white" style={{fontFamily}}>{ar(v)}</text>}
            </g>
          );
        })}
        <line x1={220} y1={780} x2={600} y2={780} stroke="#ffffff40" strokeWidth={3} />
        {/* bubble: he never remembers */}
        <g opacity={bubble} transform={`translate(400,930) scale(${0.9 + 0.1 * bubble})`}>
          <rect x={-250} y={-46} width={500} height={86} rx={40} fill="white" />
          <path d="M60,38 L90,72 L110,38Z" fill="white" />
          <text y={14} textAnchor="middle" fontSize={40} fontWeight={900} fill="#111" style={{fontFamily}}>أول مرة أشوف ده!</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- motion graphic: same sugar pill, different story (Ep 07 placebo). Three beats: colour, number, price,
// each with an "effect" bar; ends with a stamp "نفس الحباية!".
const PillsMG: React.FC<{scene: Scene}> = ({scene}) => {
  const f = useCurrentFrame(); const t = f / FPS; const D = scene.to - scene.from, b = D / 3;
  const beat = Math.min(2, Math.floor(t / b)), tin = t - beat * b;
  const e = (a0: number, a1: number, x = tin) => Easing.out(Easing.back(1.4))(interpolate(x, [a0, a1], [0, 1], clamp));
  const capsule = (x: number, y: number, col: string, sc: number, rot = -25) => (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${sc})`}>
      <rect x={-110} y={-42} width={220} height={84} rx={42} fill="#f4f1ea" />
      <path d="M0,-42 H68 A42,42 0 0 1 68,42 H0 Z" fill={col} />
      <rect x={-92} y={-30} width={150} height={14} rx={7} fill="#ffffff70" />
    </g>
  );
  const bar = (x: number, v: number, col: string, label: string) => (
    <g>
      <rect x={x - 160} y={830} width={320} height={26} rx={13} fill="#ffffff18" />
      <rect x={x + 160 - 320 * v} y={830} width={320 * v} height={26} rx={13} fill={col} style={{filter: `drop-shadow(0 0 10px ${col})`}} />
      <text x={x} y={900} textAnchor="middle" fontSize={34} fill="#cfd8ea" style={{fontFamily}}>{label}</text>
    </g>
  );
  const R = 1380, L = 540;                                  // right card first (Arabic reading order)
  const titles = ['لون مختلف… نفس السكر', 'عدد مختلف… نفس السكر', 'سعر مختلف… نفس السكر'];
  const p1 = e(0.2, 0.9), p2 = e(0.7, 1.4), bars = interpolate(tin, [1.2, 2.6], [0, 1], clamp);
  const stamp = beat === 2 ? e(b * 0.62, b * 0.62 + 0.5) : 0;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #0f2238 0%, #050b14 75%)'}}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <text x={960} y={150} textAnchor="middle" fontSize={64} fontWeight={900} fill="white" style={{fontFamily}}>{titles[beat]}</text>
        <line x1={960} y1={260} x2={960} y2={760} stroke="#ffffff20" strokeWidth={3} strokeDasharray="10 12" />
        {beat === 0 && <>
          <g opacity={p1}>{capsule(R, 480, '#3d8bff', p1)}</g>
          <g opacity={p2}>{capsule(L, 480, '#ff4d4d', p2)}</g>
          <text x={R} y={680} textAnchor="middle" fontSize={56} fontWeight={900} fill="#6fb6ff" opacity={p1} style={{fontFamily}}>بتهدّي</text>
          <text x={L} y={680} textAnchor="middle" fontSize={56} fontWeight={900} fill="#ff7a7a" opacity={p2} style={{fontFamily}}>بتنشّط</text>
        </>}
        {beat === 1 && <>
          <g opacity={p1}>{capsule(R, 480, '#ffcd6e', p1)}</g>
          <g opacity={p2}>{capsule(L - 70, 430, '#ffcd6e', p2 * 0.85)}{capsule(L + 70, 540, '#ffcd6e', p2 * 0.85)}</g>
          <text x={R} y={680} textAnchor="middle" fontSize={56} fontWeight={900} fill="white" opacity={p1} style={{fontFamily}}>حباية واحدة</text>
          <text x={L} y={680} textAnchor="middle" fontSize={56} fontWeight={900} fill="white" opacity={p2} style={{fontFamily}}>حبايتين</text>
          {bar(R, 0.45 * bars, '#6fb6ff', 'التأثير')}{bar(L, 0.75 * bars, GOLD, 'التأثير')}
        </>}
        {beat === 2 && <>
          <g opacity={p1}>{capsule(R, 460, '#d9d9d9', p1)}</g>
          <g opacity={p2}>{capsule(L, 460, '#d9d9d9', p2)}</g>
          <g opacity={p1} transform={`translate(${R},600)`}><rect x={-120} y={-40} width={240} height={70} rx={14} fill="#05080f" stroke="#6fb6ff" strokeWidth={3} /><text y={10} textAnchor="middle" fontSize={40} fontWeight={900} fill="#6fb6ff" style={{fontFamily}}>رخيصة</text></g>
          <g opacity={p2} transform={`translate(${L},600)`}><rect x={-120} y={-40} width={240} height={70} rx={14} fill="#05080f" stroke={GOLD} strokeWidth={3} /><text y={10} textAnchor="middle" fontSize={40} fontWeight={900} fill={GOLD} style={{fontFamily}}>غالية</text></g>
          {bar(R, 0.4 * bars, '#6fb6ff', 'الراحة من الوجع')}{bar(L, 0.8 * bars, GOLD, 'الراحة من الوجع')}
          <g opacity={stamp} transform={`translate(960,470) rotate(-10) scale(${2.2 - 1.2 * stamp})`}>
            <rect x={-230} y={-62} width={460} height={110} rx={16} fill="#1a0707e0" stroke="#ff5a5a" strokeWidth={7} />
            <text y={18} textAnchor="middle" fontSize={62} fontWeight={900} fill="#ff6b6b" style={{fontFamily}}>نفس الحباية!</text>
          </g>
        </>}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- motion graphic: Galen's pores vs Ibn al-Nafis' lung circuit (Ep 08). First 35%: dots try to cross the
// septum, then a red X "مفيش فتحات!". Then the real route: right side -> lungs (blue -> red) -> left side -> body.
const HeartMG: React.FC<{scene: Scene}> = ({scene}) => {
  const f = useCurrentFrame(); const t = f / FPS; const D = scene.to - scene.from;
  const e = (a: number, b: number) => Easing.inOut(Easing.cubic)(interpolate(t, [a, b], [0, 1], clamp));
  const p1 = scene.split ?? D * 0.35, red = '#ff5a5a', oxy = '#ff6b5b', vein = '#5aa2ff';
  const RH = {x: 800, y: 640}, LH = {x: 1120, y: 640}, LU = {x: 960, y: 270}, BODY = {x: 960, y: 960};
  const xGal = e(Math.min(8, p1 * 0.55), Math.min(10, p1 * 0.75)), route = e(p1 + 0.3, D * 0.85), fadeGal = 1 - e(p1, p1 + 0.5);
  // path: RH -> up to lungs -> LH -> body
  const pts = [RH, {x: 760, y: 420}, {x: 860, y: 280}, LU, {x: 1060, y: 280}, {x: 1160, y: 420}, LH, {x: 1100, y: 820}, BODY];
  const seg = (u: number) => { const k = Math.min(pts.length - 2, Math.floor(u * (pts.length - 1))), w = u * (pts.length - 1) - k; return {x: pts[k].x + (pts[k + 1].x - pts[k].x) * w, y: pts[k].y + (pts[k + 1].y - pts[k].y) * w, u}; };
  const poly = 'M' + pts.map((p) => `${p.x},${p.y}`).join('L');
  const lab = (x: number, y: number, o: number, txt: string, c = 'white', size = 40) => <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight={900} fill={c} opacity={o} style={{fontFamily}}>{txt}</text>;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, #1a0f14 0%, #07050a 75%)'}}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <defs><filter id="hg"><feGaussianBlur stdDeviation="6" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
        {/* lungs */}
        <path d="M900,180 C760,170 700,330 760,430 C800,490 880,470 900,400 Z" fill="#3a2a40" stroke="#ff9fb0" strokeWidth={3} opacity={0.9} />
        <path d="M1020,180 C1160,170 1220,330 1160,430 C1120,490 1040,470 1020,400 Z" fill="#3a2a40" stroke="#ff9fb0" strokeWidth={3} opacity={0.9} />
        {lab(960, 90, 1, 'الرئة', '#ffb3c1', 44)}
        {/* heart halves + septum */}
        <rect x={680} y={540} width={270} height={220} rx={90} fill="#1d2a44" stroke={vein} strokeWidth={4} />
        <rect x={970} y={540} width={270} height={220} rx={90} fill="#3a1820" stroke={oxy} strokeWidth={4} />
        <rect x={950} y={540} width={20} height={220} fill="#d9c9b0" />
        {lab(815, 810, 1, 'الناحية اليمين', '#9cc6ff', 34)}{lab(1105, 810, 1, 'الناحية الشمال', '#ff9c92', 34)}
        {/* Galen: dots through the septum */}
        <g opacity={fadeGal}>
          {[0, 1, 2].map((i) => { const u = ((t * 0.7 + i / 3) % 1); return <circle key={i} cx={820 + 260 * u} cy={620 + i * 40} r={10} fill="#ffd9a0" filter="url(#hg)" />; })}
          {lab(960, 470, e(0.2, 0.8), 'جالينوس: فتحات في الحاجز', '#ffd9a0', 42)}
          <g opacity={xGal} transform={`translate(960,650) scale(${0.6 + 0.4 * xGal})`}>
            <path d="M-60,-60 L60,60 M60,-60 L-60,60" stroke={red} strokeWidth={16} strokeLinecap="round" filter="url(#hg)" />
          </g>
          {lab(960, 1010, xGal, 'ابن النفيس: الحاجز مقفول… مفيش فتحات!', red, 46)}
        </g>
        {/* the real route */}
        <g opacity={e(p1 + 0.1, p1 + 0.5)}>
          <path d={poly} fill="none" stroke="#ffffff22" strokeWidth={14} strokeLinejoin="round" />
          <path d={poly} fill="none" stroke="url(#rg)" strokeWidth={8} strokeLinejoin="round" pathLength={1} style={{strokeDasharray: `${route} 1`}} filter="url(#hg)" />
          <linearGradient id="rg" gradientUnits="userSpaceOnUse" x1="760" y1="0" x2="1160" y2="0"><stop offset="0" stopColor={vein} /><stop offset=".45" stopColor={vein} /><stop offset=".55" stopColor={oxy} /><stop offset="1" stopColor={oxy} /></linearGradient>
          {[0, 1, 2, 3, 4].map((i) => { const u = ((t * 0.12 + i / 5) % 1) * route; const q = seg(u); return <circle key={i} cx={q.x} cy={q.y} r={11} fill={q.u < 0.42 ? vein : oxy} filter="url(#hg)" />; })}
          {lab(640, 330, e(p1 + 1, p1 + 1.6), '١. للرئة', vein, 40)}
          {lab(960, 150, e(p1 + 3, p1 + 3.6), '٢. بياخد هوا', 'white', 36)}
          {lab(1290, 330, e(p1 + 5, p1 + 5.6), '٣. يرجع للشمال', oxy, 40)}
          {lab(1260, 940, e(p1 + 7, p1 + 7.6), '٤. للجسم كله', oxy, 40)}
          {lab(600, 960, e(p1 + 8, p1 + 8.8), 'ابن النفيس • حوالي ١٢٤٢', GOLD, 38)}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- motion graphic: split-brain experiment (Ep 09). Brain seen from above (front = up):
// bridge glows, gets cut; an apple flashes on the LEFT of the screen -> goes to the RIGHT half; the talking (left) half says "مشفتش حاجة";
// then the left hand finds the apple: "الإيد الشمال عرفت!".
const SplitMG: React.FC<{scene: Scene}> = ({scene}) => {
  const f = useCurrentFrame(); const t = f / FPS; const D = scene.to - scene.from;
  const e = (a: number, b: number) => Easing.inOut(Easing.cubic)(interpolate(t, [a, b], [0, 1], clamp));
  const cut = e(D * 0.12, D * 0.2), flash = e(D * 0.28, D * 0.32) * (1 - e(D * 0.4, D * 0.44)), travel = e(D * 0.32, D * 0.45);
  const bubble = e(D * 0.5, D * 0.56), hand = e(D * 0.68, D * 0.8), win = e(D * 0.82, D * 0.88);
  const red = '#ff5a5a', apple = '#ff4d4d';
  // viewer's left screen side = patient's left visual field -> brain RIGHT half (drawn on viewer's right because we look from above-behind)
  const LH = {x: 760, y: 470}, RH = {x: 1160, y: 470};
  const ap = (x: number, y: number, sc: number) => (
    <g transform={`translate(${x},${y}) scale(${sc})`}>
      <circle r={34} fill={apple} /><path d="M0,-34 Q6,-56 22,-60" stroke="#6b3d14" strokeWidth={6} fill="none" /><ellipse cx={20} cy={-44} rx={14} ry={7} fill="#4caf50" transform="rotate(-25 20 -44)" />
    </g>
  );
  const lab = (x: number, y: number, o: number, txt: string, c = 'white', size = 40) => <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight={900} fill={c} opacity={o} style={{fontFamily}}>{txt}</text>;
  const tq = 1 - travel, ax = tq * tq * 360 + 2 * tq * travel * 1180 + travel * travel * RH.x, ay = tq * tq * 210 + 2 * tq * travel * 60 + travel * travel * RH.y;   // arc over the top, straight into the right half
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #0f2238 0%, #050b14 75%)'}}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <defs><filter id="sg"><feGaussianBlur stdDeviation="6" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
        {/* screen with fixation point */}
        <rect x={300} y={120} width={240} height={180} rx={14} fill="#05080f" stroke="#ffffff40" strokeWidth={3} />
        <circle cx={420} cy={210} r={6} fill="white" />
        {lab(420, 100, 1, 'الشاشة', '#cfd8ea', 30)}
        <g opacity={flash}>{ap(360, 210, 0.9)}</g>
        {/* hemispheres */}
        <ellipse cx={LH.x} cy={LH.y} rx={190} ry={250} fill="#1d2a44" stroke={BLUE} strokeWidth={4} />
        <ellipse cx={RH.x} cy={RH.y} rx={190} ry={250} fill="#2a1d44" stroke="#b48cff" strokeWidth={4} />
        {lab(LH.x, 790, 1, 'النص الشمال', '#9cc6ff', 36)}{lab(LH.x, 835, 1, 'بيتكلم', '#cfd8ea', 30)}
        {lab(RH.x, 790, 1, 'النص اليمين', '#d2b8ff', 36)}{lab(RH.x, 835, 1, 'بيشوف الناحية الشمال', '#cfd8ea', 30)}
        {/* bridge */}
        <rect x={930} y={380} width={60} height={180} rx={20} fill={GOLD} opacity={0.85 * (1 - cut) + 0.1} filter="url(#sg)" />
        {lab(960, 360, 1 - cut, 'الجسر', GOLD, 34)}
        <g opacity={cut} transform={`translate(960,470) scale(${0.6 + 0.4 * cut})`}><path d="M-55,-55 L55,55 M55,-55 L-55,55" stroke={red} strokeWidth={14} strokeLinecap="round" filter="url(#sg)" /></g>
        {/* image travelling to the right half */}
        <g opacity={travel > 0 && travel < 1 ? 1 : travel >= 1 ? 1 : 0}>{ap(ax, ay, 0.7)}</g>
        {/* left half speaks */}
        <g opacity={bubble} transform={`translate(${LH.x - 60},${LH.y - 330})`}>
          <rect x={-200} y={-50} width={400} height={92} rx={42} fill="white" /><path d="M40,40 L70,80 L95,40Z" fill="white" />
          <text y={12} textAnchor="middle" fontSize={44} fontWeight={900} fill="#111" style={{fontFamily}}>مشفتش حاجة!</text>
        </g>
        {/* left hand under the table picks the apple */}
        <g opacity={hand}>
          <rect x={1420} y={560} width={420} height={14} rx={7} fill="#6b5a3a" />
          {lab(1630, 690, 1, 'تحت الترابيزة', '#cfd8ea', 28)}
          {[0, 1, 2].map((i) => <rect key={i} x={1470 + i * 130} y={590} width={70} height={40} rx={10} fill="#ffffff22" />)}
          <g transform={`translate(${interpolate(hand, [0, 1], [1780, 1505])},${interpolate(hand, [0, 1], [430, 520])}) scale(1.4)`}>
            <path d="M-30,-40 Q-40,10 -10,30 L30,30 Q45,0 35,-35 L20,-60 L10,-30 L0,-65 L-10,-30 L-20,-58Z" fill="#e8b48a" stroke="#00000040" strokeWidth={2} />
          </g>
          {ap(1505, 610, 0.55)}
        </g>
        {lab(1630, 770, win, 'الإيد الشمال عرفت!', GOLD, 46)}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- motion graphic: the dream "safety lock" (Ep 10, sleep paralysis).
// Phase 1 (dreaming): brain glows purple, a lock closes the brain->muscles line, eyes keep moving, breathing keeps going.
// Phase 2 (after split = sleep paralysis): the brain wakes (gold), the eye opens, but the lock is STILL closed.
const SleepMG: React.FC<{scene: Scene}> = ({scene}) => {
  const f = useCurrentFrame(); const t = f / FPS; const D = scene.to - scene.from;
  const e = (a: number, b: number) => Easing.inOut(Easing.cubic)(interpolate(t, [a, b], [0, 1], clamp));
  const p2 = scene.split ?? D * 0.55, red = '#ff5a5a', purple = '#b48cff';
  const sig = e(0.6, 2.2), lock = e(2.4, 3.2), eyes = e(3.6, 4.2), breath = e(5, 5.6), wake = e(p2, p2 + 0.8), still = e(p2 + 2, p2 + 2.6), half = e(p2 + 4, p2 + 4.6);
  const brainC = wake > 0.5 ? GOLD : purple, pulse = 0.5 + 0.5 * Math.sin(t * 5);
  const BR = {x: 600, y: 360}, ST = {x: 690, y: 560}, LK = {x: 860, y: 700}, BODY = {x: 1200, y: 880};
  const lab = (x: number, y: number, o: number, txt: string, c = 'white', size = 40) => <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight={900} fill={c} opacity={o} style={{fontFamily}}>{txt}</text>;
  const pupil = (1 - wake) * Math.sin(t * 9) * 26;
  const lid = interpolate(wake, [0, 1], [10, 46]);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 45% 40%, #14123a 0%, #05060f 75%)'}}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <defs><filter id="zg"><feGaussianBlur stdDeviation="7" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
        {/* brain */}
        <ellipse cx={BR.x} cy={BR.y} rx={230} ry={170} fill="#1b1838" stroke={brainC} strokeWidth={5} filter="url(#zg)" opacity={0.75 + 0.25 * pulse} />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M${BR.x - 170 + i * 30},${BR.y - 90 + i * 50} q80,-40 160,0 t160,0`} stroke={brainC} strokeWidth={3} fill="none" opacity={0.45} />)}
        <rect x={ST.x - 26} y={ST.y - 70} width={52} height={110} rx={24} fill={brainC} opacity={0.85} filter="url(#zg)" />
        {lab(BR.x, BR.y - 200, 1, wake > 0.5 ? 'المخ صحي' : 'المخ بيحلم', brainC, 46)}
        {lab(ST.x - 150, ST.y + 10, sig, 'القنطرة', brainC, 34)}
        {/* signal line brain -> muscles */}
        <path d={`M${ST.x},${ST.y + 40} Q${ST.x + 20},${LK.y} ${LK.x},${LK.y} T${BODY.x - 80},${BODY.y - 40}`} fill="none" stroke="#ffffff22" strokeWidth={12} />
        <path d={`M${ST.x},${ST.y + 40} Q${ST.x + 20},${LK.y} ${LK.x},${LK.y}`} fill="none" stroke={brainC} strokeWidth={7} pathLength={1} style={{strokeDasharray: `${sig} 1`}} filter="url(#zg)" />
        {/* lock */}
        <g transform={`translate(${LK.x},${LK.y}) scale(${0.6 + 0.4 * lock})`} opacity={lock}>
          <path d={`M-30,-10 V-${38 - 14 * lock} a30,30 0 0 1 60,0 V-10`} stroke={still > 0 ? red : GOLD} strokeWidth={10} fill="none" />
          <rect x={-46} y={-14} width={92} height={74} rx={14} fill={still > 0 ? red : GOLD} opacity={still > 0 ? 0.7 + 0.3 * pulse : 1} filter="url(#zg)" />
        </g>
        {lab(LK.x - 120, LK.y + 115, lock * (1 - still), 'قفل الأمان: العضلات واقفة', GOLD, 38)}
        {lab(LK.x - 120, LK.y + 115, still, 'القفل لسه مقفول!', red, 46)}
        {/* sleeping body */}
        <g opacity={0.9}>
          <circle cx={BODY.x} cy={BODY.y - 20} r={58} fill="#2a2f4a" stroke="#8fa0c8" strokeWidth={3} />
          <rect x={BODY.x + 70} y={BODY.y - 70} width={480} height={110} rx={50} fill="#2a2f4a" stroke="#8fa0c8" strokeWidth={3} />
          <rect x={BODY.x - 90} y={BODY.y + 40} width={720} height={26} rx={10} fill="#3a3550" />
          <ellipse cx={BODY.x + 200} cy={BODY.y - 15} rx={70 + 10 * Math.sin(t * 2.2) * breath} ry={34 + 6 * Math.sin(t * 2.2) * breath} fill="#6fb6ff33" stroke={BLUE} strokeWidth={3} opacity={breath} />
        </g>
        {lab(BODY.x + 200, BODY.y - 95, breath, 'النفس شغال', BLUE, 34)}
        {/* the eye */}
        <g transform="translate(1440,330)" opacity={eyes}>
          <path d={`M-150,0 Q0,-${lid * 2.4} 150,0 Q0,${lid * 2.4} -150,0Z`} fill="#f2efe6" stroke="white" strokeWidth={4} />
          <circle cx={pupil} cy={0} r={Math.min(40, lid * 1.1)} fill="#2a1d44" />
          <circle cx={pupil} cy={0} r={Math.min(18, lid * 0.5)} fill="#05060f" />
        </g>
        {lab(1440, 470, eyes * (1 - wake), 'العين بتتحرك بسرعة', '#cfd8ea', 38)}
        {lab(1440, 470, wake, 'صحيت… ومش قادر تتحرك', GOLD, 40)}
        {lab(960, 1030, half, 'نص صاحي… ونص لسه في الحلم', 'white', 48)}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- motion graphic: one night of sleep (hypnogram) drawn left->right in time, dream (REM) blocks glow
// purple; at the end a red pulse on the last REM->awake jump: "هنا ممكن يحصل الجاثوم".
const SleepCyclesMG: React.FC<{scene: Scene}> = ({scene}) => {
  const f = useCurrentFrame(); const t = f / FPS; const D = scene.to - scene.from;
  const e = (a: number, b: number) => Easing.inOut(Easing.cubic)(interpolate(t, [a, b], [0, 1], clamp));
  const H: [number, number][] = [[0, 0], [0.1, 2], [0.4, 3], [1.0, 2], [1.3, 1], [1.55, 2], [2.0, 3], [2.5, 2], [2.8, 1], [3.15, 2], [3.6, 3], [4.0, 2], [4.3, 1], [4.8, 2], [5.6, 1], [6.3, 2], [7.0, 1], [7.85, 0]];
  const X = (h: number) => 560 + h * 150, Y = (l: number) => 300 + l * 150;
  let d = ''; H.forEach(([h, l], i) => { d += i ? `H${X(h)}V${Y(l)}` : `M${X(h)},${Y(l)}`; }); d += `H${X(8)}`;
  const draw = e(0.3, D * 0.7), rem = H.map(([h, l], i) => l === 1 ? [h, H[i + 1][0]] : null).filter(Boolean) as number[][];
  const mark = e(D * 0.72, D * 0.8), pulse = 0.5 + 0.5 * Math.sin(t * 6);
  const rows = ['صاحي', 'أحلام (حركة العين السريعة)', 'نوم خفيف', 'نوم عميق'];
  const hours = ['١١ م', '١٢', '١ ص', '٢', '٣', '٤', '٥', '٦', '٧ ص'];
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #141a3a 0%, #05060f 75%)'}}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <defs><filter id="lg"><feGaussianBlur stdDeviation="6" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          <clipPath id="drawclip"><rect x={0} y={0} width={X(0) + (X(8) - X(0)) * draw} height={1080} /></clipPath></defs>
        <text x={960} y={150} textAnchor="middle" fontSize={56} fontWeight={900} fill="white" style={{fontFamily}}>ليلة نوم واحدة</text>
        <text x={960} y={205} textAnchor="middle" fontSize={32} fill="#cfd8ea" style={{fontFamily}}>دورات… كل دورة حوالي ٩٠ دقيقة</text>
        {rows.map((r, i) => <g key={i}><line x1={X(0)} y1={Y(i)} x2={X(8)} y2={Y(i)} stroke="#ffffff14" strokeWidth={2} /><text x={X(0) - 40} y={Y(i) + 10} fontSize={30} fill={i === 1 ? '#c9a2ff' : '#cfd8ea'} style={{fontFamily}}>{r}</text></g>)}
        {hours.map((h, i) => <text key={i} x={X(i)} y={Y(3) + 70} textAnchor="middle" fontSize={26} fill="#ffffff80" style={{fontFamily}}>{h}</text>)}
        <g clipPath="url(#drawclip)">
          {rem.map(([a, b], i) => <rect key={i} x={X(a)} y={Y(1) - 34} width={X(b) - X(a)} height={68} rx={10} fill="#9b6bff" opacity={0.35} filter="url(#lg)" />)}
          <path d={d} fill="none" stroke={GOLD} strokeWidth={6} strokeLinejoin="round" filter="url(#lg)" />
        </g>
        {/* the moment */}
        <g opacity={mark}>
          <circle cx={X(7.85)} cy={(Y(0) + Y(1)) / 2} r={26 + 10 * pulse} fill="none" stroke="#ff5a5a" strokeWidth={5} filter="url(#lg)" />
          <rect x={X(7.85) - 470} y={Y(0) - 150} width={440} height={110} rx={18} fill="#1a0707e8" stroke="#ff5a5a" strokeWidth={3} />
          <text x={X(7.85) - 250} y={Y(0) - 103} textAnchor="middle" fontSize={34} fontWeight={900} fill="#ff6b6b" style={{fontFamily}}>هنا ممكن يحصل الجاثوم</text>
          <text x={X(7.85) - 250} y={Y(0) - 60} textAnchor="middle" fontSize={28} fill="white" style={{fontFamily}}>المخ صحي… والجسم لسه نايم</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

const AnimatedShot = (props: {name: Asset; frames: number; lead: number; renderer?: AnimatedScene["renderer"]}) => {
  const frame = useCurrentFrame();
  const opacity = props.lead ? Math.min(1, frame / props.lead) : 1;
  return <AbsoluteFill style={{opacity}}><Motion {...props}/></AbsoluteFill>;
};

const KenBurns: React.FC<{scene: Scene; fade: number; depthDir?: string; idx: number}> = ({scene, fade, depthDir, idx}) => {
  const f = useCurrentFrame();
  const d = (scene.to - scene.from) * FPS + fade;
  const p = interpolate(f, [0, d], [0, 1], clamp);
  const e = Easing.inOut(Easing.sin)(p);
  let s = 1.08, x = 0, y = 0;
  if (scene.move === 'in') s = 1.04 + 0.14 * e;
  if (scene.move === 'out') s = 1.18 - 0.14 * e;
  if (scene.move === 'left') { s = 1.14; x = 3 - 6 * e; }
  if (scene.move === 'right') { s = 1.14; x = -3 + 6 * e; }
  if (scene.move === 'up') { s = 1.14; y = 3 - 6 * e; }
  const o = interpolate(f, [0, fade], [0, 1], clamp);
  const src = staticFile(scene.img);
  if (scene.look === 'mg-verse') return <AbsoluteFill style={{opacity: o}}><VerseMG scene={scene} /></AbsoluteFill>;
  if (scene.look === 'mg-cycles') return <AbsoluteFill style={{opacity: o}}><SleepCyclesMG scene={scene} /></AbsoluteFill>;
  if (scene.look === 'mg-sleep') return <AbsoluteFill style={{opacity: o}}><SleepMG scene={scene} /></AbsoluteFill>;
  if (scene.look === 'mg-split') return <AbsoluteFill style={{opacity: o}}><SplitMG scene={scene} /></AbsoluteFill>;
  if (scene.look === 'mg-heart') return <AbsoluteFill style={{opacity: o}}><HeartMG scene={scene} /></AbsoluteFill>;
  if (scene.look === 'mg-pills') return <AbsoluteFill style={{opacity: o}}><PillsMG scene={scene} /></AbsoluteFill>;
  if (scene.look === 'mg-mirror') return <AbsoluteFill style={{opacity: o}}><MirrorMG scene={scene} /></AbsoluteFill>;
  if (scene.look === 'mg-papyrus') return <AbsoluteFill style={{opacity: o}}><PapyrusMG scene={scene} /></AbsoluteFill>;
  if (scene.look === 'mg-paths') return <AbsoluteFill style={{opacity: o}}><PathsMG scene={scene} /></AbsoluteFill>;
  if (scene.look === 'mg-rod') return <AbsoluteFill style={{opacity: o}}><RodScan scene={scene} /></AbsoluteFill>;
  if (scene.look === 'archive') {   // real old photo: blurred copy behind, sepia print with white border, slow drift
    const r = (idx % 2 ? -1 : 1) * (1.6 - 1.2 * e);
    return (
      <AbsoluteFill style={{opacity: o}}>
        <Img src={src} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(30px) brightness(0.35) sepia(0.6)', transform: 'scale(1.2)'}} />
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
          <div style={{background: '#f3ead7', padding: '18px 18px 60px', boxShadow: '0 30px 80px #000c', transform: `rotate(${r}deg) scale(${0.96 + 0.06 * e})`, position: 'relative'}}>
            <Img src={src} style={{maxWidth: 1280, maxHeight: 780, display: 'block', filter: scene.color ? 'none' : 'sepia(0.45) contrast(1.08) brightness(0.95)'}} />
            {scene.credit && <div style={{position: 'absolute', bottom: 16, left: 22, fontSize: 20, color: '#6b5d45', direction: 'ltr', fontFamily: 'sans-serif'}}>{scene.credit}</div>}
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }
  const base = scene.img.split('/').pop()!.replace(/\.[a-z]+$/i, '');
  const useDepth = depthDir && !scene.flat;
  const amount = (idx % 2 ? -1 : 1) * (-15 + 30 * e);   // near things slide against the background = 3D feel (kept gentle: bigger values make the picture ripple)
  return (
    <AbsoluteFill style={{opacity: o}}>
      <AbsoluteFill style={{transform: `scale(${s + (useDepth ? 0.03 : 0)}) translate(${x}%, ${y}%)`}}>
        {useDepth
          ? <DepthPicture src={src} depth={staticFile(`${depthDir}/${base}.jpg`)} amount={amount} id={`dp${idx}`} />
          : <Img src={src} style={{width: '100%', height: '100%', objectFit: 'cover'}} />}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- overlay pieces
const useInOut = (dur: number) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  const inn = spring({frame: f, fps, config: {damping: 16, mass: 0.7}});
  const out = interpolate(f, [dur - 10, dur], [1, 0], clamp);
  return {f, inn, out, o: Math.min(inn, out)};
};
const glow = (c: string) => `0 0 30px ${c}aa, 0 4px 18px #000c`;
const panel: React.CSSProperties = {background: 'linear-gradient(180deg, #0b1220cc, #05080fe6)', border: '1px solid #ffffff22', borderRadius: 22, backdropFilter: 'blur(6px)', boxShadow: '0 20px 60px #000a'};

const Stat: React.FC<{o: Extract<Overlay, {kind: 'stat'}>; dur: number}> = ({o, dur}) => {
  const {f, inn, out} = useInOut(dur);
  const n = Math.round(o.value * Easing.out(Easing.cubic)(interpolate(f, [4, 40], [0, 1], clamp)));
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 170, opacity: out}}>
      <div style={{fontSize: 210, fontWeight: 900, color: 'white', lineHeight: 1, textShadow: glow(GOLD), transform: `scale(${0.7 + 0.3 * inn})`}}>
        {o.pre}{ar(n)}{o.post}
      </div>
      <div style={{...panel, marginTop: 18, padding: '10px 36px', fontSize: 50, fontWeight: 700, color: GOLD, opacity: interpolate(f, [18, 30], [0, 1], clamp)}}>{o.label}</div>
    </AbsoluteFill>
  );
};

const Chip: React.FC<{o: Extract<Overlay, {kind: 'chip'}>; dur: number}> = ({o, dur}) => {
  const {inn, out} = useInOut(dur);
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 150, opacity: out}}>
      <div style={{...panel, padding: '22px 54px', textAlign: 'center', transform: `translateY(${(1 - inn) * 60}px)`, opacity: inn}}>
        {o.small && <div style={{fontSize: 38, color: '#cfd8ea', fontWeight: 400}}>{o.small}</div>}
        <div style={{fontSize: 74, fontWeight: 900, color: 'white', textShadow: glow(BLUE)}}>{o.text}</div>
      </div>
    </AbsoluteFill>
  );
};

const Quote: React.FC<{o: Extract<Overlay, {kind: 'quote'}>; dur: number}> = ({o, dur}) => {
  const {f, out} = useInOut(dur);
  const words = o.text.split(' ');
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: out}}>
      <div style={{fontSize: 150, fontWeight: 900, color: GOLD, textShadow: glow('#ff9a28'), display: 'flex', gap: 34}}>
        {words.map((w, i) => {
          const p = spring({frame: f - i * 5, fps: FPS, config: {damping: 12}});
          return <span key={i} style={{opacity: p, transform: `translateY(${(1 - p) * 40}px) scale(${0.8 + 0.2 * p})`, display: 'inline-block'}}>{w}</span>;
        })}
      </div>
    </AbsoluteFill>
  );
};

const Keyword: React.FC<{o: Extract<Overlay, {kind: 'keyword'}>; dur: number}> = ({o, dur}) => {
  const {f, inn, out} = useInOut(dur);
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: out, textAlign: 'center', padding: '0 140px'}}>
      <div style={{fontSize: 118, fontWeight: 900, color: 'white', lineHeight: 1.25, textShadow: glow(BLUE), transform: `scale(${1.3 - 0.3 * inn})`, opacity: inn}}>{o.text}</div>
      {o.sub && <div style={{...panel, marginTop: 26, padding: '10px 34px', fontSize: 48, color: GOLD, fontWeight: 700, opacity: interpolate(f, [20, 32], [0, 1], clamp)}}>{o.sub}</div>}
    </AbsoluteFill>
  );
};

const List: React.FC<{o: Extract<Overlay, {kind: 'list'}>; dur: number}> = ({o, dur}) => {
  const {f, out} = useInOut(dur);
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'flex-start', paddingRight: 110, opacity: out}}>
      <div style={{...panel, padding: '34px 50px', minWidth: 720}}>
        {o.title && <div style={{fontSize: 46, color: GOLD, fontWeight: 700, marginBottom: 14}}>{o.title}</div>}
        {o.items.map((it, i) => {
          const p = spring({frame: f - (it.at - o.from) * FPS, fps: FPS, config: {damping: 15}});
          return (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 22, margin: '14px 0', opacity: p, transform: `translateX(${(1 - p) * 70}px)`}}>
              <div style={{width: 18, height: 18, borderRadius: 9, background: GOLD, boxShadow: `0 0 18px ${GOLD}`}} />
              <div style={{fontSize: 60, fontWeight: 700, color: 'white'}}>{it.text}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Compare: React.FC<{o: Extract<Overlay, {kind: 'compare'}>; dur: number}> = ({o, dur}) => {
  const {f, inn, out} = useInOut(dur);
  const pl = spring({frame: f - (o.leftAt - o.from) * FPS, fps: FPS, config: {damping: 15}});
  const vs = spring({frame: f - (o.leftAt - o.from) * FPS - 6, fps: FPS, config: {damping: 10}});
  const card = (t: [string, string], c: string, p: number, dx: number) => (
    <div style={{...panel, width: 680, padding: '34px 40px', textAlign: 'center', opacity: p, transform: `translateX(${(1 - p) * dx}px)`, borderTop: `5px solid ${c}`}}>
      <div style={{fontSize: 66, fontWeight: 900, color: c}}>{t[0]}</div>
      <div style={{fontSize: 42, color: '#e4eaf6', marginTop: 10}}>{t[1]}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', paddingBottom: 150, gap: 50, opacity: out}}>
      {card(o.right, '#ff6b6b', inn, 120)}
      <div style={{alignSelf: 'flex-end', marginBottom: 70, fontSize: 64, fontWeight: 900, color: 'white', textShadow: glow(GOLD), opacity: vs, transform: `scale(${1.6 - 0.6 * vs})`}}>أم</div>
      {card(o.left, BLUE, pl, -120)}
    </AbsoluteFill>
  );
};

const Question: React.FC<{o: Extract<Overlay, {kind: 'question'}>; dur: number}> = ({o, dur}) => {
  const {inn, out} = useInOut(dur);
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 140, opacity: out}}>
      <div style={{fontSize: o.text.length > 24 ? 96 : 140, lineHeight: 1.3, maxWidth: 1700, textAlign: 'center', fontWeight: 900, color: 'white', textShadow: glow(GOLD), transform: `scale(${0.6 + 0.4 * inn})`}}>{o.text}</div>
    </AbsoluteFill>
  );
};

const ChapterCard: React.FC<{o: Extract<Overlay, {kind: 'chapter'}>; dur: number}> = ({o, dur}) => {
  const {f, inn, out} = useInOut(dur);
  const line = interpolate(f, [6, 26], [0, 1], clamp);
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: out, background: `rgba(0,0,0,${0.45 * Math.min(inn, out)})`}}>
      <div style={{fontSize: 40, fontWeight: 700, color: GOLD, letterSpacing: 2, opacity: inn}}>الفصل {ar(o.num)}</div>
      <div style={{width: 520 * line, height: 3, background: GOLD, boxShadow: `0 0 14px ${GOLD}`, margin: '18px 0 22px'}} />
      <div style={{fontSize: 104, fontWeight: 900, color: 'white', textShadow: glow(BLUE), textAlign: 'center', padding: '0 120px', lineHeight: 1.25, transform: `scale(${1.15 - 0.15 * inn})`, opacity: inn}}>{o.title}</div>
    </AbsoluteFill>
  );
};

// moving map: Egypt in gold, places pop in at their time, a route line draws between them
const MapView: React.FC<{o: Extract<Overlay, {kind: 'map'}>; dur: number}> = ({o, dur}) => {
  const {f, inn, out} = useInOut(dur);
  const P = (pt: MapPoint) => [pt.lon * 10, -pt.lat * 10] as const;
  const xs = o.points.map((pt) => P(pt)[0]), ys = o.points.map((pt) => P(pt)[1]);
  const span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  const pad = Math.max(30, span * 0.32), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  let w = Math.max(Math.max(...xs) - Math.min(...xs) + pad * 2, span < 30 ? 90 : 260), h = Math.max(Math.max(...ys) - Math.min(...ys) + pad * 2, span < 30 ? 50 : 160);
  if (w / h > 16 / 9) h = w * 9 / 16; else w = h * 16 / 9;
  const z = 1.25 - 0.25 * Easing.out(Easing.cubic)(interpolate(f, [0, 60], [0, 1], clamp));   // camera settles in
  const vw = w * z, vh = h * z, k = vw / 1920;
  const at = (t: number) => f - (t - o.from) * FPS;
  return (
    <AbsoluteFill style={{opacity: Math.min(inn, out), background: '#06101c'}}>
      <svg viewBox={`${cx - vw / 2} ${cy - vh / 2} ${vw} ${vh}`} width={1920} height={1080}>
        <defs><radialGradient id="sea"><stop offset="0" stopColor="#10243a" /><stop offset="1" stopColor="#050b14" /></radialGradient></defs>
        <rect x={cx - vw} y={cy - vh} width={vw * 2} height={vh * 2} fill="url(#sea)" />
        {countries.map((c) => <path key={c.id} d={c.d} fill={c.id === 'EGY' ? '#5a4520' : '#22364c'} stroke={c.id === 'EGY' ? GOLD : '#6f93bd'} strokeWidth={(c.id === 'EGY' ? 2.2 : 1.3) * k} strokeOpacity={0.8} />)}
        {o.route && o.points.slice(1).map((pt, i) => {
          const [x1, y1] = P(o.points[i]), [x2, y2] = P(pt);
          const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - Math.hypot(x2 - x1, y2 - y1) * 0.25;
          const len = Math.hypot(x2 - x1, y2 - y1) * 1.2;
          const prog = interpolate(at(pt.at) + 20, [0, 30], [0, 1], clamp);
          return <path key={i} d={`M${x1},${y1} Q${mx},${my} ${x2},${y2}`} fill="none" stroke={GOLD} strokeWidth={4 * k} strokeDasharray={`${len}`} strokeDashoffset={len * (1 - prog)} strokeLinecap="round" style={{filter: `drop-shadow(0 0 ${6 * k}px ${GOLD})`}} />;
        })}
        {o.points.map((pt, i) => {
          const [x, y] = P(pt); const p = spring({frame: at(pt.at), fps: FPS, config: {damping: 11}});
          const ring = (at(pt.at) % 40) / 40;
          return (
            <g key={i} opacity={p}>
              <circle cx={x} cy={y} r={(10 + 30 * ring) * k} fill="none" stroke={pt.home ? GOLD : BLUE} strokeWidth={2 * k} opacity={1 - ring} />
              <circle cx={x} cy={y} r={9 * k * p} fill={pt.home ? GOLD : BLUE} />
              <text x={x} y={pt.below ? y + 56 * k : y - 24 * k} textAnchor="middle" fontSize={44 * k} fontWeight={900} fill="white" style={{fontFamily, paintOrder: 'stroke'}} stroke="#000a" strokeWidth={8 * k}>{pt.name}</text>
            </g>
          );
        })}
      </svg>
      {o.title && <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 90}}><div style={{...panel, padding: '10px 40px', fontSize: 50, fontWeight: 900, color: GOLD}}>{o.title}</div></AbsoluteFill>}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 55%, #000000b0 100%)'}} />
    </AbsoluteFill>
  );
};

// fact card: "هل تعرف؟" box sliding in from the right
const Fact: React.FC<{o: Extract<Overlay, {kind: 'fact'}>; dur: number}> = ({o, dur}) => {
  const {f, inn, out} = useInOut(dur);
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'flex-start', paddingRight: 90, opacity: out}}>
      <div style={{...panel, width: 760, padding: '30px 44px', borderRight: `8px solid ${GOLD}`, transform: `translateX(${(1 - inn) * 200}px)`, opacity: inn}}>
        <div style={{fontSize: 40, fontWeight: 900, color: GOLD, display: 'flex', alignItems: 'center', gap: 14}}>
          <div style={{width: 46, height: 46, borderRadius: 23, background: GOLD, color: '#111', fontSize: 34, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>!</div>{o.title ?? 'معلومة'}
        </div>
        <div style={{fontSize: 52, fontWeight: 700, color: 'white', lineHeight: 1.45, marginTop: 14, opacity: interpolate(f, [10, 22], [0, 1], clamp)}}>{o.text}</div>
      </div>
    </AbsoluteFill>
  );
};

// word-by-word captions: current word lights up in gold
const Captions: React.FC<{caps: Caption[]; hide: (t: number) => boolean}> = ({caps, hide}) => {
  const f = useCurrentFrame(); const t = f / FPS;
  const c = caps.find((x) => t >= x.from && t < x.to);
  if (!c || hide(t)) return null;
  const p = interpolate(t, [c.from, c.from + 0.12], [0, 1], clamp);
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 62}}>
      <div style={{display: 'flex', gap: 16, padding: '8px 28px', borderRadius: 14, background: '#000000a0', opacity: p, transform: `translateY(${(1 - p) * 10}px)`}}>
        {c.words.map((w, i) => {
          const on = t >= w.t && (i + 1 === c.words.length || t < c.words[i + 1].t);
          const said = t >= w.t;
          return <span key={i} style={{fontSize: 54, fontWeight: 900, color: on ? GOLD : said ? 'white' : '#ffffff80', textShadow: on ? glow(GOLD) : '0 2px 8px #000', transform: `scale(${on ? 1.08 : 1})`, display: 'inline-block'}}>{w.w}</span>;
        })}
      </div>
    </AbsoluteFill>
  );
};

// automatic sound effects tied to what's on screen
const Ambience: React.FC<{file: string; len: number}> = ({file, len}) => {
  const f = useCurrentFrame();
  const fd = Math.min(25, Math.floor(len / 2) - 1);
  const v = fd < 1 ? 0.09 : 0.09 * interpolate(f, [0, fd, len - fd, len], [0, 1, 1, 0], clamp);
  return <Loop durationInFrames={FPS * 30} layout="none"><Audio src={staticFile(`sfx/${file}.m4a`)} volume={v} /></Loop>;
};

const SoundFx: React.FC<{data: StoryData}> = ({data}) => {
  const hits: {at: number; file: string; vol: number}[] = [];
  data.scenes.forEach((s, i) => i && hits.push({at: s.from - 0.45, file: 'whoosh', vol: 0.22}));
  data.scenes.forEach((s) => 'globe' in s && s.globe.points.forEach((pt) => hits.push({at: pt.at, file: 'pulse', vol: 0.35})));
  for (const o of data.overlays) {
    if (o.kind === 'chapter') hits.push({at: o.from, file: 'boom', vol: 0.55});
    if (o.kind === 'quote' || o.kind === 'keyword') hits.push({at: o.from, file: 'hit', vol: 0.32});
    if (o.kind === 'question') { hits.push({at: o.from - 2.4, file: 'riser', vol: 0.2}); hits.push({at: o.from, file: 'hit', vol: 0.35}); }
    if (o.kind === 'stat') for (let k = 0; k < 8; k++) hits.push({at: o.from + 0.16 + k * 0.18, file: 'tick', vol: 0.25});
    if (o.kind === 'list') o.items.forEach((it) => hits.push({at: it.at, file: 'tick', vol: 0.35}));
    if (o.kind === 'compare') hits.push({at: o.leftAt, file: 'hit', vol: 0.25});
    if (o.kind === 'fact') hits.push({at: o.from, file: 'tick', vol: 0.4});
    if (o.kind === 'timeline') { o.items.forEach((it) => hits.push({at: it.at, file: it.quran ? 'boom' : 'hit', vol: 0.3})); if (o.gap) hits.push({at: o.gap.at, file: 'riser', vol: 0.2}); }
    if (o.kind === 'myth') { hits.push({at: o.from, file: 'tick', vol: 0.35}); hits.push({at: o.truthAt, file: 'hit', vol: 0.4}); }
    if (o.kind === 'miracle') { hits.push({at: o.from - 1.2, file: 'riser', vol: 0.22}); hits.push({at: o.from, file: 'boom', vol: 0.5}); }
    if (o.kind === 'quiz') { hits.push({at: o.from, file: 'hit', vol: 0.3}); for (let k = 0; k < 5; k++) hits.push({at: o.from + 0.8 + k, file: 'tick', vol: 0.3}); hits.push({at: o.revealAt, file: 'boom', vol: 0.35}); }
    if (o.kind === 'map') { hits.push({at: o.from, file: 'whoosh', vol: 0.3}); o.points.forEach((pt) => hits.push({at: pt.at, file: 'pulse', vol: 0.35})); }
  }
  // Soft ambience under the whole scene type (space, sea, womb, wind). Always far below the voice.
  const ambOf = (s: any): string | null =>
    'dive' in s || 'globe' in s || ['starbirth', 'sunpath', 'shield'].includes(s.animation) ? 'amb_space'
    : ['barrier', 'deepsea'].includes(s.animation) ? 'amb_sea'
    : 'three' in s ? 'amb_heart'
    : ['storm', 'rain', 'pollen', 'mountain'].includes(s.animation) ? 'amb_wind' : null;
  const runs: {file: string; from: number; to: number}[] = [];
  data.scenes.forEach((s) => {
    const file = ambOf(s);
    if (!file) return;
    const last = runs[runs.length - 1];
    if (last && last.file === file && s.from - last.to < 0.5) last.to = s.to;
    else { runs.push({file, from: s.from, to: s.to}); hits.push({at: s.from, file: 'deephit', vol: 0.3}); }
  });
  const amb = runs.map((r, i) => {
    const len = Math.max(1, Math.round((r.to - r.from) * FPS));
    return (
      <Sequence key={`amb${i}`} from={Math.round(r.from * FPS)} durationInFrames={len} layout="none">
        <Ambience file={r.file} len={len} />
      </Sequence>
    );
  });
  return <>{amb}{hits.filter((h) => h.at >= 0 && h.at < data.duration).map((h, i) => (
    <Sequence key={i} from={Math.round(h.at * FPS)} durationInFrames={FPS * 3} layout="none"><Audio src={staticFile(`sfx/${h.file}.m4a`)} volume={h.vol} /></Sequence>
  ))}</>;
};

// viewer quiz: question to the viewer, choices, 5-second countdown ring, right answer lights up at revealAt
const Quiz: React.FC<{o: Extract<Overlay, {kind: 'quiz'}>; dur: number}> = ({o, dur}) => {
  const {f, inn, out} = useInOut(dur);
  const rv = spring({frame: f - (o.revealAt - o.from) * FPS, fps: FPS, config: {damping: 14}});
  const cd = interpolate(f, [20, 20 + 5 * FPS], [1, 0], clamp);
  const secs = Math.ceil(cd * 5);
  const L = 'أبجد';
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: out, background: `rgba(0,0,0,${0.35 * Math.min(inn, out)})`}}>
      <div style={{...panel, width: 1300, padding: '36px 56px', transform: `scale(${0.9 + 0.1 * inn})`, opacity: inn}}>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 30}}>
          <div>
            <div style={{fontSize: 34, fontWeight: 700, color: GOLD}}>{o.label ?? 'توقّع أنت 🤔'}</div>
            <div style={{fontSize: 62, fontWeight: 900, color: 'white', lineHeight: 1.3, marginTop: 6}}>{o.question}</div>
          </div>
          <svg width={130} height={130} style={{flexShrink: 0, opacity: 1 - rv}}>
            <circle cx={65} cy={65} r={54} stroke="#ffffff22" strokeWidth={10} fill="none" />
            <circle cx={65} cy={65} r={54} stroke={GOLD} strokeWidth={10} fill="none" strokeDasharray={339} strokeDashoffset={339 * (1 - cd)} transform="rotate(-90 65 65)" strokeLinecap="round" />
            <text x={65} y={84} textAnchor="middle" fontSize={54} fontWeight={900} fill="white" style={{fontFamily}}>{secs > 0 ? ar(secs) : '?'}</text>
          </svg>
        </div>
        <div style={{display: 'flex', flexDirection: 'column', gap: 16, marginTop: 26}}>
          {o.choices.map((c, i) => {
            const p = spring({frame: f - 8 - i * 6, fps: FPS, config: {damping: 15}});
            const right = i === o.answer;
            return (
              <div key={i} style={{display: 'flex', alignItems: 'center', gap: 22, padding: '14px 26px', borderRadius: 16, opacity: p * (right ? 1 : 1 - 0.6 * rv), transform: `translateX(${(1 - p) * 80}px) scale(${right ? 1 + 0.04 * rv : 1})`,
                background: right ? `rgba(255,205,110,${0.28 * rv})` : '#ffffff10', border: `2px solid ${right && rv > 0.1 ? GOLD : '#ffffff25'}`, boxShadow: right ? `0 0 ${30 * rv}px ${GOLD}88` : 'none'}}>
                <div style={{width: 58, height: 58, borderRadius: 29, background: right && rv > 0.5 ? GOLD : '#ffffff22', color: right && rv > 0.5 ? '#111' : 'white', fontSize: 36, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{right && rv > 0.5 ? '✓' : L[i]}</div>
                <div style={{fontSize: 50, fontWeight: 700, color: 'white'}}>{c}</div>
              </div>
            );
          })}
        </div>
        <div style={{fontSize: 32, color: '#cfd8ea', marginTop: 20, opacity: (1 - rv) * interpolate(f, [30, 45], [0, 1], clamp)}}>{o.hint ?? 'اكتب إجابتك في التعليقات قبل أن تعرف 👇'}</div>
      </div>
    </AbsoluteFill>
  );
};

// big miracle number: 'المعجزة' + huge gold number, then the title under it
const Miracle: React.FC<{o: Extract<Overlay, {kind: 'miracle'}>; dur: number}> = ({o, dur}) => {
  const {f, inn, out} = useInOut(dur);
  const num = spring({frame: f - 4, fps: FPS, config: {damping: 11, mass: 0.8}});
  const sub = interpolate(f, [14, 26], [0, 1], clamp);
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: out, background: `radial-gradient(ellipse at center, rgba(0,0,0,${0.55 * inn}) 0%, rgba(0,0,0,${0.75 * inn}) 100%)`}}>
      <div style={{fontSize: 70, fontWeight: 900, color: 'white', opacity: inn, transform: `translateY(${(1 - inn) * -30}px)`, textShadow: '0 4px 18px #000c'}}>المعجزة</div>
      <div style={{fontSize: 360, fontWeight: 900, lineHeight: 1, color: GOLD, textShadow: glow(GOLD), transform: `scale(${2.2 - 1.2 * num})`, opacity: Math.min(1, num * 1.5)}}>{ar(o.n)}</div>
      <div style={{fontSize: 34, color: '#ffffffb0', marginTop: 6, opacity: sub}}>من {ar(o.total)}</div>
      {o.title && <div style={{fontSize: o.title.length > 26 ? 64 : 84, fontWeight: 900, color: 'white', textAlign: 'center', maxWidth: 1600, lineHeight: 1.3, marginTop: 24, opacity: sub, transform: `translateY(${(1 - sub) * 30}px)`, textShadow: '0 4px 18px #000c'}}>{o.title}</div>}
    </AbsoluteFill>
  );
};

// small counter that stays in the corner after the first miracle card: 'المعجزة ٣ من ١٠'
const MiracleCounter: React.FC<{overlays: Overlay[]; t: number}> = ({overlays, t}) => {
  const ms = overlays.filter((o): o is Extract<Overlay, {kind: 'miracle'}> => o.kind === 'miracle');
  const cur = [...ms].reverse().find((o) => t >= o.to);
  if (!cur || ms.some((o) => t >= o.from && t < o.to)) return null;
  const pop = interpolate(t, [cur.to, cur.to + 0.4], [0, 1], clamp);
  const total = cur.total;
  return (
    <div style={{position: 'absolute', top: 92, right: 60, display: 'flex', alignItems: 'center', gap: 14, padding: '8px 20px', borderRadius: 30, background: '#05080fb8', border: `1.5px solid ${GOLD}88`, opacity: pop, transform: `scale(${0.8 + 0.2 * pop})`, transformOrigin: 'right center'}}>
      <div style={{fontSize: 26, fontWeight: 900, color: GOLD}}>المعجزة {ar(cur.n)} من {ar(total)}</div>
      {total >= 4 && <div style={{display: 'flex', gap: 5, direction: 'rtl'}}>
        {new Array(Math.min(total, 15)).fill(0).map((_, i) => <div key={i} style={{width: 9, height: 9, borderRadius: 5, background: i < cur.n ? GOLD : '#ffffff30'}} />)}
      </div>}
    </div>
  );
};

export const OverlayView: React.FC<{o: Overlay}> = ({o}) => {
  const dur = (o.to - o.from) * FPS;
  switch (o.kind) {
    case 'stat': return <Stat o={o} dur={dur} />;
    case 'chip': return <Chip o={o} dur={dur} />;
    case 'quote': return <Quote o={o} dur={dur} />;
    case 'keyword': return <Keyword o={o} dur={dur} />;
    case 'list': return <List o={o} dur={dur} />;
    case 'compare': return <Compare o={o} dur={dur} />;
    case 'question': return <Question o={o} dur={dur} />;
    case 'chapter': return <ChapterCard o={o} dur={dur} />;
    case 'map': return <MapView o={o} dur={dur} />;
    case 'fact': return <Fact o={o} dur={dur} />;
    case 'quiz': return <Quiz o={o} dur={dur} />;
    case 'miracle': return <Miracle o={o} dur={dur} />;
    case 'timeline': return <Timeline o={o} dur={dur} />;
    case 'myth': return <Myth o={o} dur={dur} />;
  }
};

// ---------------------------------------------------------------- film look
const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{opacity: 0.09, mixBlendMode: 'overlay',
      backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='${f % 12}'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`}} />
  );
};

const Dust: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      {new Array(40).fill(0).map((_, i) => {
        const x = random(`x${i}`) * 1920, y0 = random(`y${i}`) * 1080, sp = 0.2 + random(`s${i}`) * 0.6;
        const y = (y0 - f * sp + 1080 * 10) % 1080, r = 1 + random(`r${i}`) * 3;
        return <div key={i} style={{position: 'absolute', left: x + Math.sin(f / 40 + i) * 20, top: y, width: r, height: r, borderRadius: r, background: '#ffe6b0', opacity: 0.25 + 0.4 * random(`o${i}`), filter: 'blur(1px)'}} />;
      })}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- main
// All pictures, 3D, animations and footage on one timeline (no text). Shared by the episode and the vertical Shorts.
export const SceneLayer: React.FC<{data: StoryData}> = ({data}) => {
  const FADE = data.cinematic ? 6 : 12;
  const finish = finishOf(data.finish);
  const punch = punchOf(data.punch);
  return (
    <Graded finish={finish}>
      {data.scenes.map((s, i) => {
        const lead = i ? Math.min(FADE, Math.round(s.from * FPS)) : 0;
        const frames = Math.round((s.to - s.from) * FPS);
        const pictureMove = !('footage' in s) && !('animation' in s) && !('three' in s) && !('dive' in s) && !('globe' in s);
        return (
          <Sequence key={i} from={Math.max(0, Math.round(s.from * FPS) - (i ? FADE : 0))} durationInFrames={frames + FADE * 2}>
            <ShotCamera start={s.from} end={s.to} lead={lead} push={finish && !pictureMove ? finish.push : 0} punch={('look' in s && s.look) || 'dive' in s || 'globe' in s ? null : punch} inner={'footage' in s || 'three' in s}>
              {'footage' in s ? (
                <DocumentaryClip scene={s} lead={lead} />
              ) : 'globe' in s ? (
                <Globe scene={s} lead={lead} />
              ) : 'dive' in s ? (
                <Dive scene={s} lead={lead} />
              ) : 'three' in s ? (
                <WombShot scene={s} frames={frames} lead={lead} />
              ) : 'animation' in s ? (
                <AnimatedShot name={s.animation} renderer={s.renderer} frames={frames} lead={lead} />
              ) : <KenBurns scene={s} fade={i ? FADE : 1} depthDir={data.depth} idx={i} />}
            </ShotCamera>
          </Sequence>
        );
      })}
    </Graded>
  );
};

export const Story: React.FC<{data: StoryData}> = ({data}) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const total = data.duration * FPS;
  const ink = data.scenes.some(s => 'animation' in s && s.renderer === 'ink' && t >= s.from && t < s.to);
  const vignette = data.cinematic ? 'rgba(0,0,0,0.24)' : '#000000c0';
  const lower = data.cinematic ? 'rgba(0,0,0,0.36)' : '#000000d0';
  const fadeAll = interpolate(f, [0, Math.min(15,total*.3), total - Math.min(25,total*.4), total], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{background: 'black', fontFamily, direction: 'rtl'}}>
      <AbsoluteFill style={{opacity: fadeAll}}>
        <SceneLayer data={data} />
        {!ink && <AbsoluteFill style={{background: `radial-gradient(ellipse at center, transparent 45%, ${vignette} 100%)`}} />}
        {(!ink || data.captions) && <AbsoluteFill style={{background: `linear-gradient(0deg, ${lower} 0%, transparent 38%)`}} />}
        {!data.cinematic && <><Dust /><Grain /></>}
        <FilmFinish finish={finishOf(data.finish)} />
        {data.overlays.map((o, i) => (
          <Sequence key={i} from={Math.round(o.from * FPS)} durationInFrames={Math.round((o.to - o.from) * FPS)}>
            <OverlayView o={o} />
          </Sequence>
        ))}
        {data.captions && <Captions caps={data.captions} hide={(tt) => data.overlays.some((o) => tt >= o.from - 0.2 && tt < o.to + 0.2) || data.scenes.some((sc) => sc.look?.startsWith('mg-') && tt >= sc.from && tt < sc.to)} />}
        {/* brand + chapter label */}
        <div style={{position: 'absolute', top: 42, right: 60, fontSize: 30, fontWeight: 700, color: ink ? '#165451' : '#ffffffd0', display: 'flex', alignItems: 'center', gap: 14}}>
          <div style={{width: 12, height: 12, borderRadius: 6, background: GOLD, boxShadow: `0 0 14px ${GOLD}`}} />{data.brand}
        </div>
        <div style={{position: 'absolute', top: 44, left: 60, fontSize: 26, color: ink ? '#302823' : '#ffffffa0'}}>{[...(data.chapters ?? [])].reverse().find((c) => t >= c.at)?.title ?? data.chapter}</div>
        <MiracleCounter overlays={data.overlays} t={t} />
        {/* progress bar */}
        {!data.cinematic && <div style={{position: 'absolute', bottom: 22, right: 60, left: 60, height: 4, background: '#ffffff22', borderRadius: 2}}>
          <div style={{position: 'absolute', right: 0, height: 4, width: `${(t / data.duration) * 100}%`, background: GOLD, borderRadius: 2, boxShadow: `0 0 10px ${GOLD}`}} />
        </div>}
      </AbsoluteFill>
      {data.audio && <Audio src={staticFile(data.audio)} />}
      {data.music && <Loop durationInFrames={900 * FPS} layout="none"><Audio src={staticFile(data.music)} volume={(fr) => (data.musicVolume ?? 0.09) * interpolate(fr, [0, 50, total - 75, total], [0, 1, 1, 0], clamp) * (data.quiet ?? []).reduce((v, [a, b]) => v * Math.min(1, Math.max(0, Math.abs(fr / FPS - (a + b) / 2) - (b - a) / 2) / 1.5), 1)} /></Loop>}
      {data.sfx && <SoundFx data={data} />}
    </AbsoluteFill>
  );
};
