**Title:** Five more knockout finishes: Copycat Splat, Nap Time, Curtain Call, Lights Out, Bad Hair Day

The finishes of chapters 3 to 7, on the slot from the PR before this one. The owner approved all five on 22 Dec, picture and sound, as in [`five-finishes.mp4`](https://github.com/litojace/element-arena/tree/claude/knockout-finishes-pictures/five-moving) (passed on by the coordinating session).

**Story mode stays off, so nobody can see, own or equip one yet.** Chapters 3 to 7 aren't on main: each adds one line to its 24-star chest (the table in `docs/knockout-finishes.md`).

## What changes

| Finish | Keeper | What plays |
| --- | --- | --- |
| Copycat Splat | Inkpurr | Three ink copies rise from puddles: two giggle behind a paw, one throws both paws up |
| Nap Time | Snoozaku | They sink onto a moon cushion, a quilt settles round them, a bubble grows and pops |
| Curtain Call | Prismell | A spotlight and a rainbow, and roses at their feet |
| Lights Out | Lumiwick | A paper lantern blows them out like a candle |
| Bad Hair Day | Storm Twins | A spark, and every hair stands on end |

- **A finish can now hold the fallen fighter:** it stays solid, sits or closes its eyes until the show fades with it. The two finishes before these don't use it and look as they did; only their tiles' framing changed.
- **Sized from each fighter's measured drawing.** Nap Time's moon hangs clear of all 18 champions and of the eight widest skins filmed; the widest reaches 50 units, and the moon's limit starts at 61.
- **Since the approval,** one small repair: a moon's shading no longer spills into its hollow, which showed as specks on dark. In a fight it looks the same (`moon-before-after.png`).
- **Sounds:** recordings with their licenses in `sounds/CREDITS.md`.

## Apps 1.0 and 1.1

**Apps 1.0 and 1.1 (build 584) keep working:** this adds five inactive rows and changes no table, function or message; the server sends nothing it didn't send after the PR before this one, whose old-app tests cover it. Nothing here touches the Founder card, its API or purchases.

## To repaint

When the bosses' new look is approved, three small drawings that live in the finishes' own files are redrawn to match: Inkpurr's copies, the Storm Twins and Lumiwick.

## Migration

`20261225190000_five_knockout_finishes.sql` adds the five rows, inactive at price 0. A file of its own, because the first two finishes' migration will have run by then. Run twice on an empty database without harm.

## Design check

- **Colours and buttons (rules 2 and 3):** no new button and no new colour in the interface; five more tiles in the Wardrobe's row.
- **Tiles** (approved by the owner on 22 Dec, passed on by the coordinating session): each picture whole, over a small cloth doll standing in for a fighter; the Wardrobe gives finishes the whole picture box, the first two included.
- **Ink boxes:** none added.
- **Six languages:** names and lines in all six; tiles looked at in Vietnamese and Spanish at 667×375 and in English at 1440×900.
- **Looked at:** each finish frame by frame over Cindrake, Shadopus and Duskveil's Eclipse skin, at the court's edge, against a wall, in four-player, on Low and with Reduce motion; Nap Time on all 18 champions; every frame of the copycats' paws at 4x.
- **README:** no change, since players can't see them yet.

## Checks

- **Unit and integration,** with main 2781db2a and the first two merged in, head fcf69c1d: 10,876 passed, 1 skipped.
- **Visual, locally, one merge earlier** (head 834e11f3)**:** 7 spec files, 87 passed: the finishes and their sounds, `match-nothing-loads`, `effect-budget`, the Wardrobe, prize cards.
- **Earlier, on main 470464ea** (not run again since): 7 more spec files, 57 passed: round ends, the pause after a knockout, the Reveal, still pictures, Low graphics.
- **Nap Time** was filmed again after main's rig learned to sleep for the comics: unchanged.
- **On the new fight shadow (#1616):** all seven filmed again and looked at up close, full show and small version.

**Lane: FULL** (a migration, the battle, shared rules, more than 25 files): merges on a green whole run with no main-red issue open. Then watch main and the migration's run.

Refs #320
