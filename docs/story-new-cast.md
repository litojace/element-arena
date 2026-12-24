# The story's comics on the 2.0 cast

2.0 brings 18 redrawn champions (`claude/champions-2-0`) and 7 redrawn raid
bosses (`claude/bosses-2-0`). The comics draw the game's rigs live, so most
panels change by themselves. This page lists, chapter by chapter, what does
not come right on its own, and what was changed for it. The trial branch is
`claude/story-on-new-cast`: each chapter's newest head with both designs.

"Both" in the last column: the fix is right for the old body too, so the
chapter's own branch can take it now. "2.0": it waits here for 2.0.

## How the pages are looked at

`scripts/story-cast/pages.spec.ts` takes every page at its true end (its last
turn, step and bubble over) on either cast; its header says how to run it.
`sheets.py` lays the two casts side by side and every pair of feet at 3x;
`gaps.py` prints who stands closer to whom than today, and who is past an edge.

A page asked for too early shows faults that are not there (a Keeper that has
not turned yet, a tail to where somebody will be): wait for `motionEnds`.

## The new resting arms

Twelve champions have new resting arms (champions `8e154b73e`), and every page
where one of them holds, reaches, waves or sits was looked at again at 3x. What
changed is in each chapter's table; what was left is under it.

Auralynx's arms came last (champions `92a0d84aa`: low, out at the sides, the
paws turned up). Its 33 pages were looked at again, at 667x375 and 852x393 in
English and Vietnamese: chapter 4, opening-07 to 10 and evening-01 to 13;
chapter 5, doorstep-03 (an Echo); chapter 7, roof-03, listen-05 to 11, band-04,
yard-05, beat-03 (Echoes on the last three), lastNote-07, 08, 12, 13. The body
needed no change; one bubble did (chapter 7, listen-06).

## All six languages on the final drawings

Every page of the seven chapters at 667x375 in English, Vietnamese, Spanish,
Simplified Chinese, Japanese and Korean (562 pages each, champions
`acf07e69f`), through the comics' own checks: bubbles, sounds, tails, reading
order, feet and layout. Three pages were flagged, none of them on today's
cast, and are put right: chapter 2 roof-clear-01 (every language), chapter 3
gate-03 (Japanese), chapter 7 opening-12 (Spanish). Each was then taken again
in all six languages at both sizes on both casts (roof-clear-01 in English
only: its feet are the same in all).

The pages where one of the eight champions changed last turns its back were
looked at in English: hood tip, sprouts, snow, leaf, knot, pebble and sprig
are where they should be. The Keepers' new floor shades don't reach the
comics, which draw their own (`figure-shade.ts`).

