# A story backdrop made in Blender: the sample

Trail's End (chapter 1, `vale-wide`) in the look of the story's trail maps. The
game's own pictures are untouched: the panels below were taken from the real
comic with the new pictures handed to the page.

| File                            | What it shows                                                |
| ------------------------------- | ------------------------------------------------------------ |
| `panel-844x390-A-above-B.webp`  | "Plan A" at 3.4 s: A, today's backdrop, above B, the new one |
| `panel-667x375-A-above-B.webp`  | The same on a small phone                                    |
| `panel-film-A.mp4`, `-B.mp4`    | The same comic's first 6.5 s, with its layers moving         |
| `B-backdrop-full.webp`          | B alone, the whole picture                                   |
| `B-second-view.webp`            | The same model from a second camera, further east and higher |
| `trail-map-above-B.webp`        | The chapter's trail map above B (the map's sky is left out)  |
| `step-1-model-beside-today.png` | The first step: the model before any painting                |

## Making it again

Needs Python with `bpy`, `numpy`, `scipy`, `pillow` and `opencv-python`.
`scripts/trail-blender/` is an unchanged copy of the trail maps' kit
(`claude/story-trails-blender`, `ca0bd763f`); `scripts/comic-blender/` is the
comic's own part.

1. `render.py <work> trails_end mid --scale 1.6 --samples 16`, then `far` the
   same way; `clouds --scale 0.8 --samples 12 --window 0,3600,0,450`,
   `near --scale 1.6 --samples 24 --window 0,800,0,900` and
   `hole --scale 1.536 --samples 32 --window 1487.5,2112.5,657,855`.
2. `paint_scene.py <work> trails_end --layers far,clouds,mid,near,hole`
3. `ship.py <work> scripts/comic-blender/painted`
4. `look/panel.spec.ts` shows it in the real panel.
