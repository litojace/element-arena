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
- `storm-twins-effects-light.mp4`, `storm-twins-effects-dark.mp4` and
  `storm-twins-effects.webp`: the pair's entrance (Lightning-strike) and
  victory (Twin Spark) in a match, before and after, then on High, Low and
  with Reduce motion (`scripts/effect-sheets/`).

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
comics, so those follow by themselves. The rest are made again by script, none
painted by hand (before and after: `storm-twins-pictures.webp`):

- **Raid splash**, `src/art/raid-splash/storm-twins*` (4 cuts): the arena is the
  old painting's, the twins are cut from the rig (`scripts/boss-art/`,
  [raid-boss-splash.md](../raid-boss-splash.md)).
- **Avatars** 25, 51 (Fizz), 26, 52 (Crackle) and 77 (both):
  `scripts/avatar-art/paint.py`. Same names, themes and prices.
- **Website boss card**, `img/bosses/storm-twins`: the splash's portrait.
- **Website raid stage**, `img/raids/storm-twins-fight-*`: a new take
  (`scripts/site-clips/scenes.spec.ts`), frame 61 (`make-scenes.py`).
- **The Conductor frame**, layers `jellies`, `curls` and `low-curls`:
  `scripts/boss-frames/conductor.mjs`.

Left alone: the loading painting's reference (`scripts/loading-art/references.ts`),
needed only if a painting shows them, and the posters, which use the splash only
as a model of style.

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