After the last champion commits (`e7c09ef4b`: whole flame, ear and tail tips,
new collars; `24ccf742b`: two of Duskveil's costumes, in no comic) every page
was taken again in English on `e7c09ef4b`, and the comics with Cindrake,
Astrabun, Auralynx or Glacelle in Vietnamese: nothing flagged. The new ground
line (`groundDrop`) moves nobody here: the comics measure the feet themselves.
Cindrake's flame and Astrabun's ears were watched in motion on five pages each:
no tip is cut. With the checks' limit for a covered head at 4% instead of 10%,
no English page is flagged either.

The story dresses three figures itself, the Echoes in doorstep-03: Shadopus in
Sky Pirates, Glacelle in Rainy Day, Auralynx in Stars & Stripes. "You" wear
whatever the player wears; `story-comic-skins.spec.ts` holds every costume.

## The heads in it now

Champions `0d4bd37fa`, bosses `d05bbf05e`; chapters 5 `22d64d3eb`, 6
`e3e391934` and 7 `0585c27b7`, final; chapters 3 `716460f80` and 4 `fa5364ed9`,
which still move. Chapters 1 and 2 merged newer versions of main or of the story
kit: their comic commits were taken one by one (`4bc1ec893`, `a72acc528`, the
Vietnamese lines), not their heads. Chapter 7's head has since brought the story
kit, main and the map's painted trails along.

## Notes for the merge

- **Words the chapters share.** Chapters 1 to 4's newer lines win over the
  kit's, main's and chapters 5 to 7's (LEAD, 24 Dec): Spanish "etapa",
  Vietnamese "đội trưởng", and a few in Chinese, Japanese and Korean. This
  branch has them.
- **Chapter 4's trail is not here.** Its painters need chapter 4's newer
  scenery, so they come with its next head. Chapter 5 has no trail yet. Until
  then `story-trail-paint.test.ts` fails five times, for those two chapters.
- **`plaza-painted.test.ts` fails** because the new champions change a drawing
  the Plaza's pictures were painted from. It is painted again on the Plaza's own
  branch (`claude/plaza-2-0`, account 2), not here.

## The last pages of chapters 5 to 7

The 43 pages those heads changed were looked at on the new cast: six languages
at 667x375, English at 852x393, and what stands close at three times the size.
The page check found nothing, and nothing had to move for the new bodies.

- **Chapter 2, slide-02:** Glacelle's bubble starts past its ears instead of
  over them (both casts). At the top of its bob the tip can still graze the
  bubble in Spanish and Japanese.
- **Chapter 7, the-marks and sproing:** the plus and minus marks stand clear of
  every new ear.
- **Chapter 5, gray-02, in Japanese:** the bubble's tail came down on Prismell's
  shell. The second bubble now stays over its head in every language, on both
  casts (in chapter 5 as `22d64d3eb`).

`tests/visual/story-comic-figures.spec.ts` failed three times on the new cast.
It passes on both casts now, its limits as they were:

- **Lumiwick's flame and tassel** were drawn from too many pixels: each piece's
  share was worked out as if it stood at the size it was painted for, but all of
  it is placed smaller and its flame smaller still, the more so the lower it
  burns. The share now comes from the size each piece is placed at
  (`cast/lumiwick-look.ts`, `placedSizes`).
- **Cragmuff's edge** was read along a row, where a clean edge that slants looks
  wide, and the new fleece's curls slant. It is read straight across now
  (`tests/visual/edge-width.ts`, with its test on known shapes). A glow, a second
  outline and the raid's old soft edge still fail.

## Chapter 5: Prism Promenade

Heads: chapter 5 `3c7520838` (its pages looked at on `a39801d65`), champions `751605dde`, bosses `b1452621f`.

| Page                                      | What was wrong on the new body                                                                    | The change                                                                                                  | For  |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ---- |
| atrium-06, 07; gray 01 to 08; dusk-02, 04 | Prismell's feelers stand closer together over its face: its bubbles' tails ended on the near one  | a face can say where a tail comes down (`FacePlace.aim`, `cast/guest.ts`); Prismell's is behind its feelers | 2.0  |
| atrium-04, 05                             | the shape of light was the old snail's outline, drawn by hand: another animal came out of it      | `light-shape` is made from the boss's own drawing, whichever design is on, at the size it then stands at    | 2.0  |
| atrium-04, 05, 06                         | the yuzu on the floor was a plain fruit; the one on Sunbara's head is a sun                       | `toasted-yuzu` has the same ten rays, none under it, and keeps its burned stripe                            | 2.0  |
| atrium-02                                 | Halcyra's tail over Sunbara's nose (1.8 px at 667x375)                                            | the row is spread by 0.5 to 1.5 of the width                                                                | Both |
| shade-03, 05, 06; dusk-05                 | the cloth under Halcyra's wing was all but hidden: the new wing covers more of its chest          | `CLOTH_IN_WING` hangs farther out and lower                                                                 | 2.0  |
| window-01, 03                             | the lens was half under its chin: the new head sits lower                                         | `IN_WING` holds it lower and farther out                                                                    | 2.0  |
| window-02                                 | the kingfisher in the glass "is me", with the old thin crest                                      | the glass crest is three broad vanes, each with a rib and two pale spots                                    | 2.0  |
| opening-09                                | your tail's tip cut by the right edge                                                             | you stand 2.5 farther in                                                                                    | Both |
| shade-02                                  | a sliver of Sunbara left at the edge once the camera is close (today too)                         | it stands past the edge                                                                                     | Both |
| shade-06                                  | your tail against Lumoth (2 px)                                                                   | one step apart                                                                                              | Both |
| opening-13                                | Lumoth's still stood 9% of the panel lower than the live figure: it would drop as the page turned | it hovers at one height, still and live                                                                     | Both |
| night-11 (and chapter 4's last)           | the "next chapter" cards showed the old Lumiwick and the old Prismell                             | both are drawn from the active design (`boss-redesign/kit/still.ts`) and painted again                      | 2.0  |
| dusk-10                                   | the second "mm~" lay on the first                                                                 | it hums clear of it                                                                                         | Both |

Looked at and right as it is: feet on their line and shadows as wide as the
body on every page; Sunbara afloat and its singed yuzu; Lumoth on the pillar;
Halcyra on the bench, its monocle, the photo and the cloth at its beak; the
cloth over Prismell's shell; the sunglasses on all; the group photo. Nothing in
this chapter's words describes an old body.

The pictures are painted with the 2.0 designs on
(`VISUAL_CAST=polished npx playwright test --config scripts/story-paint/playwright.config.ts`):
painted without, the light and the two cards go back to today's bosses. The
paintings' hash does not see that switch, so look at them after painting.

## Chapter 1: Stonewool Vale

Heads: chapter 1 `f690c8d2f`, champions `751605dde`, bosses `b1452621f`. 78 pages.

| Page                          | What was wrong on the new body                                                                                    | The change                                                                                             | For  |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | ---- |
| opening-01, 02, 06; the trail | the boulder Terradon sleeps as had nothing of the new shell                                                       | the garden it carries grows on top: moss, a mushroom, a crystal, its two flowers (`boulder-garden.ts`) | 2.0  |
| goodWhile-01 to 10            | lying down, Cragmuff balanced on the point of its new coat, no hoof in sight                                      | the new body comes down less and its legs stay out of the wool (`LYING`, `cast/cragmuff-rig.ts`)       | 2.0  |
| oneNight-15                   | the "Chapter 2" card was the old Tidelotl                                                                         | drawn from the new design (`paint/keeper-shape.ts`)                                                    | 2.0  |
| every page with Cragmuff      | with `claude/bosses-2-0` merged, TODAY's Cragmuff no longer matched its shipped painting: the whole cast was gone | the Keepers' records painted again (`scripts/keeper-paint`), in the same merge as the bosses           | Both |
| askWhy-04, 05                 | the bubble and its tail lay on Terradon's flower                                                                  | the bubbles stand to its side                                                                          | Both |
| oneNight-01                   | the acorn's "mm~" was hidden behind Mayor Plod's bubble                                                           | it hums under the acorn                                                                                | Both |
| acorn-01                      | two "mm~" lay on each other                                                                                       | one above the other                                                                                    | Both |

Looked at and right as it is: feet at 3x on every page at 667x375; the hole
Wombolder bursts from and the rubble it stands on; the Echoes in their holes;
the card in your paws; Cragmuff's horns on the pillar. On goodWhile-05 and 06
the three sit against the new, wider Cragmuff: it reads as a huddle, so it
stays. Nothing in this chapter's words describes an old body.

`keeper-shape.ts` draws all three cards that were left on the old bosses:
Tidelotl's here, Inkpurr's (chapter 2's last page) and Snoozaku's (chapter 3's).

## Chapter 2: Tide's Out

Champions `751605dde`, bosses `b1452621f`. 71 pages.

| Page                                                                   | What was wrong on the new body                                                       | The change                                                                                                   | For  |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ | ---- |
| opening-07 to ending-04, every page Tidefin carries the royal order on | its new fin-blade is in the same hand: it lay over the order and hid the king's seal | what a thing in hand needs the hands for, the champion's own piece makes room for (`ThingInHand.fillsHands`) | Both |
| ending-10                                                              | the bottle, the same                                                                 | the same                                                                                                     | Both |
| opening-07                                                             | the order, held up, lay over Tidefin's mouth                                         | its foot is under the arm, its head in front of the scroll (`ORDER_HELD_UP`)                                 | Both |
| ending-09                                                              | two "mm~" lay on each other                                                          | the first one drifts off to the side                                                                         | Both |
| marsh-03                                                               | "POP" lay under a bubble in Vietnamese                                               | clear of it                                                                                                  | Both |
| roof-clear-01                                                          | Captain Barnacle's feet, from the front, a hair higher than yours                    | it stands 0.4 lower                                                                                          | Both |
| ending-18                                                              | the "Chapter 3" card was the old Inkpurr                                             | drawn from the new design (chapter 1's list)                                                                 | 2.0  |

Not this list's to change:

- idol-01 to 04, Tidelotl has no shadow on the steps: the shadow patch for
  chapters 2 and 3 (docs/story/read-through/shadows on
  `claude/story-read-through`) takes the `noShadow` off. Not taken here yet.
- pearls-04, Coral's tail of the bubble reaches between its eyes, more so as
  it hops. The same on today's cast: Coral isn't redrawn.

Looked at and right as it is: the stone idol, a plain carving,
is still Tidelotl's likeness; ending-03 to 07, the new
Tidelotl's gills are longer and pass behind Glacelle and Tidefin.

## Chapter 3: Inkwell Gardens

Heads: chapter 3 `5906c080d`, champions `751605dde`, bosses `b1452621f`. 68 pages.

| Page                                                                    | What was wrong on the new body                                                                                                                                   | The change                                                                                                                      | For  |
| ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ---- |
| shadow-01 to 08                                                         | Inkpurr's shadow in the lantern's light was a solid black cat: the new one is one flat shape, today's fades along its length                                     | half as deep as today's (`shadowDepth`, `cast/inkpurr-rig.ts`), times the 0.75 chapter 3 gives both                             | 2.0  |
| shadow-01 to 08                                                         | a shadow that dark was measured as part of the cat, which stood smaller and off its friends' line to make up for it                                              | never as solid as a body on either design; Inkpurr stands on the row's line at its own size, with no correction                 | Both |
| opening-03, maze-03, teahouse-01, yard-01 to 03, the clue with the cats | the far copies on the wall and hedges were the old cat                                                                                                           | painted from the new design (`paint/gardens-copies.ts`)                                                                         | 2.0  |
| opening-05, row-03, roof-05 to 08, shadow-01 to 07                      | the lantern Duskveil holds, sets down and hangs up was the old one                                                                                               | the new lantern, in its own palette (`paint/duskveil-lantern.ts`)                                                               | 2.0  |
| gardener-01 and every page it has given its lantern away                | a glow stayed under the empty crook                                                                                                                              | the light goes with the lantern (`cast/empty-hands.ts`)                                                                         | 2.0  |
| every page with Duskveil, and every other champion that floats          | its picture was measured halfway through its bob, so it sank through its line and hid its own shadow; the new, rounder hem hid all of it                         | a floating champion's picture is taken at its lowest (`lowestBob`, `animation/rig.ts`): it bobs over its line, never through it | Both |
| roof-05 to 08                                                           | Duskveil's lantern, set down, hung in the air before its hem                                                                                                     | it stands on the tiles                                                                                                          | Both |
| gate-03                                                                 | Japanese: no room for two lines over Shadopus, so both bubbles went to the far side and a tail crossed the whole panel (on today's body they cover its forehead) | Shadopus stands a row nearer and farther right, on a bright square; the bubbles may start farther left                          | Both |

Looked at and right as it is: feet at 3x on every page at 667x375; Shadopus'
eight lanterns; the shadow on the workshop's wall; the topiary cats; Mystowl at
its table; the "Chapter 4" card. The words never lower Duskveil's hood, so the
conflict docs/champions-2-0-comic.md names is already gone.

`paint/gardens-copies.ts` and `paint/duskveil-lantern.ts` draw the 2.0 designs
only: the pictures wait for 2.0 with them.

## Chapter 4: Dozy Heights

Heads: chapter 4 `bcd988222`, champions `751605dde`, bosses `f0273f3c8`. 68 pages.

| Page                            | What was wrong on the new body                                                                             | The change                                                                                        | For  |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ---- |
| evening-04                      | the tail of Snoozaku's bubble ran over its cheek to its eye: its face was marked on the old, narrower head | its face reaches its cheek's edge (`cast/snoozaku.ts`), for every chapter it speaks in            | Both |
| bridge-03                       | slivers of Astrabun at the panel's right edge, its ear and its head (today, its mallet)                    | the camera ends a little further left, on Mystowl                                                 | Both |
| dome-01, 03                     | Astrabun's rounder head stood away from the telescope's eyepiece                                           | a step nearer                                                                                     | 2.0  |
| opening-04                      | Mystowl's "Zzz" was cut by the panel's edge                                                                | under its head, whole                                                                             | Both |
| bridge-04, nest-04              | a bubble lay on the star over Mystowl's ear                                                                | higher, its tail between the two stars                                                            | 2.0  |
| evening-01 to 10                | the mochi floated off the new paws, and Tidefin's blade and Astrabun's mallet were in the same hand        | each one's mochi is in its own paw (`MOCHI_AT`), and the hand puts its weapon away (`fillsHands`) | Both |
| every page a hand is emptied on | Astrabun's mallet lost its handle only: the head hung in the air                                           | the head goes with it (`cast/empty-hands.ts`)                                                     | 2.0  |
| roof-01                         | the "z" lay under Mystowl's bubble                                                                         | beside Mystowl, clear of it                                                                       | Both |
| nest-02                         | the end of "ZZZZ…" slipped under the bubble at 852x393                                                     | a little further left                                                                             | Both |

Looked at with the new arms and left: the tip of Tidefin's blade only just
touches Wombolder's shell (evening-11); Astrabun's mallet is behind you
(opening-07 to 10).

Looked at and right as it is: feet and shadows at 3x on every page at 667x375
(235 pairs); Lavender and Dew far off; Mystowl asleep (the mark on its brow is
a crescent and a gem now, no third eye, so nothing there has to shut); it hanging
from the mast; Snoozaku's trunk by Astrabun's cheek; the "Chapter 5" card, which
shows the new Prismell already. The words describe no old body.

## Chapter 6: Come Down

Heads: chapter 6 `48c2c9985`, champions `751605dde`, bosses `f0273f3c8`. 94 pages.

| Page                                                                            | What was wrong on the new body                                                                                                                         | The change                                                                                                                                               | For  |
| ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| every page of opening, canyon, wall, steps, terrace, landing, festival, promise | the comic never opened: Lumiwick's comic rig read today's page of pieces, not the design's                                                             | it draws from the page of whichever design is on, and waits for it (`cast/lumiwick-rig.ts`); the same wait for the Storm Twins                           | 2.0  |
| the same pages                                                                  | a hair line across Lumiwick's body, dark where it is far off: a large piece is kept in several cells, and the canvas renderer softens each cell's edge | on the canvas renderer a piece's cells are put together again (`boss-redesign/kit/whole-pieces.ts`), for all seven bosses; fights (WebGL) draw as before | 2.0  |
| landing-08, terrace-01, 02, 04                                                  | a bubble's tail lay on Lumiwick's flame, which the page talks of                                                                                       | the tail comes down beside the flame (`cast/lumiwick.ts`, `aim`)                                                                                         | Both |
| canyon-04                                                                       | the bubble's tail ended on Lumiwick's eye on today's body                                                                                              | the same `aim`; seen on the 2.0 body only                                                                                                                | Both |
| wall-04                                                                         | the ember floated by Pyranda's ear, far from the tail it likes                                                                                         | nearer, straight over the tail's flame                                                                                                                   | 2.0  |
| square-03                                                                       | your tail and its orb were cut by the panel's edge (today too)                                                                                         | you stand 2 farther in                                                                                                                                   | Both |
| square-01                                                                       | Zip was already out of the panel, its shadow left behind                                                                                               | it runs in from outside, its shadow with it                                                                                                              | Both |
| the last page                                                                   | the "Chapter 7" card showed the old twins                                                                                                              | its shape is made from the 2.0 twins, ribbon and all                                                                                                     | 2.0  |
| festival-04                                                                     | the chestnut stood beyond Pyranda's new paw                                                                                                            | in the paw, the arm over it                                                                                                                              | Both |
| grove-03                                                                        | "pff" slipped under the second bubble in Vietnamese at 852x393                                                                                         | lower, before Puff's nose                                                                                                                                | Both |
| promise-04, 05                                                                  | the string started beside Pyranda's new paw                                                                                                            | it leaves from the paw (`STRING_HELD`)                                                                                                                   | 2.0  |

The string (`STRING_HELD`) stays here until 2.0: on today's Pyranda it would start
above the paw. The chestnut is in chapter 6's own branch already.

Looked at with the new arms and left: the string leaves from behind Cindrake at
the height of its paw (landing-10 to 12).

Looked at and right as it is: feet and shadows at 3x on every page at 667x375
(256 figures, in the air and on the chair, stairs and rock too); the string
from Lumiwick's tassel; Pyranda in the woodpile; the echoes; Granny Maple's
chair. Lumiwick's body is about 15% smaller than today's at the same height,
since its flame and tassel count in it: left so. The words describe no old body.

## Chapter 7: Two Hearts, One Storm

Heads: chapter 7 `bbcb05aa3`, champions `751605dde`, bosses `f0273f3c8`. 90 pages.

| Page                                                                         | What was wrong on the new body                                                          | The change                                                                                                 | For  |
| ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ---- |
| listen-05                                                                    | Coilemur's head and curled tail covered Voltkit's eye                                   | the two stand farther apart                                                                                | 2.0  |
| listen-03, 04, roof-02, beat-02, ring-05                                     | the curl of the tail lay over Voltkit's cheek and mouth                                 | Voltkit stands farther out                                                                                 | 2.0  |
| opening-11, 14 to 16, roof-03, listen-10, marks-02, 03, yard-01, 02, beat-01 | Voltkit's longer nose lay on the tail, as if biting it                                  | Voltkit stands about 1 farther out; the pair still touches at the tail                                     | 2.0  |
| yard-05, 06                                                                  | your nose lay on Voltkit's tail                                                         | Coilemur and Voltkit stand farther from you                                                                | 2.0  |
| answer-01                                                                    | the two heads lay over each other in the middle strip                                   | Coilemur stands farther right                                                                              | 2.0  |
| lastNote-16                                                                  | Voltkit's head was cut by the last panel's left edge                                    | Voltkit stands 3 farther in                                                                                | 2.0  |
| listen-06                                                                    | the bubble lay on the tip of Auralynx's ear (English) or brushed it                     | it starts past the ears                                                                                    | Both |
| opening-12                                                                   | Spanish: the bubble lay on Voltkit's paws and its tail ended there, 25 px from the face | a wider panel, both a little farther left, and the bubble beside the paws                                  | Both |
| listen-05, roof-02                                                           | the tail lay over Voltkit's nose, its mouth at the tail's edge                          | Voltkit is drawn in front, as on every other close page (listen-03, 04, 10, yard-02, 06, ring-05, beat-02) | 2.0  |

Looked at and left: Voltkit upside down on the tail (opening-13) and lying
by it (roof-01); the ribbon meets the Twins' arms on every page that shows it;
Auntie Rinse's sock and Mystowl's cup sit as they do today. The tram wire
crosses the Twins' faces in the far town pictures (opening-04, 05, listen-01,
answer-07, lastNote-04), today too: for the chapter's session. No line describes
an old body, in English or Vietnamese.

With the new arms: on the close pages the tail's tip ends under Voltkit's chin,
just short of its scarf at 667x375 and a little farther at 852x393, where the
same share of a wider panel is more. It is never on the face. Any closer and
Voltkit's nose is on the tail, so it was left. Tidefin's blade sits right in its
hand (tram-03 to 09, lastNote-14).

## The bosses' kit in fights

`boss-redesign/kit/page.ts` was changed for chapter 6 (whole pieces on the
canvas renderer). The bosses' session tried it (23 Dec): a recorded fight on
WebGL with each of the seven bosses, Low, to its end; the same frames, and not a
pixel of the still poses changed. The most texture memory in a fight on Low:
Cragmuff 26.1 MB, Tidelotl 34.4, Inkpurr 28.0, Snoozaku 28.4, Prismell 25.5,
Lumiwick 26.3, Storm Twins 23.0 (the limit is 40). Prismell and Lumiwick are
measured again once their attacks are final. Not tried: the Ascendant fights,
Medium and High, a real phone.
