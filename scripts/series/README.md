# The film series' studio

Makes the vertical episodes (1080x1920, 30 fps) from the game's own rigs and
rooms. Nothing here is part of the game, and nothing in the game is changed.
The sounds and music are made by code: no recordings, no services. The voices
are too, or are read by an open model on our own machine ([VOICES.md](VOICES.md)).

```bash
npx tsx scripts/series/stills.mts <folder> 7.4 11.8      # look at moments
npx tsx scripts/series/render-sound.mts <work> [style]   # sound.wav and stems
npx tsx scripts/series/record.mts <work> <out.mp4> [style] # film it (about 10 min)
npx tsx scripts/series/check.mts <work> <out.mp4> [style] # measure it
npx tsx scripts/series/check-tunes.mts <work>            # does each tune end
npx tsx scripts/series/check-faces.mts                   # does a face come apart
```

The style is how the lines are spoken: `words` (the default), `babble` or
`blend`. Only the mouths differ between the pictures.

`record.mts` keeps the frames it has made in `<work>/frames`: a stopped run
goes on where it was. After changing the picture, delete the frames it
changes first.

| Folder      | Its job                                                             |
| ----------- | ------------------------------------------------------------------- |
| `episodes/` | A scene as data: lines, beats, camera, sounds, and who stands where |
| `engine/`   | Cast, mouths, camera, light, rain, captions; `film.ts` joins them   |
| `props/`    | The box, the furniture, the tail ball                               |
| `sound/`    | Voices (`voices.ts`: one entry a champion), foley, music, the mix   |
| `voices/`   | Makes the real-word takes (Python), and checks they can be heard    |
| `renders/`  | Finished videos, one a step                                         |

A new scene in the Treehouse is a `SceneScript` and a `Stage`
(`engine/scene.ts`, `engine/stage.ts`), like `episodes/ep1/first-knock*.ts`.
`open-film.ts` names the scene to open. A new speaker needs an entry in
`sound/voices.ts`.

A line's syllables, or its take, drive both the voice and the mouth, so the
two can't drift apart.
