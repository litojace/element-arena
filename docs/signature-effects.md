# Signature effects: entrances, victories and ultimates that are their own

The owner, 22 Dec 2026: "chỉnh sửa thiết kế lại toàn bộ hiệu ứng victory
entrance và ultimate cho đẹp, unique và hợp lý hơn. rất nhiều hiệu ứng same
same na ná nhau". Most pieces shared one recipe in different colours: a ring
on the floor, a beam or burst, and drifting bits. Each now gets a scene.

## What a piece must be

1. **One object you can name** from a phone-size still, with every colour
   taken away. No two of a kind share a silhouette
   (`tests/unit/signature-effects.test.ts` fails when they do).
2. **Real things.** Form, material, light from above, a shaded side, a shadow
   where it stands. Never a flat shape with an outline.
3. **On the floor and behind the fighter.** What stands, stands on the feet's
   line. Only what lies on the floor may be drawn in front, or the front of
   something the fighter wears, just as wide as they are (Alma Mexicana's skirt:
   `between` in `signature/pens.ts`). The face, the name and the health bar
   stay clear, the fighter's own and everyone else's.
   The fighter's own shadow is the court's: a scene draws none, unless it
   lays a floor that hides it (ice, a pool, a dance floor), and then puts the
   same one back with `winnerShadow` (`skins/signature/winner-shadow.ts`).
4. **Three beats:** it arrives (0–0.5 s), has its best moment (0.5–1.5 s; a
   victory's by 0.9 s) and leaves with a fade. The match never waits for it.
   What is solid sinks whole into the floor (`aboveFloor`) or fades
   (`faded`, both in `signature/pens.ts`): it never squashes, shrinks to
   solid specks, or leaves a lone sliver (`tests/unit/signature-endings.test.ts`).
   What a **Legendary** skin brings never turns see-through where it stands:
   it goes the way such a thing goes, in about 0.4 s. It sinks where it rose,
   folds up, drops to the floor, leaves for the distance, or goes at its full size
   into a cloud that then thins (`signature/cloud-bank.ts`: the buffalo's
   dust, the dragon's gold cloud, the cannon's smoke). It never shrinks to a
   toy beside or behind the fighter. Only its last spark, its light, its dust
   and its clouds fade. What is **worn** stays on the body: a scene is told
   how high the fighter is off the floor (`hop`).
5. **Room by tier,** width × height over the floor, in world units: Rare
   140×130, Epic 240×150, Legendary 260×160, Mythical 340×200. A higher tier
   is **grander at a glance** (owner, 25 Dec 2026, on the Mythicals' first
   scenes: "dù đẹp nhưng chưa hoành tráng hơn legendary"). It is measured, not
   argued: at its best moment a Mythical's scene covers at least 25% more
   of the picture than any Legendary's of its kind (`tests/unit/covered-area.ts`, held by
   `tests/unit/signature-effects.test.ts`). A new Mythical starts from that
   number; a new Legendary that passes one makes the test fail.
6. **Low keeps the object** and drops the extras (`plain`). Reduce motion
   shows one still picture of it, the moment its `still` names, fading in and
   out; so does Low's Wardrobe (docs/network-performance.md, section 31).
   Nothing to add for a new piece: give it a good `still`.
7. **An ultimate's sizes are the server's:** the floor it warns of and hits is
   drawn at the ability's or the zone's own size, in `fx.essential`, at the
   same moments as before.

## Where the code is

| What                                          | Where                              |
| --------------------------------------------- | ---------------------------------- |
| Entrances and victories, a file each          | `apps/client/src/skins/signature/` |
| Which id plays which scene                    | `skins/signature/index.ts`         |
| Shared tools (stage, solid shapes, cut stars) | `skins/signature/shapes.ts`        |
| Timing curves (fades, pops, eases)            | `skins/fx-timing.ts`               |

Rockslide Flex is the one scene that moves the fighter: the rig lifts the body
by the pile's own height (`pileHeight` in `signature/rockslide.ts`), so the feet
stay on its top slab.

Shared pieces are tools, never the finished look. A new entrance is a
`DrawnEntrance` (`length`, `still` for its thumbnail, `reach`, `draw`), a new
victory a `DrawnVictory`; add it to `index.ts` and every place that plays one
(a match, the Lobby, the Wardrobe, the Shop, the Plaza) has it.

## Legendary skins' own entrances and victories

