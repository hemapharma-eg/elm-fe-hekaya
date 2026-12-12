# Animation library

## Plan an episode

1. Run `npm test` from `video-engine` and open `out/library.html`. The catalog and the existing desktop Studio are separate interfaces.
2. Pick a scene and a style. The duration control changes the preview speed. With no recording loaded, it also sets the next shot length.
3. To match an approved voice, expand **توقيت المشاهد على تسجيل صوتي واحد** and select one recording. The browser uses a temporary local URL. Keep a copy with the same filename inside `public/` for the renderer. Pause the recording at the end of each shot and add the animation. These marks replace the preset durations. The last shot must reach the end of the audio.
4. For an idea that needs new art, enter a description in **مخطط الحلقة**. An unfinished plan saves as `storyboard.json`. Replace custom descriptions with finished shots before rendering. Save before leaving the page. Plans are held in memory and the catalog does not reimport them.
5. A completed sequence saves as `episode.json`. Put it in `out/` and render with the command below. Captions and overlays use the existing Story format. The exports use the cinematic preset, which shortens dissolves and omits dust, grain and the progress bar.

```sh
npx remotion render src/library/episode.tsx StudioEpisode out/episode.mp4 --props=out/episode.json
```

Use **Kore** for production narration in simple Modern Standard Arabic (الفصحى المبسّطة). Use short sentences and familiar words, with clear pronunciation and a warm documentary tone. Use the same register for titles and captions. The offline Majed samples are timing references only.

Keep one narrator and one approved master recording across styles. If a word changes, match the new take to the surrounding performance and check its timing. The renderer never synthesizes or changes the narrator. A different recording or a new speech generation can change delivery.

## Cinematic tools (December 2026)

Set these in `data` of `episode.json`. Run `node src/library/pace.cjs out/episode.json` before rendering.

| Need | How |
| --- | --- |
| Something new on screen every 3–4 s in the first minute | `"punch": true` gives long shots a new framing every ~3 s until 60 s (`{"until": 60, "every": 3}` to change). `pace.cjs` lists every gap longer than 4 s and exits with an error. |
| One cinema look for every shot | `"finish": true` adds one colour style, dark corners, light grain and a slow push-in on 3D, animation and footage shots. Options: `{"grade": "warm" \| "cool" \| "neutral", "grain": 0.06, "vignette": 0.5, "push": 0.06}`. |
| Miracle number card + counter | Overlay `{"kind": "miracle", "from": 20, "to": 23, "n": 3, "total": 10, "title": "..."}`. After the first card, a small "المعجزة ٣ من ١٠" counter stays at the top right. |
| Free real footage that fills the screen | Scene `{"footage": "stock", "file": "pexels/sea.mp4", "credit": "Pexels · name", "source": "link", "rights": "Pexels license", "from": 0, "to": 4}`. Stock, reconstruction (Flow) and simulation clips now fill the screen. Archive clips keep their whole frame over a blurred copy. Override with `"fit": "cover" \| "contain"` and `"focus": "50% 30%"`. |
| 3D womb stages (Three.js, no model files) | Scene `{"three": "nutfa" \| "alaqa" \| "mudgha" \| "izam" \| "lahm", "from": 0, "to": 4}`. Label defaults to "تصوير توضيحي · <stage>". Set `"label": false` to hide it. Render with `--gl=angle` on the Mac. |
| Dive from big to tiny ("powers of ten") | Scene `{"dive": [{"draw": "galaxy", "label": "مجرتنا"}, {"draw": "earth", "label": "الأرض", "scale": "١٢٧٤٢ كم", "at": [46, 44]}, {"draw": "skin"}, {"draw": "cell"}, {"draw": "dna"}], "from": 0, "to": 15}`. Built-in drawings: galaxy, earth, skin, cell, dna, sea, leaf. A level can also be `"img"` (a picture in `public/`) or `"animation"` (any library scene). `at` is the point the camera dives into. For the most realistic look, use public-domain NASA photos (for example Blue Marble) as `img` for the space levels. |
| "Quran then, science now" timeline | Overlay `{"kind": "timeline", "from": 40, "to": 50, "title": "...", "items": [{"at": 40.5, "year": "قبل ١٤٠٠ سنة", "text": "...", "quran": true}, {"at": 43, "year": 1677, "text": "...", "who": "..."}], "gap": {"at": 46, "text": "أكثر من ١٢٠٠ سنة"}}`. |
| Old belief vs true science | Overlay `{"kind": "myth", "from": 60, "to": 67, "myth": "...", "truth": "...", "truthAt": 63}`. The belief is stamped "خطأ", then the science card slides in. |
| Spinning 3D globe | Scene `{"globe": {"route": true, "highlight": ["EGY"], "points": [{"lat": 30.04, "lon": 31.24, "name": "القاهرة", "at": 1, "home": true}, {"lat": 52.0, "lon": 4.36, "name": "دلفت · هولندا", "at": 5}]}, "from": 0, "to": 12}`. The globe turns to each place at its `at` second, and a gold route arcs between places. |

