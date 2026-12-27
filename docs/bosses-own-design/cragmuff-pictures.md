# Every picture that shows Cragmuff

For handing out, 27 December 2026. He now wears the broken pillar as a crown;
nothing else about him changed, so what tells a picture is old is the missing
crown. Each file was found by his name (`grumblecrag`, `cragmuff`) or listed in
[pictures-2-0.md](../pictures-2-0.md), then opened. The times are estimates of
work for one session, not measured.

## To redo

| Picture                                                                                           | Where players see it                     | How it is made                                                                                                                                               | Estimate                                             |
| ------------------------------------------------------------------------------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------- |
| Raid splash, `art/raid-splash/grumblecrag` in 4 cuts                                              | The raid hall, a room, the profile       | A painting (the owner, in ChatGPT), then `docs/ui-remodel/tools/boss-art.py`. The reference sheet `docs/raid-splash-references/grumblecrag.webp` comes first | One painting round, then 30 minutes                  |
| Website boss card, `apps/site/img/bosses/grumblecrag.webp`                                        | The website's bosses                     | `make-images.py`, from the splash's portrait cut                                                                                                             | Minutes, after the splash                            |
| Website raid stage, `apps/site/img/raids/grumblecrag-fight-*`, 4 files                            | The website's raids                      | `scripts/site-clips/scenes.spec.ts`, then `make-scenes.py raids`; the frame is picked by eye                                                                 | 30 minutes                                           |
| Avatars 019, 045, 071                                                                             | Every player who chose one; the ids stay | Paintings, all three without a crown. 019 and 045 are close-ups cut above the brow: a crown needs a new crop, not a patch                                    | One painting round, then 30 minutes                  |
| Stickers `c1-hmph` and `finale-hug`                                                               | Chat, the story's rewards                | The sticker painter; they draw the crowned rig already and only need painting (`stickers` unit test fails until then)                                        | 30 minutes, and a look at the hug: the crown is tall |
| Keeper painting, `story/keeper-art/painted/cragmuff-0.webp`                                       | The story's Keeper                       | `KEEPERS=cragmuff` with `scripts/keeper-paint` (`keeper-art` unit test fails until then)                                                                     | 30 minutes                                           |
| Chapter 1's comics: `go-away`, `good-while`, `one-night`, `plan-a`                                | The story                                | They draw his live story page, so he is new already. The close-ups need reframing: he is taller, and `go-away`'s last one cuts his mouth                     | 2 hours, with every panel looked at at three sizes   |
| Posters (`scripts/posters`), App Store preview (`scripts/app-store/preview/fights.ts`), Instagram | Outside the game                         | Their own generators, on the finished rig. Not opened here                                                                                                   | With each one's next round for 2.0                   |

## To look at, may stay

- **The children's get-well card** (`scenery/paint/card.ts`): a child's drawing of
  him, without a crown. "They drew my horns too small" still works; a crown in
  crayon would be a nice touch. 30 minutes.
- **The Conqueror profile frame** (`scripts/boss-frames/conqueror.mjs`): wool, amber
  and horns. It is his, crown or not.

## Follow by themselves

The raid, the Spire, the briefing pictures, the crest and the end pictures
(`boss-redesign/painted/`), all painted with the rig.

## Don't show him

The README's raid and Spire pictures (Lumiwick, Prismell), the website's four
mode pictures (the duels and free-for-all ones have no boss), and his skill
sheet `boss-skills/sheets/cragmuff.webp` (rocks and ore only).

**Do first:** the reference sheet, since the splash and the avatars are painted
from it and the website card is cut from the splash.