A Legendary skin brings an entrance of its own, in
`skins/legend-entrances/`: a fighter in a 5,500-coin skin arrives grander than
in any Epic, and below the Mythicals. Each tells its own story, in a different
silhouette from the others and from its own victory:

| Collection      | Entrance                                                                                                          |
| --------------- | ----------------------------------------------------------------------------------------------------------------- |
| Hồn Việt        | the Golden Buffalo gallops out of the distance and stamps; ripe rice springs up                                   |
| Sun Dynasty     | a pyramid builds itself course by course, its gold cap flies on, and two date palms spring up at its foot         |
| Sky Pirates     | the ship's cannon rolls out and fires a bank of cloud with the crew's gold in it                                  |
| Wa no Kokoro    | two paper parasols are tossed up, open, and roll round the fighter, shedding petals                               |
| Arirang         | magpies fly up and make their bridge over the fighter; two stars run up it and meet; the birds fly off            |
| Alma Mexicana   | a folklórico skirt whirls open round the fighter's waist, one side lifted, then the other, then both, with petals |
| Hua Yun         | a slim jade sword carries the fighter in over the clouds, and flies on                                            |
| Stars & Stripes | a red carpet rolls out under the fighter between velvet ropes, to a star lit in the floor and two soft lamps      |
| Nova Vanguard   | the hero streaks in laying a track of hard light, loops the loop and lands on a star of gold                      |

No scene carries a god or a sign of a faith (the owner's rule for 2.0, kept
for the costumes too): Sun Dynasty's is the court's, so its sun has rays that
open like a palace fan and no wings, eye, ankh, scarab or cobra, and palms
stand by its pyramid where jackals did until 26 Dec 2026. The same day
Halcyra's motif in it became a small palace sun, Auralynx's in Hua Yun a
carved jade disc (a taiji before; both in `skins/court-motifs.ts`), and Alma
Mexicana's piñatas got five cones: seven is a Christmas one's, and six points
make a star of a faith too.

It plays where the fighter wears none. Where the scene stays out, the
collection's small mark at the feet stands in: in `skins/legend-moments/`,
`arrive` is the scene and `land` the mark.

