import React from 'react';
import {
  AbsoluteFill,
  Freeze,
  OffthreadVideo,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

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
    | { footage: 'reconstruction'; file: string; start?: number }
    | { footage: 'simulation'; model: 'flow' | 'macro' }
  );

export function DocumentaryClip({ scene, lead }: { scene: Footage; lead: number }) {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = Math.max(1, Math.round((scene.to - scene.from) * fps));
  const frame = Math.min(duration - 1, Math.max(0, f - lead));
  const sim = scene.footage === 'simulation';
  if (
    scene.footage === 'archive' &&
    ![scene.credit, scene.source, scene.rights].every((v) => v?.trim())
  ) {
    throw new Error('Supply a credit, source and rights note for each archival clip.');
  }
  const src = sim ? 'models/' + scene.model + '.mp4' : scene.file;
  const label = sim
    ? 'تصوير توضيحي ثلاثي الأبعاد'
    : scene.footage === 'archive'
      ? 'مادة أرشيفية · ' + scene.credit
      : 'إعادة تمثيل';
  return (
    <AbsoluteFill style={{ background: '#070e18', opacity: lead ? Math.min(1, f / lead) : 1 }}>
      <Freeze frame={frame}>
        <OffthreadVideo
          muted
          src={staticFile(src)}
          playbackRate={sim ? (6 * fps) / duration : 1}
          trimBefore={sim ? 0 : Math.round((scene.start ?? 0) * fps)}
          style={{ width: '100%', height: '100%', objectFit: 'contain' }}
        />
      </Freeze>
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
    </AbsoluteFill>
  );
}
