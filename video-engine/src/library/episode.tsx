import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { FPS, Story, StoryData } from '../Story';
import { StudioShort, shortSeconds, type ShortProps } from './Short';
import { BoldThumb, type ThumbProps } from './Thumb';
import example from './example.json';

const data = example.data as StoryData;

// Standalone entry point without dependencies on the private episode catalog.
const Episode = () => (
  <>
    <Composition
      id="StudioEpisode"
      component={Story}
      fps={FPS}
      width={1920}
      height={1080}
      durationInFrames={FPS * example.data.duration}
      defaultProps={{ data }}
      calculateMetadata={({ props }) => ({
        durationInFrames: Math.max(1, Math.round(props.data.duration * FPS)),
      })}
    />
    {/* Vertical Short cut from an episode: props = {data, from, to, hook, cta?, focus?} */}
    <Composition
      id="StudioShort"
      component={StudioShort}
      fps={FPS}
      width={1080}
      height={1920}
      durationInFrames={FPS * 8}
      defaultProps={{ data, from: 0, to: 8, hook: 'هل تعرف هذا؟' } as ShortProps}
      calculateMetadata={({ props }) => ({
        durationInFrames: Math.max(1, Math.round(shortSeconds(props) * FPS)),
      })}
    />
    {/* Bold thumbnail: props = {img, number?, line1, line2?, object?, tag?, accent?, textSide?} */}
    <Composition
      id="BoldThumb"
      component={BoldThumb}
      fps={FPS}
      width={1280}
      height={720}
      durationInFrames={1}
      defaultProps={
        {
          img: 'thumb.jpg',
          number: 10,
          line1: 'رحلتك قبل الولادة',
          line2: 'ذكرها القرآن',
          tag: 'معجزة قرآنية',
        } as ThumbProps
      }
    />
  </>
);
registerRoot(Episode);
