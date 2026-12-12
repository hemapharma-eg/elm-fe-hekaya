# العلم في حكاية · Elm Fe Hekaya

An Arabic science-video library and Remotion episode renderer. Browse 50 animated scenes, assemble a storyboard against one narration recording, and add new shot descriptions when a topic needs custom art.

## Get started

Use Node.js 22 or newer and npm. From the checkout, run

```sh
cd video-engine
npm ci
npm test
```

Open `out/library.html` in a browser. Search in Arabic or English, filter by category, choose a duration and scrub a scene. The vector scenes and the pen-and-ink balance work offline. Blender clips and the optional Arabic demo link require local rendering first.

To preview an example in Remotion Studio, run

```sh
npx remotion studio src/library/episode.tsx --props=src/library/example.json
```

The example is silent. Keep a finished recording under `video-engine/public/` and use its path relative to that folder in `data.audio`. The renderer plays it once across all shots. The public project excludes private episodes, the desktop app, recordings and rendered media.

See the [production guide](video-engine/src/library/README.md) for scene names, the storyboard workflow, Blender and FFmpeg renders, Arabic demo narration, and source labeling.
