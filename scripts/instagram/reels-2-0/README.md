# The Reels of update 2.0

Six short upright films for people who have never seen the game: the picture
alone says what it is in the first seconds, and each ends on "Play free".
Nothing here posts anything, and nothing filmed here is shown before 2.0 is
out and the owner has approved it. The films go to `reels-2-0/` (not
committed; `REEL_OUT` for another folder).

The fights are real: `cast.ts` plays them on the game's own server code with
its bots, and `record.spec.ts` replays them in the real client, one stopped
frame at a time, at High graphics. The game only runs held sideways, so the
Reel is the middle of a sideways screen filmed 1920 pixels high.

| File                                                | Its job                                                                                  |
| --------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `plan.ts`                                           | the frame, the filmed page, the folder                                                   |
| `scene.ts`                                          | what a fight is, as data                                                                 |
| `scenes.ts`, `raid-scenes.ts`, `champion-scenes.ts` | each fight: who, where, what is cast, the camera                                         |
| `play.ts`                                           | plays one fight; `leash.ts` keeps everybody in the picture, `boss.ts` a raid boss on cue |
| `cast.ts`                                           | plays each fight: its `seed`, or the best of many                                        |
| `camera.ts`                                         | the upright picture's camera, for the film and for the casting                           |
| `record.spec.ts`                                    | films them (`SCENES=a,b`, `STILLS=6` for a few frames)                                   |
| `lineup-layout.ts`, `lineup.ts`                     | films all 18 champions on the game's rig                                                 |
| `lineup_film.py`                                    | measures those films: feet, reach, how much shows                                        |
| `lineup-picture.py`                                 | one element at a time, snapping on the song's beat                                       |
| `lineup_shadow.py`                                  | the one soft shadow under each                                                           |
| `beats.ts`                                          | a song's beats in the Reel's frames                                                      |
| `words.ts`, `draw.ts`                               | the lines, bands and end card, and their pictures                                        |
| `reels.ts`                                          | the Reels as data: shots, lines, song, end card                                          |
| `quiet.ts`                                          | the filmed fight with only its own move and its boss left to hear                        |
| `game-sound.ts`, `sound.spec.ts`                    | plays that through the game's own audio code, and the song                               |
| `mix.ts`                                            | the song, the fights under their pictures, the few other sounds                          |
| `timing.ts`                                         | when each shot shows                                                                     |
| `edit.ts`                                           | joins it all into `<reel>.mp4`                                                           |

`openFight`, the words' look and the sound tools are Reel 30's
(`../launch-reel/`); the sound's level is `../level.ts`.

## Reel 1

The moon lands on a beat (`BLOW` in `reels.ts`), and every cut and snap after
it falls on one. The fights show only their art: no names, health bars,
numbers, rings, combo targets or status dots (`../launch-reel/bare-fight.ts`); an ultimate's name stays only where it is clear of every face
(`ultNames` in `scenes.ts`). To choose another take, drop the scene's `seed`
and give `cast.ts` a number of seeds to try.

```bash
export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
npx tsx scripts/instagram/reels-2-0/cast.ts 1 roster-duel,roster-brawl
SCENES=roster-duel,roster-brawl npx playwright test --config scripts/instagram/reels-2-0/playwright.config.ts record.spec.ts
npx tsx scripts/instagram/reels-2-0/lineup.ts
npx tsx scripts/instagram/reels-2-0/draw.ts 1-roster
python3 scripts/instagram/reels-2-0/lineup-picture.py
REELS=1-roster npx playwright test --config scripts/instagram/reels-2-0/playwright.config.ts sound.spec.ts
npx tsx scripts/instagram/reels-2-0/edit.ts 1-roster
```

Any other Reel is the same without its line-up: `cast.ts`, `record.spec.ts`,
`draw.ts`, `sound.spec.ts`, `edit.ts`.

## Reel 2

Four friends (Easy bots, basic attacks only, on a leash) against each of the
seven raid bosses, one attack each, two for the first and the last. The boss
stands where `raid-scenes.ts` puts it and attacks only on cue, so each blow
falls two beats after its cut. Prismell's is its light shield bursting: the
script answers the relay at once, as if the party had carried the light over.
