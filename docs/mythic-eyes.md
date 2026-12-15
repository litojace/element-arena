# Mythical and Legendary eyes

A Mythical skin finishes its champion's eyes so the top rarity reads on the
face too (owner, 14 Dec: "thiết kế mắt của tướng skin mythic nên design lại
cho đẹp và hợp với ranking"). The champion keeps its own eye shape, iris
colour and expression; the set adds one finish, the same on all 18
champions, from the set's data (`SET_EYES` in
`apps/client/src/skins/mythic-eyes.ts`). The finish sits on top of the
depth every iris has by rank ([eye-depth.md](eye-depth.md)).

|              | Void Knight                                                                    | Goldmend                                                                 |
| ------------ | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------ |
| Iris         | its own colour                                                                 | its own at the top, blending into warm gold toward the bottom (two-tone) |
| Arc of light | round the iris's bottom, fading out at its sides, in the set's rune (2.2 wide) | the same in gold, slimmer (1.2)                                          |
| Light        | the rune's hot core welling up from the iris's bottom, a big star catchlight   | the element's hot core, the same star                                    |
| Stages       | the same at I, II and III                                                      | the same at I, II and III                                                |

The owner picked these from a proposal (14 Dec; the sheets are on the
branch `claude/mythic-eyes-proposal-1214`, never merged): Void Knight "A+",
Goldmend "Two-tone", each with the rim drawn as "R2", an arc of light
under the iris. A full lit ring read as a second eye, and a Stage III glow
and twinkle were dropped so every stage looks like Stage I.

Rules the finish keeps:

- **Open eyes only.** Moods (happy, hurt, dizzy) keep the shared shapes;
  a view from behind draws no eyes and so no finish.
- **Over the eye, never over the face.** The finish is on the eyes layer;
  cracks and armour stay off the eyes (`art/face.ts`).
- **Every eye shape.** Where each shape's iris and lid sit is one table
  (`SHAPE`). Beady eyes (Wombolder) take a lit dot and a star instead of an
  arc; closed eyes (Sunbara) take nothing; a lowered lid
  (Terradon, Mossloth) gets a smaller, lower star.
- **One white star per eye** (owner, 14 Dec: Voltkit's showed the
  finish's star stacked on its own sparkles). Under a finish, the eye's own
  big catchlight steps aside (`ownGlint` in creature-design.ts: a round
  glint, Voltkit's sparkles, Tidefin's drop, Auralynx's diamonds,
  Pangrove's leaf, Glacelle's ice diamond, the glowing eyes' glint) and the
  finish's star takes its place; the small round glints stay. Astrabun's
  yellow star is its pupil: its white star is smaller and sits clear of it.
  `tests/unit/mythic-eyes.test.ts` counts the white stars in every eye.
- **Never a ring.** The light is an open arc under the iris, never a
  closed ring round it.
- **Line weight.** Drawn at the usual widths; `outlined` thins them where
  the picture is made (docs/art-line-weight.md).

Look at all 18 with
`npx tsx scripts/skins/mythic-eyes-sheet.ts <void|goldmend> <out.png>`:
front, side and back close-ups at Stages I, II and III, then battle size
at 1× and 2×. Current sheets: `docs/mythic-eyes/void-all18.webp`,
`docs/mythic-eyes/goldmend-all18.webp`. Tested by
`tests/unit/mythic-eyes.test.ts`.

## Legendary eyes

A Legendary skin's eyes take the same finish a step lighter, so the rank
still reads (owner, 14 Dec: "làm lại mắt legendary luôn, nhẹ hơn mythic";
picked "L4" from a proposal on `claude/legendary-eyes-proposal-1214`, never
merged). One entry, `SET_EYES.legendary`, for all 162 (9 collections × 18):

- **The same arc, about 70%:** 1.55 wide (a Void Knight's is 2.2), at 70%
  of its brightness, with the core's light rising from the iris's bottom.
- **A smaller star:** three quarters of a Mythical's, in the same place,
  over the upper glint, which steps aside for it (one white star per eye).
- **The collection's accent**, never a new colour: the first colour of the
  pieces its skills throw (`LEGEND_TOUCH`: Hồn Việt's mai yellow, Sky
  Pirates' doubloon gold, Alma Mexicana's rosa mexicano...), or the skin's
  skill colour where the collection names none (Nova Vanguard).
- **A dark edge where the accent melts in.** The accent is the
  collection's, whatever the champion's eyes, so where it is close to the
  iris's own colour (`colourGap` under `CLOSE_GAP`: Sun Dynasty's gold on
  Coilemur's gold eyes) a thin dark edge goes under the arc's brightest
  part. A rule on the two colours, never a list of champions.
  The Void Knights take the same edge (owner, 15 Dec): a Void Knight's
  rune is often its champion's iris colour (Stormcrown, Sunforged,
  Starweaver...), and without it the arc only made the iris look thicker.

The same rules as the Mythicals': open eyes only, never a ring, nothing
from behind. Sheets: `docs/legendary-eyes/<collection>-all18.webp`, made
with `npx tsx scripts/skins/mythic-eyes-sheet.ts <collection> <out.png>`.
Tested by `tests/unit/legendary-eyes.test.ts`.
