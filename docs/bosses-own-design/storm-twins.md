# The Storm Twins, as built

**Two living umbrellas** are what the game draws on this branch
(`apps/client/src/boss-redesign/twins-umbrella/`, chosen in
`boss-redesign/in-use.ts`). The fight is unchanged: hit areas, timings, damage
and warnings are the server's, and none of its files changed. They replace the
plug and its outlet, described below.

- **Fizz** is yellow, flung open and hopping on its crook, giddy.
  **Crackle** is blue, half shut, tall and dripping, sulking in a puddle. Each
  is told by outline alone.
- Look `umbrella` in the boss scripts draws them from the code,
  `umbrella@shipped` from the shipped picture.

## Their anatomy

- The crook carries the weight. The pole is one straight line from the tip to
  the crook in every pose, and a side's eight ribs are one length.
- The whole face stays on the cloth, however it is turned or squashed. No
  pointed teeth in any mood, and no red in Crackle's mouth.
- `tests/unit/boss-redesign-twins-umbrella.test.ts` holds all of it.

## What the fight does with them

| Moment          | What they do                                                                                                                                                                                                     |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Link Beam, far  | Their tips lean together and each crook comes round to the other. The rope is tied to the crooks and runs low along the lane that hurts, round a post too. A forked bolt jumps from tip to tip, about 3 a second |
| Link Beam, near | They hook their crooks together and lean out. No rope is drawn between them, only the current over them                                                                                                          |
| Polarity        | Fizz is flung open and Crackle folds, for as long as the raiders are marked                                                                                                                                      |
| Anger           | Ribs bend, then patches and light come into the cloth                                                                                                                                                            |
| Exposed         | Blown inside out                                                                                                                                                                                                 |
| Beaten          | Rain, a bent rib and a cap come off them, with one last little spark. Then they lean on each other, folded and buttoned                                                                                          |

With Reduce motion they strike no attack poses; the warnings and hits still show.

## The page

2048 × 593 px, 4.6 MB in memory (the first take was 7.0 MB). What it shares:

- An angry cloth that isn't torn is the calm one, tinted (`TINTS`, `palette.ts`).
- An eighth of a turn, and the back, show the front's cloth (`clothView`,
  `pieces.ts`): eight panels look alike there.
- The strap is a piece of its own over the folded cloth.

## Their marks, for the comics

In the battle's pixels at scale 1, calm and at rest, about: Fizz hops. `x` is
from the twin's middle, screen right positive; "up" is above the point on the
floor under it.

| Twin, view     | Between the eyes | Mouth       | Tip    |
| -------------- | ---------------- | ----------- | ------ |
| Fizz, front    | x 10, up 105     | x 10, up 84 | up 168 |
| Fizz, side     | x 40, up 104     | x 36, up 83 | up 168 |
| Crackle, front | x 2, up 78       | x 2, up 58  | up 169 |
| Crackle, side  | x 22, up 78      | x 19, up 58 | up 169 |

## Their films

`npx tsx scripts/boss-redesign/clip.ts <out> <scene> game`, scenes `twins-link-far`,
`twins-link-near`, `twins-link-bent`, `twins-attacks`, `twins-together`
(Ascendant), `twins-last-chapter`, all six in one film: `storm-twins-umbrella-high.mp4`
and `storm-twins-umbrella-low.mp4`. Stills of them: `storm-twins-umbrella-moments.webp`.
Every mood, from the front and the side: `storm-twins-umbrella-faces.webp`.

## Every picture that shows them

The game draws the twins live in a raid, the raid guide, the results and the
comics, so those follow by themselves. The rest are made by script:

- **Their entrance and victory**, Lightning-strike and Twin Spark
  ([signature-effects.md](../signature-effects.md)): the little pair is read
  off the boss's own solids (`skins/signature/umbrella-forms.ts`).
- **Avatars** 25, 51 (Fizz), 26, 52 (Crackle) and 77 (both): cut from the rig
  (`scripts/boss-art/cut.ts`), painted by `scripts/avatar-art/paint.py`. Same
  names, themes and prices.
- **The Conductor frame**, layers `crooks` and `pair`:
  `scripts/boss-frames/conductor.mjs`.
- **Website raid stage**, `img/raids/storm-twins-fight-*`
  (`scripts/site-clips/scenes.spec.ts`, `make-scenes.py`), and their blurb in
  six languages.

Films of the entrance and the victory: `storm-twins-umbrella-entrance.mp4`,
`storm-twins-umbrella-victory.mp4`; the frame at every star level:
`storm-twins-umbrella-frame.webp`; the avatars over the plug's:
`storm-twins-umbrella-avatars.webp`.

The raid poster and the website's boss card show them too
([raid-boss-splash.md](../raid-boss-splash.md)). Not yet: the finale's comics and
the stickers.

# The plug and its outlet, before them

Sheet B, the plug and the outlet
(`apps/client/src/boss-redesign/twins-plug/`), look `plug`.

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

## Every picture that showed them

The game draws the twins live in a raid, the raid guide, the results and the
comics, so those follow by themselves. The rest were made again by script, none
painted by hand (before and after: `storm-twins-pictures.webp`):

- **Raid splash**, `src/art/raid-splash/storm-twins*` (4 pictures): a new poster
  with the umbrellas, painted by `scripts/boss-posters/`
  ([raid-boss-splash.md](../raid-boss-splash.md)).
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
