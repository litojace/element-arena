# Goldmend: every champion's second Mythical

An angel in porcelain, cracked and mended with gold (kintsugi): the
champion's own colours under the glaze, its element's light in every seam.
Owner's approvals: the theme, the 18 names and ownership on 12 Dec 2026;
the art (drafts 1 to 8, passes 1b, 2 and 3, the arm-over-wing fix) on 14
Dec. The whole review, with every sheet the owner saw, is
`docs/goldmend/PROPOSAL.md` on the branch `claude/mythic-set-2-proposal`.

## How players own it

Like the Void Knights: 750 of the champion's Void Shards, no coins
([mythic-shards.md](mythic-shards.md)). A champion keeps collecting while it
has a Mythical you don't own (`arena_grant_shards`,
`20261212120000_mythic_pace_two_mythicals.sql`), so a player chooses which
of the two to unlock first and keeps a goal after it. The Shop's rows:
`20261214120000_goldmend_mythicals.sql`.

## The stages

- **I, Cracked:** the porcelain cuirass with lit, gold-edged seams and the
  element's heart seal, its back the same garment; the champion's own head
  piece re-made, or a halo over the head; its held piece re-made.
- **II, Mended:** one young pair of angel wings, about 85% of the grown
  size, growing from the back below the head in every view.
- **III, Radiant:** two grown pairs (the lower 0.84 of the upper), the
  primaries lit and tipped in gold, a gold yoke on the cuirass, and a gilded
  halo turning behind the back.

## Rules the art keeps (tested)

- **Wings grow from the back, never the head**, in every view, for all 18
  (`goldmend-wing-fit.test.ts`).
- **Layered where they really are:** from the front behind the body
  (`wings`); from behind over the back, the head above their roots
  (`scarf`); in profile the far wing behind the body and the near wing on
  the body, over the back but **under the near arm, its hand and what it
  holds** (owner, 14 Dec). A halo's far arc goes under the ears, its near
  arc over the head (`goldmend-art.test.ts`).
- **A replaced part is a new design, never the old outline repainted**
  (owner, 14 Dec). Own wings (Lumoth, Mystowl, Cindrake, Voltkit's glider
  membranes, Halcyra's folded back wings) give way to the angel wings, each
  keeping one detail on its feathers (`WING_ACCENT`). Shells become new
  pieces (Terradon, Wombolder, Pangrove, Mossloth), with wings of light
  floating clear behind them at Stage III. Halcyra's arms and Glacelle's
  flaps become feathered; Auralynx's turning ring a ring of feathers.
  (`goldmend-backs.ts`, `goldmend-pieces*.ts`)
- **Head pieces** where the champion wore one, re-made where it sat; kept
  anatomy (Lumoth's forelock, Astrabun's moon, Wombolder's pebble) under a
  halo with the champion's mark (`goldmend-heads.ts`). Animated crests
  (Cindrake, Terradon, Sunbara) stay crests.
- **Held pieces** re-made (`heldOff`, `goldmend-held.ts`): Tidefin's feather
  blade, Pyranda's gold chestnut, Duskveil's porcelain lantern, Astrabun's
  ivory mallet. Coilemur's accent (its tail bands and coils) turns gold.
- **Duskveil keeps its fade** (owner: "Nó là ma nên cho nó mờ ok").
- **Textures per stage:** a Goldmend's art changes with its stage, so its
  textures are kept per stage (`isMythicArt`, `skinSuffix`;
  `skin-art.test.ts`).

## Where things are

| Job                                                     | File                                                                                         |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| The skins' art entries                                  | `skins/goldmend-art.ts`, `skins/goldmend-look.ts`                                            |
| Cuirass, stage gold, the design                         | `skins/modern-goldmend.ts`                                                                   |
| Wings and their two styles                              | `skins/goldmend-wings.ts`, `skins/goldmend-wing-styles.ts`                                   |
| Own parts replaced                                      | `skins/goldmend-backs.ts` (data), `skins/goldmend-pieces*.ts`, `skins/goldmend-piece-kit.ts` |
| Head pieces and halos                                   | `skins/goldmend-heads.ts`, `skins/goldmend-head-kit.ts`                                      |
| Held pieces                                             | `skins/goldmend-held.ts`                                                                     |
| Effects (halo, entrance, victory, ultimates by element) | `skins/goldmend-fx.ts`                                                                       |

## Looking at it

The owner's rule (14 Dec): zoom in on every view while designing, about
three times a contact sheet, one champion at a time, then check battle
size last. `scripts/mythic-fx-video/mythic-views.spec.ts` draws a skin's
rig from the front, the side and behind at each stage (`SKINS`, `STAGES`,
`OUT`), and `mythic-fx.spec.ts` films its moments.
