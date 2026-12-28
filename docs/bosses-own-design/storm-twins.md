# The Storm Twins, as built

Sheet B, the plug and the outlet, is what the game draws on this branch
(`apps/client/src/boss-redesign/twins-plug/`, chosen in
`boss-redesign/in-use.ts`). The fight is unchanged: hit areas, timings, damage
and warnings are the server's, and none of its files changed.

- `storm-twins-new.webp`: three chapters, five turns, beside 2.0's earlier
  pair, then the same moments of a raid.
- `storm-twins-raid.mp4` (Link Beam, the last chapter begins, Crackle falls and
  gets up) and `storm-twins-ending.mp4`. Made with
  `npx tsx scripts/boss-redesign/clip.ts <out> twins-fight plug` and
  `twins-defeat plug` (`a` draws the earlier pair).

## The joke that pays off

Once both are beaten, Fizz opens its eyes, dives into Crackle's outlet and
clicks in. Both light up once and Crackle puts up with it, until Fizz's weight
tips them over and they doze off on their side, still plugged together
(`finale.ts`, two seconds). The results picture shows them so, low enough to
be whole on a phone. With Reduce motion they lie plugged in at once.

## Their marks, for the comics

In the battle's pixels at scale 1, calm and at rest. `x` is from the twin's
middle, screen right positive; "up" is above the point on the floor under it.
A comic that sets that floor 52 below its anchor (`FLOOR`,
`cast/storm-twins-rig.ts` on the story's branch) takes 52 off every height.

| Twin, view     | Eyes, each 22 wide     | Mouth       | Cap's middle |
| -------------- | ---------------------- | ----------- | ------------ |
| Fizz, front    | x −16 and 16, up 112   | x 0, up 94  | x 0, up 183  |
| Fizz, side     | x 26, up 112 (one eye) | x 39, up 94 | x 0, up 183  |
| Crackle, front | x −9 and 22, up 106    | x 7, up 90  | x 0, up 165  |
| Crackle, side  | x 27, up 106 (one eye) | x 41, up 90 | x 6, up 166  |

Side is facing screen right; facing left mirrors `x`. The middle of the bell is
113 up. Crackle's face is off its middle in front because its pupils and face
look aside at rest. From behind neither has a face.

## Every picture that shows them

The game draws the pair live in a raid, the raid guide, the results and the
comics, so those follow by themselves. The rest, on this branch:

| Picture                                                                   | Files                                               | How                                                          | Size of the job                                                                                 |
| ------------------------------------------------------------------------- | --------------------------------------------------- | ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| Raid splash, `src/art/raid-splash/storm-twins*`                           | 1 painting, 4 cuts                                  | Painted by hand; cuts by `docs/ui-remodel/tools/boss-art.py` | Large: a new painting                                                                           |
| Avatars 25, 51 (Fizz), 26, 52 (Crackle), 77 (both)                        | 5                                                   | From the rig, as the six in `scripts/avatar-art`             | Medium: five poses and scenes                                                                   |
| Website boss card, `img/bosses/storm-twins`                               | 1, in its formats                                   | `make-images.py`, from the splash                            | Small, after the splash                                                                         |
| Website raid stage, `img/raids/storm-twins-fight-*`                       | 2 sizes, in their formats                           | `scripts/site-clips/scenes.spec.ts`, `make-scenes.py raids`  | Small: one scene, one frame picked by eye                                                       |
| The Conductor frame a player can own, `src/frames/boss-conductor-frame-*` | 3 of its 12 layers: `jellies`, `curls`, `low-curls` | `scripts/boss-frames/conductor.mjs`                          | Medium: two tiny jellies and their curls, which could take the prongs, the outlet and the cords |
| Loading painting references, `scripts/loading-art/references.ts`          | 1 reference                                         | From the rig                                                 | Small, only if a painting shows them                                                            |
| Posters, `scripts/posters`                                                | None of its own                                     | Uses the Twins' splash as its model of style                 | Nothing to do                                                                                   |

Do not show them: the README (its raid is Lumiwick), the painted stickers, and
the skills' sheet (`boss-skills/sheets/storm-twins.webp`: cymbals, chains,
batteries, no body).

On the story's branch (`claude/story-finale`), drawn live by
`cast/storm-twins-rig.ts`: `finale-evening`, `finale-home`, `finale-name`,
`finale-nobody-look`, `finale-seed` and `finale-seven-land`. They need looking
at, not painting: the new pair is taller by its cap, so check bubbles, room
above their heads, and the twins' faces (`TWIN_MOODS`).

Not checked here: Instagram, TikTok and the stores' pictures, which are other
sessions'.
