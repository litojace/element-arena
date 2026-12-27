# Prismell, Lumiwick and the Storm Twins, our own way (a demo, not in the game)

Asked for on 27 December, after Inkpurr's (`docs/inkpurr-own-design/`): forget
the cover paintings, design from who each boss is. Each sheet sets two ideas
beside today's 2.0 drawing. Code: `scripts/boss-redesign/own-ideas/`.

On the court an idea is one painting from the front, whichever way the boss
faces; only Prismell B has a rig so far. The hit areas are the server's and don't change.

## Prismell (`prismell-1.webp`)

Both keep the pearl snail, its feelers, the heart in the coil and its vanity.

| Its skill               | A, the palace on its back                     | B, the mirror ball and the sunglasses         |
| ----------------------- | --------------------------------------------- | --------------------------------------------- |
| Prism Lance, Refraction | the sun on top                                | the mirrors, all turned one way               |
| Fan Display             | the windows of the lowest turn, one color lit | the mirrors, all in one color                 |
| Glare                   | every window at once                          | the ball flares; it pushes its glasses up     |
| Halo Crush              | the gold cap's sun                            | mirrors that come loose off the ball          |
| Light Relay, exposed    | the rose window opens over the heart          | the gold setting opens over the heart         |
| Curled up, beaten       | the head goes in at the front door            | the stalks fold, the glasses stay on the ball |

From the side the shell stands behind the head on the same foot; from behind
both show their whole shell with the feelers over its top.

Our pick is B, and the owner's.

### B as a real rig (`prismell-rig-1.webp`)

`apps/client/src/boss-redesign/prismell-disco/`, on today's joints and the
same fight. Not in the game yet: `boss-redesign/in-use.ts` still names design
A, and the tools show this one as the look `disco`. The sheet's rows: the five
views calm, then furious; Prism Lance, Fan Display, Glare, Halo Crush, the
heart exposed, staggered, and beaten from the front and from behind.

- `solids.ts` is its body as solids, marched by `boss-redesign/solids/`, which
  any boss can use.
- `build.ts` says where each piece hangs, `moves.ts` how its stalks, glasses
  and mirrors move. What fades out does so under Reduce motion too.
- After changing a drawing: `pictures.ts prismell-disco`, then `guides.ts` and
  `ends.ts` with `prismatail-disco`.

In a fight, version 1 beside it: `prismell-rig-attacks.mp4` (lance, fan, halo,
refraction) and `prismell-rig-last-chapter.mp4` (Glare, fan, defeat), filmed
with `scripts/boss-redesign/clip.ts <outDir> prismell-attacks disco`
(`MOTION=reduced` films it with Reduce motion on). In its Glare it winces,
about a sixth shorter, so its eyes stay under the sign to look away; the
review sheet was made before that. The clips are for review: drop them before
the pull request.

## Lumiwick (`lumiwick-1.webp`)

Both keep the smug paper lantern, the gold hoop with its heart, the fangs and
the red streamers. Inkpurr's light shines through its belly; Lumiwick's is out
in the open, as hair on top or as a stove underneath.

| Its skill                | A, the fire hairdo                           | B, the balloon with a stove                 |
| ------------------------ | -------------------------------------------- | ------------------------------------------- |
| Dive Bomb                | folds flat, hair first                       | folds flat over the bowl and drops on it    |
| Flame Ring, Ember Rain   | a shake of the hair                          | the coals, tossed up out of the bowl        |
| Hot Gust                 | the open hem, as today                       | the gap between the hem and the bowl        |
| Heat Mark                | a wax seal stamped with the heart            | a wax seal stamped with the heart           |
| Scorched Earth           | wax off the burnt edge                       | hot wax and coals spilled over the rim      |
| Snuffing Gale, its wicks | a breath; the hair lies flat while it blows  | a breath down through the bowl              |
| Heart exposed, beaten    | the hair goes out in a puff, the heart hangs | the stove goes out and the paper sags on it |

From the side A's hair sweeps back from the brow and B's bowl hangs under the
middle; from behind both show plain paper, A's with the comb tucked in.

Our pick is A.

## Storm Twins (`storm-twins-1.webp`)

Both keep two floating thunder-jellies, gold Fizz who can't wait and blue
Crackle who can't be bothered, with scalloped bells and lightning in them.

| Their skill                 | A, full and flat batteries                     | B, the plug and the socket                    |
| --------------------------- | ---------------------------------------------- | --------------------------------------------- |
| Link Beam                   | from one battery gauge to the other            | from the prongs to the outlet                 |
| Chain Lightning             | Fizz's hair; Crackle's pompom                  | the prongs; the outlet's slots                |
| Static Field, Short Circuit | the tentacles' tips                            | the cords' bare copper ends                   |
| Twin Rush                   | Fizz shoots off, Crackle is dragged along      | prongs first at the outlet                    |
| Polarity                    | the gauges show + and −                        | + between the prongs, − on the outlet         |
| Thunderclap                 | cymbals held in two tentacles, as today        | cymbals held in two cords, as today           |
| Mirror Charge               | the two swap: Fizz goes flat, Crackle bristles | the outlet's cap and the prongs flash in turn |

From the side and behind, A keeps its spikes and its slipped hood, and B its
two blades on edge and the back of the outlet. On the court the two paintings
sit on the bells, so where they are hit is unchanged.

Today's large picture is each twin on its own (`stand.ts` with `storm-twins:0`
and `storm-twins:1`), set side by side.

Our pick is B.
