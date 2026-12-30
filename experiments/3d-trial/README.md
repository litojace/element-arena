# TussleTails in 3D: the trial

A small playable page for judging whether the game could move to 3D: Voltkit,
one corner of Lily Marsh, three attacks and training dummies, seen from a
slanted camera. It is apart from the game: nothing here is built, tested or
shipped with it.

## Where we stopped (29 Dec 2026, Pacific)

The owner paused the 3D trial to keep tokens for 2.0. Nobody continues it until
they say so.

**Done and looked at:** Anime's eyes; fingers and toes; the rounder, shorter
muzzle; shut eyes that are bare skin with a line, no disc; smooth cheeks (the
fluff is gone); a soft elbow when he throws. His mouth is numbers, not pictures
(`page/src/hero/mouth-shape.ts`): 14 moods and 8 speech sounds. The body is
34,782 triangles.

**Built, not finished:**

- He talks (`page/src/talk/`): a line becomes timed sounds, with lips, words in a
  bubble, a voice made in the page, and a Chat button. `tools/speech-check.ts`
  passed. Nobody has listened to the voice; it was made louder in the last change.
- The page's code now starts with Anime and the lower camera, and has a camera
  button. **The private page is not updated: it still shows version B.**
- `tools/input-check.mjs`: in its last run "D walks him right", "L calls the
  storm" and "the storm hurts a dummy" failed. A separate probe saw D walk him,
  so it may be the check's own timing here, but the cause is not found. Start
  with this one.
- `tools/clip.mjs` and `clip-sound.mjs` share `film.mjs`; since that split no new
  clip was made. `out/anime-play.mp4` is older than the nose, mouth and talking.

**Still open:** plumper hands, if the owner wants them; the clip with sound; the
private page; any real phone.

## Run it

```bash
npm install                    # three, esbuild
node build.mjs --minify        # the page, into dist/
node tools/input-check.mjs     # plays it with real touches, keys and a mouse
node tools/play.mjs shots 844x390@2 "slam=wait:0.5+use:storm+wait:1.4"
node tools/clip.mjs frames 0 1 # films a chat and a short fight, frame by frame
node tools/clip-sound.mjs a.wav # and what the page plays meanwhile
node tools/face-sheet.mjs m.png moods  # every mood, or sounds, side by side
npx tsx tools/speech-check.ts  # his lips fit his lines
```

The models are made by Python in Blender (`bpy` 5.3.1, numpy, scikit-image,
Pillow), run inside `blender/`:

```bash
python build_voltkit.py voltkit_b   # out/voltkit_b.{glb,webp}, version B, about 35 s
python build_voltkit.py voltkit     # out/voltkit.{glb,webp}, version A, about 30 s
python -m voltkit_b.check           # measures B's limbs and feet in every clip
python build_designs.py mochi        # out/design_mochi.{glb,webp}; anime, plush, pilot too, about 40 s each
python build_marsh.py 2048          # out/marsh.{glb,webp}, about 35 s
python -m marsh.ground 2048         # out/ground.webp, out/land.bin, about 20 s
```

`voltkit-face.png` and the attack icons come from the game's own drawings
(`tools/face-atlas.ts`, `tools/skill-icons.ts`); version B's face is drawn for
him by `tools/face-atlas-b.ts`.

## Two Voltkits

Version A is the 2D drawing turned solid. Version B is his own design in 3D: a
small animal a little over two heads tall, with a neck, forearms, haunches
and hocks, a real muzzle, and anime eyes and light. The page shows them with
`?hero=b` and `?hero=a`. `out/voltkit-2d-a-b.png` puts them side by side
(`node tools/sheet.mjs`). B plays A's clips through its own arms and legs; only
its stride is its own (`blender/voltkit_b/clips.py`).

## Four Voltkits to choose from

The owner found B too much like a real animal, and wants short, round ones that
start from the 2D drawing. `blender/designs/table.py` holds all four as numbers
(1 Mochi, 2 Anime, 3 Plush, 4 Little pilot); one set of modules sculpts, dresses
and paints them. The owner chose number 2, Anime (29 Dec 2026). He has bones and
version A's clips, fitted to short arms under a big head
(`blender/designs/rig.py`, `clips.py`), and is who the page shows. The other
three stand still. The camera is low (34°), which shows more of his face;
`?view=usual` starts with the game's 43°. The pictures:

