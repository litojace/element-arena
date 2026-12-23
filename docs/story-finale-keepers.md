# The finale's Keepers: where their comic rigs come from

Every Keeper is drawn in a panel by its own chapter. The finale draws all
seven, so until those chapters are on main it carries copies of these files,
byte for byte. **Before the finale's PR:** take main's versions of all of them
(the chapters will have merged), and drop this file. Never change one here:
its chapter owns it. (One exception, below: two rigs' picture hook.)

| Keeper      | From                                                   | Files                                                                                                                    |
| ----------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| Inkpurr     | `claude/story-chapter-4` 13d617a67 (made on chapter 3) | `cast/inkpurr-rig.ts`, `boss-inkpurr-rig.ts`                                                                             |
| Snoozaku    | `claude/story-chapter-4` 13d617a67                     | `cast/snoozaku-rig.ts`, `boss-snoozaku-rig.ts`, `boss-snoozaku-art.ts`, `boss-snoozaku.ts`                               |
| Prismell    | `claude/story-chapter-5-comic` 91ea26bf2               | `cast/prismell-rig.ts`, `boss-prismell-rig.ts`, `boss-prismell-paint.ts`, `boss-prismell.ts`                             |
| Lumiwick    | `claude/story-chapter-6` 7c2ba37be                     | `cast/lumiwick-rig.ts`, `cast/lumiwick-pose.ts`, `boss-lumiwick-rig.ts`, `boss-lumiwick.ts`, `animation/shrunk-atlas.ts` |
| Storm Twins | `claude/story-chapter-7` f7f16706b                     | `cast/storm-twins-rig.ts`, `boss-vector-twins-rig.ts`, `boss-vector-twins.ts`                                            |

Panel 19 also shows chapter 7's works floor and two of its band
(`claude/story-chapter-7` 4e485219c): `scenery/paint/coilworks-*.ts` (eight
files) and `scenery/painted/coilworks-floor.*`, byte for byte. Not copies, and
theirs to take whole when it merges: `cast/coilworks-residents.ts` (only DJ
Spike and Amp) and `backdrops/coilworks.ts` (keep `coilworks-eighth-chair`,
the finale's own).

Cragmuff and Tidelotl came with chapters 1 and 2; Tidelotl's rig is chapter 2's
from `claude/story-chapter-2` b103c81c6 (its arms up, it stands on its shadow).

Two rigs have a few lines that aren't their chapter's: the close view can be
painted ahead (`prepaintCloseAtlas`, `boss-prepaint.ts`) in
`boss-snoozaku-rig.ts` and `boss-prismell-rig.ts`, from `5f999c47b` here, which
the shared comic head hands on to every chapter.

## Two places from other chapters

| Place                             | From                                    | Byte for byte                                                                                                                                                                       | The finale's own additions: keep                                                                                                             |
| --------------------------------- | --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| The Plaza's fountain, its evening | `claude/story-chapter-4` (eeac56bb0 on) | `scenery/paint/plaza-fountain.ts`, `-ground`, `-jets`, `-town`, `-view`, `heights-sky.ts`; `cues/plaza.ts`, `cues/recipe-parts.ts`; `sounds/files/story-plaza.ts` and its recording | four jets in `plaza.ts` and `backdrops/plaza-fountain.ts` (yellow, orange, spark, green), its gate and evening backdrops, `plaza-evening.ts` |
| The map of "Previously"           | `claude/story-chapter-7` 4e485219c      | `backdrops/map.ts`, `scenery/map-lights.ts`, `scenery/paint/cut-picture.ts`, `map-ink.ts`, `map-medal.ts`, `map-night.ts`, `map-spire.ts`                                           | none                                                                                                                                         |

**Compared on 23 Dec, 2026** with chapter 2 b103c81c6, 4 8bd9a052c, 5 c0c05b6cc,
6 2427fb834 and 7 ae62c66e2: all the same but these, which have moved on in
their chapters and change nothing the finale shows: `cast/prismell-rig.ts` and
`boss-prismell.ts` (its back, seen close), `cast/storm-twins-rig.ts` and
`boss-vector-twins.ts` (an arm that holds the ribbon), `heights-light.ts` (a
first light).

Not copies: `cast/inkpurr.ts`, `snoozaku.ts`, `prismell.ts`, `lumiwick.ts` and
`storm-twins.ts` (who they are). The first four also say `keeper: true`, and
Lumiwick's its face, as the bubbles ask; the Twins talk in ordinary bubbles, as
in chapter 7. Inkpurr's copies and the Twins' ribbon are left out: no page here
draws them. `PoseOrder.tilt`, `PoseOrder.edged` and `tiltOf` are what those
rigs read; the actors' own `tilt` and `edged` come with chapters 4, 6 and 7.

Snoozaku and Prismell have no back in their close art (`CLOSE_NEEDS`,
`paintPrismellClose`): facing `up`, Snoozaku draws nothing (the whole comic is
then left without its cast) and Prismell loses its shell. Keep them sideways or
to the front.
