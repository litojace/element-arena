# The film series' studio

Makes the vertical episodes (1080x1920, 30 fps) from the game's own rigs and
rooms. Nothing here is part of the game, and nothing in the game is changed.
The bright music is cut from the season's library (`sound/library-pieces.ts`).
The sounds and all other music are made by code, but for the thunder and the rain, which
are recordings (`sound/recordings/`). The voices are finished files the owner
chose ([VOICES.md](VOICES.md)).

```bash
npx tsx scripts/series/stills.mts <folder> 7.4 11.8      # look at moments
npx tsx scripts/series/render-sound.mts <work>   # sound.wav and stems
npx tsx scripts/series/record.mts <work> <out.mp4> # film it (about 10 min)
npx tsx scripts/series/check.mts <work> <out.mp4> # measure it
npx tsx scripts/series/check-edges.mts <out.mp4>         # does the picture stop before its frame (check.mts asks it too)
npx tsx scripts/series/check-tunes.mts <work>            # does each tune end
npx tsx scripts/series/check-faces.mts                   # does a face come apart
npx tsx scripts/series/check-arms.mts                    # is an arm stretched
npx tsx scripts/series/check-roots.mts                   # does every arm come from its own shoulder, or from behind something solid
npx tsx scripts/series/check-cut-ends.mts                # does the top of a leg, the root of a tail or a shoulder's end show
npx tsx scripts/series/check-subjects.mts                # is what each shot is about in the picture, whole, from its first frame
npx tsx scripts/series/check-tails.mts                   # is each shared pose of a tail right, from every side
npx tsx scripts/series/check-film-tails.mts              # does a tail in the film go through the ground, jump, or hide its flame
npx tsx scripts/series/check-lights.mts                  # does a flame or a bead at a tail's tip go out from one frame to the next, or stay cut by the picture's edge
npx tsx scripts/series/check-shades.mts                  # does a soft shade on the ground come or go from one frame to the next
npx tsx scripts/series/check-over.mts                    # does a soft shade lie on a thing, does who was behind come before with no cut
npx tsx scripts/series/check-glides.mts                  # does what stands still go smoothly while the camera moves
npx tsx scripts/series/check-seats.mts                   # does a sitter sit on its bottom
npx tsx scripts/series/check-paws.mts                    # are paws, feet and claws the game's size
npx tsx scripts/series/check-order.mts                   # does anything lie over a near arm, show through a limb, or cut an arm at the bag
npx tsx scripts/series/check-layers.mts                  # does a limb go from behind a thing to before it in plain sight
npx tsx scripts/series/check-build.mts                   # is each arm, leg, shadow and torso built right (--poses: on the sheets)
npx tsx scripts/series/check-step-sounds.mts             # do steps sound when feet come down
npx tsx scripts/series/check-mix.mts <work>              # beds and cartoon sounds against the voices
npx tsx scripts/series/check-voices.mts <work> [<before>] # is any line quieter than its speaker, or close to the rest
npx tsx scripts/series/check-nature.mts <work>           # is the thunder with its flash, off the words, not too loud
npx tsx scripts/series/check-stretches.mts               # do the stretches pages film side by side meet
npx tsx scripts/series/check-mouths.mts                  # do the mouths say the words, on time
npx tsx scripts/series/mouth-sheet.mts <out.png> voltkit,pyranda [mood] [views] [scale] # every mouth of speech on real heads
npx tsx scripts/series/check-bands.mts                   # does the band of goggles over the lid stay round the head
npx tsx scripts/series/check-lid.mts                     # is the box shut but where the story lifts its lid
npx tsx scripts/series/check-silence.mts <work>          # no hole in the sound, and nothing at the freeze
npx tsx scripts/series/check-blinks.mts                  # does a change of face open shut eyes
npx tsx scripts/series/check-steps.mts                   # does a foot slide over the ground, a walk leave it, a run stay on it
```

`record.mts` keeps the frames it has made in `<work>/frames`: a stopped run
goes on where it was. Each frame carries the stamp of the code that drew it
(`frame-stamps.ts`, `<work>/stamps.json`): change anything that draws and the
whole film is filmed again, and `check.mts` fails on a frame older than the
code. Never copy frames from another work folder.

| Folder      | Its job                                                             |
| ----------- | ------------------------------------------------------------------- |
| `episodes/` | A scene as data: lines, beats, camera, sounds, and who stands where |
| `engine/`   | Cast, mouths, camera, light, captions; `film.ts` joins them         |
| `props/`    | The box, the furniture, the window, clouds, water                   |
| `sound/`    | Voices (`voices.ts`: one entry a champion), foley, music, the mix   |
| `voices/`   | Measures the lines' files (Python) for the mix and the mouths       |
| `renders/`  | Finished videos, one a step                                         |

A new scene in the Treehouse is a `SceneScript` and a `Stage`
(`engine/scene.ts`, `engine/stage.ts`), like `episodes/ep1/first-knock*.ts`.
`open-film.ts` names the scene to open. A new speaker needs an entry in
`sound/voices.ts`.

A line's file is measured once, and that drives the mouth, so the two can't
drift apart. `takes/takes.json` has its length and loudness
(`voices/measure_takes.py`), `takes/sounds.json` when each of its sounds is
spoken (`voices/align_takes.py`): see "The mouths say the words" in
[HANDOVER.md](HANDOVER.md).