Quiz cards now default to Fusha ("توقّع أنت 🤔", "اكتب إجابتك في التعليقات قبل أن تعرف 👇").

**Vertical Shorts from the episode.** `StudioShort` (1080×1920) replays the episode's own shots, voice and music between `from` and `to`. It adds a hook card, big three-word captions and a subscribe end card. `focus` picks the part of the wide picture that stays in view: 0 = right edge, 0.5 = middle, 1 = left edge.

```sh
npx remotion render src/library/episode.tsx StudioShort out/short1.mp4 --props=out/short1.json
# short1.json: {"data": <episode data>, "from": 95, "to": 124, "hook": "قلبك ينبض قبل أن تولد", "cta": "الحلقة كاملة على القناة", "focus": 0.5}
```

**Bold thumbnail.** `BoldThumb` (1280×720): one huge number, 2–3 big words, an optional cut-out object (PNG with a transparent background) and strong contrast.

```sh
npx remotion still src/library/episode.tsx BoldThumb out/thumbnail.png --props='{"img":"ep26/pics/012.jpg","number":10,"line1":"رحلتك قبل الولادة","line2":"ذكرها القرآن","tag":"معجزة قرآنية"}'
```

## Shot bank

Look here before paying for a new Flow clip. Add every good clip that could fit another episode.

```sh
node src/library/shotbank.cjs find قلب نبض
node src/library/shotbank.cjs add ~/flow/03_heart.mp4 body "قلب جنين ينبض بضوء دافئ" --model veo-3.1-lite --episode 26 --tags "قلب,نبض,جنين" --rights "Google Flow output"
node src/library/shotbank.cjs used shotbank/body/03_heart.mp4 27
```

Categories: body, space, sea, earth, weather, plants, animals, history, people. The files and `shotbank.json` sit in `public/shotbank/`, which stays private (never committed).

## Scene directory

| Group | Scene names |
| --- | --- |
| Anatomy | blood, lungs, heart, iris, elbow, drum, valve, swallow, pulse, skin, stomach, blink |
| Cells and molecules | helix, division, osmosis, diffusion, channel, enzyme, vesicle, chromosomes |
| Neuroscience | synapse, bridge, reflex, eeg, dendrite, vision |
| Astronomy | eclipse, orbit, lunar, expansion, comet, redshift |
| Nature | seed, bee, ant, butterfly, fish, flower |
| Characters | observer, walk, read, write, teach, potter |
| History | clock, wheel, sail, scroll, balance, astrolabe |
| Seas and earth | barrier, deepsea, mountain, plates |
| Weather and wind | rain, storm, pollen |
| More space | starbirth, shield, sunpath |
| More body | fingerprint, pain, forelock |

The drawings are explanatory sketches. Size, color, geometry and rate are simplified. Review each illustration and spoken line against the episode's sources before publication. These assets are unsuitable for diagnosis or quantitative simulation.

Use absolute seconds in `data.scenes`. Remotion maps each shot onto its own clock at 25 fps. A scene can use an SVG, an editable 3D model rendered to a local clip, a hand-drawn sequence, or footage. For example,

```json
[
  {"animation":"balance","renderer":"ink","from":0,"to":8},
  {"animation":"heart","from":8,"to":13},
  {"animation":"blood","renderer":"blender","from":13,"to":17},
  {"footage":"simulation","model":"flow","from":17,"to":23}
]
```

