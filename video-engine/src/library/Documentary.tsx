import React from 'react';
import {
  AbsoluteFill,
  Freeze,
  OffthreadVideo,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { HideLabels, useCamera } from './finish';

type Timed = { from: number; to: number; look?: never };
export type Footage = Timed &
  (
    | {
        footage: 'archive';
        file: string;
        credit: string;
        source: string;
        rights: string;
        start?: number;
      }
    | {
        // free real footage (NASA, Wikimedia Commons, Pexels, Pixabay): fills the screen, credit shown
        footage: 'stock';
        file: string;
        credit: string;
        source: string;
        rights: string;
        start?: number;
      }
    | { footage: 'reconstruction'; file: string; start?: number }
    | { footage: 'simulation'; model: 'flow' | 'macro' }
  ) & {
    // 'cover' fills the screen edge to edge (default for stock, reconstruction and simulation).
    // 'contain' keeps the whole frame over a blurred copy (default for archive, which keeps its aspect ratio).
    fit?: 'cover' | 'contain';
    focus?: string; // which part stays in view when 'cover' crops, CSS object-position, e.g. '50% 30%'
  };

export const footageLabel = (scene: Footage) =>
  scene.footage === 'simulation'
    ? 'تصوير توضيحي ثلاثي الأبعاد'
    : scene.footage === 'archive'
      ? 'مادة أرشيفية · ' + scene.credit
      : scene.footage === 'stock'
        ? 'لقطات · ' + scene.credit
        : 'إعادة تمثيل';

export function DocumentaryClip({ scene, lead }: { scene: Footage; lead: number }) {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = Math.max(1, Math.round((scene.to - scene.from) * fps));
  const frame = Math.min(duration - 1, Math.max(0, f - lead));
  const sim = scene.footage === 'simulation';
  if (
    (scene.footage === 'archive' || scene.footage === 'stock') &&
    ![scene.credit, scene.source, scene.rights].every((v) => v?.trim())
  ) {
    throw new Error('Supply a credit, source and rights note for each archival or stock clip.');
  }
  const src = sim ? 'models/' + scene.model + '.mp4' : scene.file;
  const label = React.useContext(HideLabels) ? null : footageLabel(scene);
  const cam = useCamera();
  const fit = scene.fit ?? (scene.footage === 'archive' ? 'contain' : 'cover');
  const video = (style: React.CSSProperties) => (
    <OffthreadVideo
      muted
      src={staticFile(src)}
      playbackRate={sim ? (6 * fps) / duration : 1}
      trimBefore={sim ? 0 : Math.round(('start' in scene ? (scene.start ?? 0) : 0) * fps)}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', ...style }}
    />
  );
  return (
    <AbsoluteFill style={{ background: '#070e18', opacity: lead ? Math.min(1, f / lead) : 1 }}>
      <AbsoluteFill style={cam}>
        <Freeze frame={frame}>
          {fit === 'contain' ? (
            <>
              {video({
                objectFit: 'cover',
                filter: 'blur(28px) brightness(0.45)',
                transform: 'scale(1.15)',
              })}
              {video({ objectFit: 'contain' })}
            </>
          ) : (
            video({ objectFit: 'cover', objectPosition: scene.focus ?? '50% 50%' })
          )}
        </Freeze>
      </AbsoluteFill>
      {label && (
        <div
          style={{
            position: 'absolute',
            left: 65,
            top: 105,
            fontSize: 25,
            color: '#fff7e2',
            background: '#091424bf',
            padding: '7px 18px',
            borderRight: '4px solid #ffcb71',
            maxWidth: 760,
          }}
        >
          {label}
        </div>
      )}
    </AbsoluteFill>
  );
}