A Legendary skin brings a victory of its own too, which plays where its winner
wears none ("One big scene at a time", below). All nine are scenes by the rules above, in
`apps/client/src/skins/legend-victories/`: Stars & Stripes' star-shaped
fireworks, Wa no Kokoro's willow hanabi, Alma Mexicana's papel picado, Sky
Pirates' ship out of a bank of cloud and Hua Yun's silk dragon after its pearl
(the owner's pick, 24 Dec 2026: "Tàu và rồng lụa"); Hồn Việt's water-puppet
pavilion with chú Tễu and a lotus, Sun Dynasty's palace sun, Nova Vanguard's
crest of armour plates and Arirang's maedeup knot (the same day: "Hồn Việt B,
còn lại A"). They keep close to the
fighter, under its name and health bar (`CEILING`), where main's drew up to two
thirds of a frame behind the bar until 24 Dec 2026, and leave the front of the
winner's own ring and Aura uncovered (`tests/unit/legend-victories.test.ts`). The landings are in
`skins/legend-moments/`, a file a collection.
With Reduce motion each landing and victory shows still and fades, as
worn pieces do, in a fight and on the Plaza (`skins/still-skin-piece.ts`).

## The Mythicals' own

Each Mythical arrives and wins its own way, at every stage, in its champion's
colours (`skins/mythic-moments/`; the owner's picks, 24 Dec 2026: "Duyệt cả
bốn", and 25 Dec, for the grand ones they are now: "Bình B, còn lại A"):

| Set         | Entrance                                                                                                                                                  | Victory                                                                                                                            |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Void Knight | a great gate of black stone rises behind the knight, chained shut to two standing stones; the chains burst and its doors swing open on the turning void   | a greatsword as tall as the scene drops out of a rift behind the knight; the floor splits and lesser blades shoot up to both sides |
| Goldmend    | the pieces of a moon jar close round the champion, gold mends them, and it breaks open on a great gold-veined moon in its halo, banks of cloud and cranes | the pieces of a great plate come together behind the winner, gold mends them, and it opens like a flower of porcelain petals       |

Each has a build-up, a great moment and an echo, in 2.6 s: inside the
countdown and the shortest pause between rounds. The sword's guard has a shape
for each knight's crest. The jar is the one scene drawn over its own fighter:
it shuts at about 0.4 s and breaks at 0.92. Its champion fades out as the belly
closes and is back as it breaks (`seen`, told to the fight and the Plaza by
`FxContext.showWearer`), so no ear or gill stands out beside a shut jar.

**In the Shop and the Wardrobe** a phone's stage is about 200 px wide. A scene
wider than it (a Legendary's too) plays on the whole panel: the stage grows
over the list in 0.2 s and goes back as the scene ends, or at once on a tap or
Escape (`screens/wide-stage.ts`), so the fighter keeps at least four fifths of
its size. With Reduce motion the wide stage fades in. A new scene needs
nothing for it: its `reach` says how wide it is
(`tests/visual/wide-stage.spec.ts`).

**Taller than the name.** The gate, the sword, the jar's moon and the plate stand past the
height a scene may have (`CEILING`), so their wearer's own name and bar fade
while they do (`plate`, told to the fight by `FxContext.showPlate`), and come
back as the scene fades. Only that fighter's own, and never in a fight: a scene
that began late (a player who came back mid-countdown) goes within 0.25 s of
the fight's start and gives the name back (`playScene`, `FxContext.fighting`).
Between the neighbours a scene has about 110 units to each side at the height
of their names. Nothing is drawn over the fighters beside it.

**In the Lobby** a scene that doesn't fit is framed by `lobby/scene-framing.ts`:
the tabs over the fighter make way, the scene is drawn a little smaller from
the floor it stands on, and the camera steps back at most to four fifths, so
the fighter stays large. Its line waits until the scene is over.

A scene is a `MythicScene` (`scene.ts`): `length`, `still`, `reach`, `draw`
with its colours; `mythicScene(slot, art)` gives a skin's.
`tests/unit/mythic-moments.test.ts` holds them clear of every name and health
bar that shows, off the front of the winner's own ring, and still with Reduce
motion; `tests/unit/scene-framing.test.ts` holds them whole in the Lobby.

## Checking one

- `npx vitest run tests/unit/signature-effects.test.ts
tests/unit/signature-endings.test.ts tests/unit/drawn-entrance.test.ts tests/unit/entrance-frame.test.ts`
- Stills and clips from a real match: `scripts/effect-sheets/README.md`. Look
  at strips 0.2 s apart, on a light and a dark court, at High and Low.
- An ultimate: `tests/visual/effect-budget.spec.ts` and
  `tests/visual/match-nothing-loads.spec.ts`.

## Done

| Piece                                            | Kind     | What it is                                                                               |
| ------------------------------------------------ | -------- | ---------------------------------------------------------------------------------------- |
| Star-tunnel (`galaxy-entrance`)                  | entrance | a far star opens into a tunnel down to a gold gate behind you                            |
| Tidal Voyage finale (`season-tide-victory`)      | victory  | a whale of stars leaps out of a pool, over you, and back in                              |
| Skyfall (`borealis-entrance`)                    | entrance | two drapes of northern light drop and swing open on the pole star                        |
| Nova (`nova-entrance`)                           | entrance | threads fill a bead by your head; it slips behind and bursts, a star                     |
| Supernova (`galaxy-victory`)                     | victory  | a red star shrinks, then blooms into a lopsided nebula                                   |
| Meteor victory (`meteor-victory`)                | victory  | above the clouds, a meteor falls past the winner's shoulder                              |
| Sky-curtain (`borealis-victory`)                 | victory  | a frozen lake with pines, a winding ribbon of light mirrored in it                       |
| Tidal Voyage (`season-tide-entrance`)            | entrance | a swell lifts a folded paper boat; stars splash down and float                           |
| Ember Festival (`season-ember-entrance`)         | entrance | a bonfire in a ring of stones, fed by falling stars                                      |
| Portal (`portal-entrance`)                       | entrance | an upright door of light screws open beside you                                          |
| Firecracker (`festival-entrance`)                | entrance | red cracker strings on bamboo poles pop from the bottom up                               |
| Flurry (`winter-entrance`)                       | entrance | a whirl of snow spins down into a drift round your feet                                  |
| Wind-up (`steamworks-entrance`)                  | entrance | a toy key winds two brass cogs, click by click, till steam blows                         |
| Aurora Trails (`season-aurora-entrance`)         | entrance | two snowy peaks; stars roll down their zigzag trails                                     |
| Astral Carnival (`season-astral-entrance`)       | entrance | a popcorn cart pops stars over into a striped tub                                        |
| Trail's End (`trails-end-entrance`)              | entrance | a mossy boulder lands, cracks and opens round a heap of wool                             |
| Aurora Trails finale (`season-aurora-victory`)   | victory  | falling stars draw a fox; its tail is the northern light                                 |
| Ember Festival finale (`season-ember-victory`)   | victory  | a firebird rises behind you out of a nest of coals                                       |
| Astral Carnival finale (`season-astral-victory`) | victory  | falling stars light a Ferris wheel's cabins, then its lamps                              |
| Meteor finale (`meteor-finale`)                  | victory  | three stars hit the floor; sparks bend up out of each crater                             |
| Eclipse finale (`eclipse-finale`)                | victory  | the moon crosses a sun; corona, diamond, crescents on the floor                          |
| Rainbow Fan (`rainbow-fan`)                      | victory  | seven cut crystals click open out of a broken stone foot                                 |
| Sweet Dreams (`sweet-dreams`)                    | victory  | a baku asleep on a cloud of stars, a bubble on its trunk                                 |
| Rockslide Flex (`rockslide-flex`)                | victory  | slabs shove up under and round the winner, amber in the cracks                           |
| Twin Spark (`twin-spark`)                        | victory  | two thunder-jellies bump heads, spark, and bounce apart, dizzy                           |
| Feather Fall (`feather-fall`)                    | victory  | a low train of burning feathers snaps out, falls, and burns away                         |
| Splashdown (`splashdown`)                        | victory  | a breaker rears at the left, folds over, crashes, leaves a pearl                         |
| Crescent Bow (`crescent-bow`)                    | victory  | a cradle moon rises from ink, Inkpurr and lanterns on it, and bows                       |
| Fireworks (`festival-victory`)                   | victory  | two rockets climb out of paper tubes: a red peony, a gold willow                         |
| Flower-shower (`garden-victory`)                 | victory  | whole blossoms twirl down, heap at the feet, blow away                                   |
| Clock-tower (`steamworks-victory`)               | victory  | a brick clock tower grinds up; at twelve its bell rings thrice                           |
| Trophy (`trophy-victory`)                        | victory  | a gold cup with silk ribbons rises and brims with stars                                  |
| Balloon (`balloon-victory`)                      | victory  | two bunches of balloons bob up, are let go and get small                                 |
| Disco (`disco-victory`)                          | victory  | a dance floor lights up, a mirror ball's spots sweep it                                  |
| Level Up (`retro-victory`)                       | victory  | in square pixels: LEVEL over a bar that fills, UP! on an arrow                           |
| Snow-globe (`winter-victory`)                    | victory  | the winner in a snow globe, shaken twice; firs, a lit cottage                            |
| Gift-box (`candy-entrance`)                      | entrance | a tied box loses its bow and lid; its front falls open flat                              |
| Player One (`retro-entrance`)                    | entrance | an arcade cabinet stacks up in big pixels and takes a coin                               |
| Bloom (`garden-entrance`)                        | entrance | a bud taller than you peels open into a water lily                                       |
| Sandcastle (`seaside-entrance`)                  | entrance | a bucket castle cracks and slumps; a wave takes the sand                                 |
| Bubble (`bubble-entrance`)                       | entrance | a bubble swells from a wand, closes round you and tears                                  |
| Smoke-bomb (`smoke-entrance`)                    | entrance | a bomb bursts; a log in a headband stands there, topples                                 |
| Cake (`candy-victory`)                           | victory  | three tiers drop on a stand, candles light, the lid flips                                |
| Sunset (`seaside-victory`)                       | victory  | the sun goes down in a calm sea by a palm islet, a boat                                  |
| Comet arrival (`comet-arrival`)                  | entrance | a rock shatters; a golden star ploughs past your feet, small stars pop up                |
| Sunburst (`sunburst`)                            | entrance | a sunbeam enters a glass prism and fans over the floor in five colours                   |
| Firefall (`firefall`)                            | entrance | a lantern folded of feathers opens like a flower; they rock down and glow out            |
| Mountainborn (`mountainborn`)                    | entrance | a stone fist punches up, opens, throws pebbles, waves and sinks                          |
| Riptide (`riptide`)                              | entrance | you burst out of a splash that flares like a crown with beads                            |
| Lightning-strike (`lightning-strike`)            | entrance | two thunder-jellies turn a skipping rope of lightning behind you                         |
| Dreamdrift (`dreamdrift`)                        | entrance | a cloud in a nightcap sleeps round your feet, blows bubbles, floats off                  |
| High Five (`high-five-finale`)                   | victory  | a teal bear's paw and a coral cat's clap beside the winner, a burst and hearts over them |

## In the Lobby: what stands beside the fighter makes way

A tap on the fighter in the middle can play its entrance or victory at full
length (`lobby/fighter-move.ts`). While the scene is seen where the left menu
or INVITE stands, that one fades out (0.2 s) and back (0.3 s) by opacity
only, so it still takes taps and is still read out (owner, 22 Dec;
`lobby/stage-aside.ts`, `themes/poster/lobby-stage-aside.css`). A touch, the
pointer or the keyboard on it brings it back at once. A friend's entrance as
they join sends off INVITE alone, which stands in the row beside them: the
menu goes only for a move your own tap started.
At Low and with Reduce motion the scene is its still version
(`lobby/still-stage.ts`), and they make way all the while it shows, if the
one moment it holds reaches them.
They come back by the stage's own clock, which runs behind the wall's on a
phone too slow for it, so never under a scene still being drawn.
A brush against INVITE's word, light on the floor under it, or a touch no
longer than the fade out is no reason to go: it would only blink.

**One big scene at a time.** The Entrance or Victory a player picked is the
scene: a skin's own stays out while one is worn in that slot, and keeps its
small signs (its ring, runes, halo and sparks, a Legendary's landing at its
feet). With nothing worn there, the skin's own plays whole. Each slot decides
for itself, the same in a match, the Lobby, the Wardrobe, the Shop, on the
Plaza and with Reduce motion (`ownScene`, `tests/unit/one-scene.test.ts`).
Until 25 Dec both played, and Goldmend's jar covered the flower it stood in
(owner, 25 Dec 2026: "Chỉ chạy màn đang đeo").

**In the Plaza's crowd neither plays.** A scene there plays for you and the five
nearest to you, picked or a skin's own alike: twenty at once took three to seven
times as long to draw as twenty standing (25 Dec 2026, a canvas without a GPU).
The rest keep their small signs, a Legendary's landing and a burst in the
skin's own shape. Who is near is settled as the scene starts and holds until it
is over, so none appears, goes or thins out because somebody walked past
(`settleNear` in `plaza/plaza-cosmetics.ts`, `tests/unit/plaza-crowd.test.ts`).

The Wardrobe says which one plays (`screens/own-scene-slot.ts`): with a skin
that brings its own, the "none" choice of that slot is that scene, named
(`fighters.scene.*`, six languages) and pictured (`art/scene-picture.ts`), and
plays on the stage when picked; a piece picked instead says whose place it
takes. A new scene needs its name there.

A scene a skin brings of its own (a Mythical's entrance and victory, a
Legendary collection's victory) is treated as a worn one on every stage:
`skins/own-scene.ts` gives its length, its still moment and its `reach`. By
those it plays on the Lobby's scene canvas, zooms the Shop's and the
Wardrobe's stage out, and is in the table below. A new one gets all three by
being listed in `LEGEND_VICTORIES` or `mythicScene`
(`tests/unit/own-scene.test.ts`, `tests/visual/lobby-own-scenes.spec.ts`).
Until 25 Dec they were drawn on the fighter's canvas, which cut the sky ship
and the silk dragon at both sides.
The Lobby (yours, and a friend's as they join), the Shop and the Wardrobe are
the stages that play them. The roster and the pick room only idle, the
results have no stage of their own, and the Plaza draws them straight into
its world, which has no edge to cut them.

An effect that plays over many frames remembers its start by
`wearerKey(ctx)` (`skins/fx-wearer.ts`), never by the layer it draws on: a
Mythical's ring pictures move a stage's frame on to other layers.

How far each scene reaches, to each side, at three heights, every tenth of a
second, is measured from the drawings, so no frame reads the canvas or the
layout. After drawing or redrawing an entrance or victory:

```bash
npx tsx scripts/effect-spread/write.ts && npx prettier --write apps/client/src/skins/effect-spreads.ts
```

`tests/unit/effect-spread.test.ts` fails while the table is behind, and
`STAGE_ASIDE_ALL=1` with `tests/visual/lobby-stage-aside.spec.ts` plays every
one against the real menu and INVITE.

The fighter's line waits until its jump has landed
(`animation/move-rise.ts` works it out from the champion's own move), so it
never hangs over the face.
