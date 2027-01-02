# Measuring a boss's turned face in Blender

The approved front face says what a boss looks like. These scripts say where
that same face is once the head has turned: which features are seen, where they
sit, how narrow they get and which edge hides them. The models are a measure,
never the game's picture: the turned faces are drawn by hand over them.

```bash
pip install bpy scikit-image scipy pillow numpy
VISUAL_PORT=4291 npx vite --config tests/visual/vite.config.ts --port 4291 &
VISUAL_PORT=4291 npx tsx scripts/boss-redesign/face-blender/export.ts <heads>
python3 scripts/boss-redesign/face-blender/measure.py <heads> somnara <models>
python3 scripts/boss-redesign/face-blender/compare.py <out.png> <models> somnara <heads>=today
```

- `export.ts` (its page half is `../page/head-forms.ts`) samples the solid the
  game sculpts the head from, and paints the faces as they are drawn now. A new
  boss gets its entry in `HEAD_FORMS`: its solid, its views and its face.
- `measure.py` lays the front face on that solid straight from the front, turns
  it as each view does (`kit/view.ts`), renders it, and writes each feature's
  place, width and share seen to `<name>.json`.
- `compare.py` puts Blender's face beside drawn ones, with the measure's
  outlines in cyan over the drawing.

Three things of the game's own are in the model, or it would measure another
head: each view's camera (`kit/view.ts`, which looks down on most of them), the
slide that brings some faces back toward us round a body turned further
(`slid`; eyes on balls of their own go round those, `balls`), and Prismell's
glasses, a flat plate in front of its eyes (`worn`).

`../faces.ts` lays out the real bosses' faces in every state and view.
