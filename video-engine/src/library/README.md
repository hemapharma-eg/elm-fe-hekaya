# العلم في حكاية — Animation library

Open `out/library.html` in a browser. Select a shot, change its duration and scrub. Copy the JSON into the scenes array of a StudioEpisode props file. Times are absolute seconds. See example.json for a two-shot test without audio. For voiceover, set data.audio to the narration path relative to public and match shot boundaries to the recording. Existing captions and overlays are supported. The Studio desktop editor does not yet have an animation picker.

Available names in preview order are blood, helix, synapse, seed, observer and eclipse. The illustrations are schematic and do not represent measured scales or rates. Artwork accepts normalized progress t and an optional transparent background. Each shot uses its own clock. The 25 fps episode renderer holds the opening pose during the incoming fade. The independent 30 fps preview uses four seconds per shot.

Run from video-engine using the installed dependencies.

```sh
node src/library/build.cjs
mkdir -p out/empty-public
node_modules/.bin/remotion render src/library/render.tsx Library out/library-preview.mp4 --public-dir=out/empty-public --overwrite
python3 src/library/narrate.py
node_modules/.bin/remotion still src/library/episode.tsx StudioEpisode out/check.jpg --props=src/library/example.json --frame=145
blender -b -t 4 --python-exit-code 1 -P src/library/helix.py
```

For a single animation replace Library with its lowercase name and change the output filename. Use a separate output file for each render. The optional narrated preview uses macOS Majed and FFmpeg, one 5.2-second segment per line in arabic.json. Keep the order aligned with assets.tsx. The script rejects voice clips longer than five seconds. Production voice settings are independent.

Helix.blend is a separate editable model with a camera, lights and a 120-frame rotation. Open in Blender and play frames 1–120. The generator resets the open scene, so only run it in a fresh background process. The catalog uses a lightweight SVG projection.
