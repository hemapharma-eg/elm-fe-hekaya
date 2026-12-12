import { Ink } from './Motion';
import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { names } from './assets';
import { Single, Showcase, shot } from './Motion';
const format = { width: 1920, height: 1080, fps: 30 };
const Assets = () => (
  <>
    <Composition {...format} id="Ink" component={Ink} durationInFrames={240} />
    <Composition {...format} id="Library" component={Showcase} durationInFrames={shot * names.length} />
    {names.map((name) => (
      <Composition
        key={name}
        {...format}
        id={name}
        component={Single}
        durationInFrames={shot}
        defaultProps={{ name }}
      />
    ))}
  </>
);
registerRoot(Assets);
