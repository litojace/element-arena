# What an effect costs to paint

`run.sh TREE SPEC OUT` copies the specs into TREE/scripts/effect-cost/ (don't commit that folder) and runs one. Give each tree its own `VISUAL_PORT`, and never point a running Vite at a tree you have just checked out anew. One worker and an idle machine for times; counts don't mind.

| Spec | What | Env |
| --- | --- | --- |
| `cost` | One cast of each move: pixels shaded, vertices and edge lengths by layer, each frame. OUT is a .jsonl, appended to | `GRAPHICS=low\|high`, `ONLY=mossloth,duskveil` (champion ids), `EVERY=3` (one frame in 3), `TIME=4` (also paint times, 4 repeats), `WORKERS` |
| `squad` | Four fighters casting at once, stepped. Same numbers, by who drew it with `WHO=1` | the same; `ONLY=voltkit\|auralynx`; `INNER=1` edges inside shapes; `SKIPS="whiteout,#fillEllipse"` paints each frame without one file's shapes, or one kind |
| `film` | Pixels of each move's frames, OUT is a folder. Frames nearly repeat, but dust and shake differ, so look at them, don't count them | `ONLY`, `EVERY` |
| `ab` | Old and new drawing functions, same inputs, same court: pixels that differ, paint time, covered area, vertices. OUT is a folder | `GRAPHICS` |

`ab` is the proof that a picture is unchanged. To use it for your effect: copy the old file beside the new one (`git show HEAD:…/crystal-cage.ts > …/zz-before-crystal-cage.ts`, export what you call), import both where the spec imports its pairs, and write your cases in its list. Delete the copies after. The list there now is Cindrake's fire.

**A run that was cut short leaves its Vite running, and the next run uses it, with the old code.** Before each run: `pgrep -af bin/vite`, and stop your own.

Readers (`D=folder` for edge, who and inner):
- `area.py main.jsonl ours.jsonl [id:slot]`: covered screens, peaks and vertices of each move, or its layers. Slot `2` is the third skill.
- `edge.py main.jsonl ours.jsonl` (squad, `WHO=1 TIME=4`): fits ms = area + edges, then each file's share.
- `who.py`, `inner.py`, `abl.py` (with `SKIPS`), `ab.py FOLDER`, `film.py A B [crops]`.

Model at Low here: 11.5 ms a million pixels covered, 39 a million pixels of edge across, 28 down. This container paints without a GPU; not measured on a phone.

`raw/`: `area-*`: 18 kits, main 20cbd7ec and the joined branch of 23 Dec, before any lightening; `e-*`: the squads those edges were fitted on (joined b76f0294).
