# رحلة نَفَس واحد

An 87-second science pilot with one continuous Kore performance in simple Modern Standard Arabic. The master uses 1920×1080 at 30 fps. The 16 shots are timed to the narration. A shortened composition named Proof is for visual inspection only.

## Materials

The public source excludes the private recordings, captions, script, generated media and exported videos. Restore the following files in the video-engine checkout to render the episode.

| Path | Purpose |
| --- | --- |
| public/pilot/dawn.png | Original empty room generated with ChatGPT. The cup is a separate Three.js lathe mesh. |
| public/pilot/lift.mp4 | Eight-second 1280×720 Veo reconstruction from Google Flow, muted in the edit. |
| public/pilot/mix.wav | Stereo master with Kore narration, original procedural score and Foley. |
| public/pilot/captions.json | Reviewed pairs of time in seconds and Arabic caption. An empty final cue clears the text. |
| public/models/{lungs,blood,flow,elbow}.mp4 | Blender footage from the library. The flow shot uses the vessel interior. |

The Blender plates used for the pilot are previews, upscaled to the delivery frame. The models and diagrams simplify shape, color and scale. The molecule and protein views illustrate binding conceptually, without claiming a measured molecular structure. No historical footage is represented.

## Build

Run from video-engine with npm dependencies installed. Use Python 3 with NumPy and have FFmpeg, FFprobe and the Cairo font resources available. The optional score rebuild reads the private uninterrupted signed little-endian 24 kHz mono Kore master at out/pilot/kore/chunk_01.pcm. It applies a 1.14 tempo factor preserving pitch and starts the voice after 650 milliseconds. The mastered WAV is sufficient to render without the original voice recording.

```sh
python3 src/library/pilot/subtitles.py
npx remotion render src/library/pilot/index.jsx Breath out/pilot/Breath.mp4 --gl=swangle --concurrency=4 --crf=16 --audio-bitrate=256k --overwrite
python3 src/library/pilot/verify.py
```

For a visual proof, substitute Proof for Breath and use a different destination. The optional score generator is `python3 src/library/pilot/score.py`. Changing the narration requires retiming the cues, shot boundaries and verification points.

## Scientific references

The route through the alveoli, hemoglobin and the bloodstream follows the US National Heart, Lung, and Blood Institute’s [What Breathing Does for the Body](https://www.nhlbi.nih.gov/health/lungs/breathing-benefits) and [How Blood Flows through the Heart](https://www.nhlbi.nih.gov/health/heart/blood-flow). The sequence follows one possible destination of inspired oxygen. It does not specify how long a single molecule takes to reach a muscle.

## Local source bundle

Unzip the private source bundle and run `npm ci` inside its video-engine folder. It includes the image, video plates, untouched voice recording, mix and captions required for this cut. No Gemini access or Flow credits are needed to re-render the existing version. Run `python3 src/library/pilot/package.py` in the original checkout to refresh this local bundle. Keep it out of public version control.
