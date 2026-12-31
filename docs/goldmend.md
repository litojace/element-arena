# Goldmend: every champion's second Mythical

For 2.0 every one is drawn anew: [mythicals-2-0.md](mythicals-2-0.md).

An angel in porcelain, cracked and mended with gold (kintsugi): the
champion's own colours under a pastel glaze, bold amber cracks off the face,
and its own parts turned angelic, never wings stuck on. Owner's approvals:
the theme, the 18 names and ownership on 12 Dec 2026; the redesign on
14 Dec (pastel at 70%, "chọn C nhạt màu PASTEL 70% THẤY OK ĐÓ"; bolder
cracks, "chọn B, làm đường nứt vàng đậm hơn"; each champion's own angelic
parts; Auralynx's star crown, "T chọn B"). The whole review, with every
sheet the owner saw, is [goldmend/PROPOSAL.md](goldmend/PROPOSAL.md)
("Redesign (14 Dec)") and its pictures in `docs/goldmend/redesign/`.

## How players own it

Like the Void Knights: 750 of the champion's Void Shards, no coins
([mythic-shards.md](mythic-shards.md)). A champion keeps collecting while it
has an active Mythical you don't own (`arena_grant_shards`,
`20261212120000_mythic_pace_two_mythicals.sql`), so a player chooses which
of the two to unlock first and keeps a goal after it. A player who already
owns a champion's Void Knight starts collecting that champion's shards again
when the Goldmends arrive. Owning both earns the Twice Mythic title. The
Shop's rows: `20261214170000_goldmend_mythicals.sql`.

## The stages

- **I, Cracked:** the porcelain cuirass with its heart seal, its back the
  same garment; 5 gold cracks over the parts the front shows; the
  champion's own head piece re-made, or a halo over the head; its held
  piece re-made.
- **II, Mended:** its own parts turn angelic, each champion its own concept
  (gilded wing lobes and eye-spots, a crest, a tail bell, a votive candle,
  gold-set crystals and a star crown, marble, lily blooms…); more cracks.
- **III, Radiant:** the Stage III emblems (a rose window, a sun stone,
  olives, lilies), the gold glowing, and the gold wheel turning behind.

## Rules the art keeps (tested)

- **Wings only on champions that have them**, restyled, never replaced or
  doubled; a shell or a thing on the back is the angel itself; no glowing
  or see-through wings (PROPOSAL.md, "The rules").
- **The back shows what the front shows**, every step in every view
  (`goldmend-art.test.ts`).
- **No cracks on the body** (owner, 15 Dec: "t thấy vết nứt trên người
  skin mythic mới ko cần thiết lắm, bỏ đi"): no kintsugi pattern on any
  part and no crack seams on the cuirass, at any stage, in any view
  (`goldmend-no-cracks.test.ts`; before and after in `goldmend/no-cracks/`).
- **Cloisonné in place of the cracks** (owner, 15 Dec: "bỏ vết nứt thì
  áo quần của tướng nhìn đơn giản quá. thiết kế thêm họa tiết bù lại";
  direction 3 of [goldmend/motifs/](goldmend/motifs/README.md)): a bib of
  enamel petals in gold wire below the collar, hung under any V-neck, and
  enamel scallops along the hem, front, side and back; Stage III a second
  row of petals, beads and glints. Placed by and clipped to the champion's
  own garment cut; only curves, nothing crack-like; the enamel is the
  element's light round a deeper shade, warm lights deepened further so they
  never melt into the gold (`goldmend-cloisonne.test.ts`). A back split down
  the middle (Lumoth's, Cindrake's) keeps only the hem.
- **The Stage III halo behind the back is 80% of its first size** (owner,
  15 Dec: "t chọn 80%"; options in `goldmend/halo-options/`), stands on the
  head at rest, never on the frame's moving head, and never reaches the
  floor (`goldmend-ring.test.ts`).
- **Nothing covers a halo** (owner, 14 Dec), and a halo is on a layer the
  battle rig draws (`goldmend-art.test.ts`). Pieces on or beside the head
  stay clear of the eyes and under no other part
  (`goldmend-clear-of-head.spec.ts`).
- **Duskveil keeps its fade** (owner: "Nó là ma nên cho nó mờ ok").
- **Textures per stage:** a Goldmend's art changes with its stage, so its
  textures are kept per stage (`isMythicArt`, `skinSuffix`;
  `skin-art.test.ts`).

## Where things are

| Job                                                     | File                                                                                   |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| The skins' art entries, colours                         | `skins/goldmend-art.ts`, `skins/goldmend-look.ts`                                      |
| Cuirass, stage gold, the design                         | `skins/modern-goldmend.ts`, `skins/goldmend-kit.ts`                                    |
| Each champion's angelic parts (data)                    | `skins/goldmend-concepts.ts`, worn by `skins/goldmend-angel.ts`                        |
| The restyle steps on marked shapes                      | `skins/goldmend-restyle.ts`, `art/marks.ts`                                            |
| Swapped pieces and Stage III emblems                    | `skins/goldmend-pieces*.ts`, `skins/goldmend-emblems.ts`                               |
| The cracks, kept off the face and trim                  | `skins/goldmend-cracks.ts`, `art/pattern-over.ts`, `art/face.ts`, `art/costume-cut.ts` |
| The cloisonné on the cuirass                            | `skins/goldmend-cloisonne.ts`, `skins/cut-outline.ts`                                  |
| Head pieces and halos                                   | `skins/goldmend-heads.ts`, `skins/goldmend-head-kit.ts`                                |
| Held pieces                                             | `skins/goldmend-held.ts`                                                               |
| Effects (halo, entrance, victory, ultimates by element) | `skins/goldmend-fx.ts`                                                                 |

## Looking at it

The owner's rule (14 Dec): zoom in on every view while designing, about
three times a contact sheet, one champion at a time, then check battle
size last. `scripts/mythic-fx-video/mythic-views.spec.ts` draws a skin's
rig from the front, the side and behind at each stage (`SKINS`, `STAGES`,
`ZOOM`, `OUT`), and `mythic-fx.spec.ts` films its moments.