Use the pen and scale to pose a question, then let movement explain it. Change visual treatment when the subject needs a different view. For an archive sequence, retain the source's aspect ratio and historical context. Label reconstructions explicitly. Keep recurring colors, Arabic typography, narration and sound levels consistent. Avoid switching styles on a timer.

## Render examples

Use the installed Remotion CLI, FFmpeg and FFprobe. The first browser render may download Chromium. Run the following commands from `video-engine`.

```sh
mkdir -p out/empty-public
npx remotion render src/library/render.tsx Library out/library-preview.mp4 --public-dir=out/empty-public --overwrite
npx remotion render src/library/render.tsx Ink out/Ink.mp4 --public-dir=out/empty-public --overwrite
npx remotion still src/library/episode.tsx StudioEpisode out/check.jpg --props=src/library/example.json --frame=145
```

For a single vector scene, replace `Library` with its lowercase identifier and change the output file. The 50-shot preview runs for 200 seconds at 30 fps. On macOS, generate the optional 260-second Majed preview with `python3 src/library/narrate.py`. Local voice samples are cached in `out/speech`. Each clip has a 5.2-second slot. The script tries progressively faster speech for long lines and stops if none fits. Regenerate the silent preview whenever assets or their order change.

## Blender production

Use Blender 5.2, Python 3, FFmpeg and FFprobe. Run the generators only in new background processes. They reset the scene and write generated model files under `out/`. Keep hand-edited versions in a separate folder. The standard models have 120 frames at 30 fps. The cinematic vessel shots have 144 frames at 24 fps.

```sh
blender -b -t 6 --python-exit-code 1 -P src/library/models.py
blender -b -t 6 --python-exit-code 1 -P src/library/helix.py
python3 src/library/produce.py --draft
python3 src/library/produce.py --model flow --draft
python3 src/library/produce.py --model macro --draft
npx remotion render src/library/episode.tsx StudioEpisode out/cinema.mp4 --props=src/library/cinema.json
```

The first two commands create editable models and inspection frames. The DNA study is an independent Blender file. The standard production batch generates blood, lungs, elbow, synapse and orbit. Use `--model lungs`, for example, to render just one. The additional `flow` shot places a fixed camera inside a vessel. The `macro` shot follows a white cell. Motion is procedural. The cells do not calculate real fluid forces or collisions.

Draft mode uses 960×540 for the five standard models and 768×432 for the vessel. Omit `--draft` to render 1920×1080 at higher sample counts. A finished clip replaces the previous MP4 in `public/models/` only after duration and frame-count checks. The catalog opens these files relative to its own location.

To test the five standard models with one continuous Arabic demo recording after rendering the standard batch, run

```sh
python3 src/library/narrate.py --audio-only
python3 src/library/model_demo.py
```

## Archival footage and reconstructions

Use **إضافة مقطع أرشيفي أو إعادة تمثيل** in the catalog, choose a local file and set its in-point. Keep local video files in `public/`. Use the actual source credit, source location and verified reuse terms for every archival clip. The renderer checks that all three fields are present and displays the credit. It cannot authenticate provenance or check usage rights. A public link alone does not document reuse rights. The example below uses placeholder metadata for illustration.

```json
[
  {"footage":"archive","file":"archive/clip.mp4","start":2,"credit":"Collection and date","source":"Catalog entry URL","rights":"License or permission record","from":0,"to":6},
  {"footage":"reconstruction","file":"recreation.mp4","from":6,"to":12}
]
```

Use a source clip long enough for `start` plus the shot duration. These video tracks are muted to preserve the narration. The renderer plays archival video at native speed and retains its aspect ratio. Never use an archive label for a generated scene.

## Extend the library

Create a deterministic React component receiving normalized time `t` between 0 and 1. Register it with Arabic and English titles in `assets.tsx`, include it in one category in `groups.ts`, and add the matching narration line to `arabic.json` in the same order. Run `npm test`. It checks six poses per scene, category coverage, voice order, model IDs and timeline export, then builds the offline catalog.
