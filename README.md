# العلم في حكاية · Elm Fe Hekaya

Reusable Remotion animations for Arabic science videos. The six scenes cover blood flow, DNA rotation, neural transmission, germination, an astronomer and a solar eclipse. The Blender script builds an editable 3D DNA model.

## Quick start

From a checkout with Node.js and npm installed, run

```sh
cd video-engine
npm ci
node src/library/build.cjs
```

Open `out/library.html` to preview, scrub and copy a scene definition. The Arabic video link works after rendering the preview and running the optional macOS narration script.

For the standalone episode example, run

```sh
npx remotion studio src/library/episode.tsx --props=src/library/example.json
```

The example is silent. To use your own narration, put a recording under `video-engine/public/` and set `data.audio` in a local copy of the props to its relative path. Adjust the duration and scene boundaries in seconds.

See the [library guide](video-engine/src/library/README.md) for rendering, local Arabic speech and Blender instructions. Private recordings, episode scripts, desktop app files and generated exports are excluded.
