import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { FPS, Story, StoryData } from '../Story';
import example from './example.json';

// Standalone entry point without dependencies on the private episode catalog.
const Episode = () => (
  <Composition
    id="StudioEpisode"
    component={Story}
    fps={FPS}
    width={1920}
    height={1080}
    durationInFrames={FPS * example.data.duration}
    defaultProps={{ data: example.data as StoryData }}
    calculateMetadata={({ props }) => ({
      durationInFrames: Math.max(1, Math.round(props.data.duration * FPS)),
    })}
  />
);
registerRoot(Episode);
