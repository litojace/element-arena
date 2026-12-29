# TussleTails in 3D: the trial

A small playable page for judging whether the game could move to 3D: Voltkit,
one corner of Lily Marsh, three attacks and training dummies, seen from a
slanted camera. It is apart from the game: nothing here is built, tested or
shipped with it.

## Run it

```bash
npm install                    # three, esbuild
node build.mjs --minify        # the page, into dist/
node tools/input-check.mjs     # plays it with real touches, keys and a mouse
node tools/play.mjs shots 844x390@2 "slam=wait:0.5+use:storm+wait:1.4"
node tools/clip.mjs frames 0 1 # films a short fight, frame by frame
```

The models are made by Python in Blender (`bpy` 5.3.1, numpy, scikit-image,
Pillow), run inside `blender/`:

```bash
python build_voltkit.py 2048        # out/voltkit.{glb,webp}, about 30 s
python build_marsh.py 2048          # out/marsh.{glb,webp}, about 35 s
python -m marsh.ground 2048         # out/ground.webp, out/land.bin, about 20 s
```

`voltkit-face.png` and the attack icons come from the game's own drawings:
`tools/face-atlas.ts`, `tools/skill-icons.ts`.

## What is where

| Folder             | Job                                                               |
| ------------------ | ----------------------------------------------------------------- |
| `blender/kit/`     | sculpting (distance fields), meshes and UVs, painting, export     |
| `blender/voltkit/` | his shape, paint, bones and clips                                 |
| `blender/marsh/`   | the court's pieces, and the ground                                |
| `page/src/hero/`   | playing his clips, face, and the lag of ears, scarf, wings, tail  |
| `page/src/world/`  | terrain, grass, water, plants, light; `layout.json` places it all |
| `page/src/combat/` | attacks, lightning, sparks, the dummies                           |
| `page/src/render/` | toon shading, ink line, bloom and grading, graphics levels        |
| `page/src/hud/`    | controls and marks in the game's Poster look                      |

`world/layout.json` is read by both Python and the page, so what is painted
and what stands there agree. Models and land travel as JSON (`build.mjs`
packs, `assets.ts` unpacks), since the page's host serves no `.glb`.

## Where things come from

- Models, textures and animations: made here, by these scripts.
- The face sheet, attack icons and sounds: the game's own. The sounds' CC0
  sources are in `apps/client/src/sounds/skills/CREDITS.md`.
- Anton and Archivo: SIL Open Font License. Three.js and esbuild: MIT.

## Different from the game

Cooldowns are shorter (Static Lance 5 s, Thunderstorm 11 s; the game has 8
and 20), so there is more to see. The dummies get up again, and one that is
hit from close by whirls round and bonks him. The sound sheet is only Voltkit's.