```bash
npx tsx tools/face-atlas-designs.ts            # their eyes and mouths
node tools/sheet-designs.mjs sheet.png         # out/voltkit-designs-sheet.jpg
node tools/lineup.mjs marsh.png                # out/voltkit-designs-marsh.jpg
node tools/gaze-check.mjs a                    # his face stays level in play (a, b or anime)
node tools/turn.mjs t.png anime run:0.13      # every 15 degrees, level and from above, in any clip
```

### The rule for every champion in 3D: profile first

The 2D drawing gives the front only. An eye laid on a curved face from that
drawing bulges in profile, as Voltkit's first ones did (the owner, 29 Dec 2026:
"chắc là do làm theo mẫu 2D nên mẫu 3D m chưa cân nhắc tới hóc mắt ha"). So
before modeling, plan from the side and the three-quarter view:

1. **Eye sockets.** A shallow hollow in the head, the eye seated in it, lid and
   brow above, cheek below. From 30 to 45 degrees some face shows beyond the far
   eye, so the eye is never his outline; past the side the cheek hides it
   (`Eye.temple`, `Shape._orbits` and `_temples`).
2. **Muzzle and nose** stand in front of the eyes in profile.
3. **Cheeks** are part of the head: one round curve. Fluff on them
   read as a small hand in profile, so he has none.
4. **How each part attaches:** ears, arms, legs, tail, wings.
5. **Light.** Flat anime tones show every dent, so the skin's normals are evened
   (`Design.even`, `Head.calm`).
6. **The mouth rests closed** and opens for a throw, a call, a hit or a cheer
   (the owner, 29 Dec 2026). Any mouth turns into any other
   (`page/src/hero/mouth-shape.ts`).

Then look at the profile first, and at the front last: `tools/turn.mjs`.

### Hands and feet

The owner asked for hands and feet redesigned to suit him, "bàn tay với những
ngón tay tương tác hợp lý luôn" (29 Dec 2026). Each hand has a soft palm, three
plump fingers and a short thumb, each with a bone (`blender/designs/hand.py`).
The game's 2D mitts have no thumb; he has one because a hand without it cannot
hold anything. The clips stop at the wrist, and `page/src/hero/hands.ts` does the
rest: at ease while he stands, fists while he runs, closed round the light as he
winds up, wide open as he lets go, fists in the air when he wins.

Each foot is a heel, a ball and three round toes, with pink pads underneath. When
the heel rises the toes bend and stay flat (`blender/designs/stance.py`);
`python check_feet.py anime` fails if a sole sinks. Hands and forefeet are meshed
finer than the rest, in one unbroken skin (`blender/kit/lens.py`).
`out/anime-hands-feet.jpg` shows them.

`kit/mesh.py` now enlarges what it gives QuadriFlow, which refused small shapes.
Versions A and B and the other three designs were built before that: their
files are as they were, and a new build of them may mesh a little differently.

The budget is about 37,000 triangles for a fighter's body, what B has. The owner
played the page with B on a Galaxy S26 Ultra and found it smooth (29 Dec 2026);
that is a top phone and says nothing about a mid-range one, and the four designs
have run on no phone yet. Standing hair (`page/src/render/velvet.ts`) draws the
hairy part of the body again for every layer, on top of that:

| Design         | Body   | Hair, drawn every frame |
| -------------- | ------ | ----------------------- |
| 1 Mochi        | 31,124 | none                    |
| 2 Anime        | 34,782 | none                    |
| 3 Plush        | 34,170 | 347,264 (16 layers)     |
| 4 Little pilot | 36,960 | 90,064 (26 layers)      |

So Plush needs a lighter coat (fewer layers, or none at play distance) before he
could go into a match.

## What is where

| Folder                           | Job                                                               |
| -------------------------------- | ----------------------------------------------------------------- |
| `blender/kit/`                   | sculpting (distance fields), meshes and UVs, painting, export     |
| `blender/voltkit/`, `voltkit_b/` | each version's shape, paint, bones and clips                      |
| `blender/designs/`               | the four short, round Voltkits, as one table and its modules      |
| `blender/marsh/`                 | the court's pieces, and the ground                                |
| `page/src/hero/`                 | playing his clips, face, and the lag of ears, scarf, wings, tail  |
| `page/src/world/`                | terrain, grass, water, plants, light; `layout.json` places it all |
| `page/src/combat/`               | attacks, lightning, sparks, the dummies                           |
| `page/src/render/`               | toon shading, ink line, bloom and grading, graphics levels        |
| `page/src/hud/`                  | controls and marks in the game's Poster look                      |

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
