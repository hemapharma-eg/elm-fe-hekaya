import React from 'react';
import { Freeze, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { InkArtwork } from './Ink';
import { isModel } from './groups';
import { Artwork, Asset, names } from './assets';

export function Motion({
  name,
  frames,
  lead = 0,
  renderer,
}: {
  name: Asset;
  frames: number;
  lead?: number;
  renderer?: 'svg' | 'blender' | 'ink';
}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (renderer === 'ink') {
    if (name !== 'balance') throw new Error('Ink version available for balance only');
    return <InkArtwork standalone={false} t={8 * Math.max(0, Math.min(1, (frame - lead) / frames))} />;
  }
  if (renderer === 'blender') {
    if (!isModel(name)) throw new Error('Missing Blender model for ' + name);
    const clipFrame = Math.max(0, Math.min(frames - 1, frame - lead));
    // Use a local clock so the incoming fade holds pose one, and the tail holds the last frame.
    return (
      <Freeze frame={clipFrame}>
        <OffthreadVideo
          muted
          src={staticFile('models/' + name + '.mp4')}
          playbackRate={(4 * fps) / frames}
          style={{ width: '100%', height: '100%', objectFit: 'contain' }}
        />
      </Freeze>
    );
  }
  return <Artwork name={name} t={(frame - lead) / Math.max(1, frames - 1)} />;
}
export const shot = 120;
export function Showcase() {
  const frame = useCurrentFrame();
  return <Artwork name={names[Math.floor(frame / shot)]} t={(frame % shot) / (shot - 1)} />;
}
export function Single({ name }: { name: Asset }) {
  const { durationInFrames } = useVideoConfig();
  return <Motion name={name} frames={durationInFrames} />;
}

export function Ink() {
  const { fps } = useVideoConfig();
  return <InkArtwork t={useCurrentFrame() / fps} />;
}
