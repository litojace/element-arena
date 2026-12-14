# Mythical eyes

A Mythical skin finishes its champion's eyes so the top rarity reads on the
face too (owner, 14 Dec: "thiết kế mắt của tướng skin mythic nên design lại
cho đẹp và hợp với ranking"). The champion keeps its own eye shape, iris
colour and expression; the set adds one finish, the same on all 18
champions, from the set's data (`SET_EYES` in
`apps/client/src/skins/mythic-eyes.ts`).

|                    | Void Knight                                                                  | Goldmend                                                                 |
| ------------------ | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Rim round the iris | thick, in the set's rune (edge 3.6, rune 2.2)                                | slim, gold (edge 2.2, gold 1.2)                                          |
| Iris               | its own colour                                                               | its own at the top, blending into warm gold toward the bottom (two-tone) |
| Light              | the rune's hot core welling up from the iris's bottom, a big star catchlight | the element's hot core, the same star                                    |
| Stage III          | a soft glow of the rune round the iris, a twinkle at each outer corner       | the same in gold                                                         |

The owner picked these from a proposal of six finishes per set (14 Dec;
the sheets are on the branch `claude/mythic-eyes-proposal-1214`, never
merged): Void Knight "A+", Goldmend "Two-tone".

Rules the finish keeps:

- **Open eyes only.** Moods (happy, hurt, dizzy) keep the shared shapes;
  a view from behind draws no eyes and so no finish.
- **Over the eye, never over the face.** The finish is on the eyes layer;
  cracks and armour stay off the eyes (`art/face.ts`).
- **Every eye shape.** Where each shape's iris and lid sit is one table
  (`SHAPE`). Beady eyes (Wombolder) take a lit dot and a star instead of a
  rim; closed eyes (Sunbara) take only the Stage III twinkle; a lowered lid
  (Terradon, Mossloth) gets a smaller, lower star.
- **Line weight.** Drawn at the usual widths; `outlined` thins them where
  the picture is made (docs/art-line-weight.md).

Look at all 18 with
`npx tsx scripts/skins/mythic-eyes-sheet.ts <void|goldmend> <out.png>`:
front, side and back close-ups at Stages I, II and III, then battle size
at 1× and 2×. Current sheets: `docs/mythic-eyes/void-all18.webp`,
`docs/mythic-eyes/goldmend-all18.webp`. Tested by
`tests/unit/mythic-eyes.test.ts`.
