# Pets for 2.0: notes

**What the game draws now:** the new pets, all three species in every look
(`PET_CAST` in `apps/client/src/pet-redesign/in-use.ts`, on the 2.0 branch
only; app 1.x keeps version 1's). The owner chose the bodies (B for Sproutling
and Quillpup, B2 for Shellkin) and approved the looks' style on 30 Dec 2026.
How a look is made, and what each one wears: [pets-2-0-looks.md](pets-2-0-looks.md).

Version 1's drawings (`pets/pet-art.ts`, `pet-bodies.ts`, `pets/mythic/`) stay
until 2.0 is out, so `PET_CAST` can go back in one line; its tests ask for them
by name (`tests/unit/pet-cast.ts`, `asVersion1Draws`). Deleting them is a change
of its own, later.

The rest of this page is the record of round one: the three Classics drawn in
two directions, before the owner chose.

## The two directions

- **A: today's pet, polished.** The same outline and temper, softer light,
  round tips and corners, a designed side and back.
- **B: bolder.** One idea each, still the same pet to its owner.

|            | A                                                                     | B                                                                               |
| ---------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Sproutling | A pear-soft seed, a leaf collar round the stem, a curled root as tail | A gumdrop with two big leaves, a flower bud, a heart for a face and on its back |
| Quillpup   | Fat round-tipped quills in rows, a short blunt snout                  | A quiff over a big pale heart of a face, one round burr of quills down its back |
| Shellkin   | The same low shell with soft plates and a smooth rim, an awake face   | A tall cushion of a shell with puffed plates, a big head, a rim piped in cream  |

They stay apart from the champions: no tortoise with a sprout (Terradon), no
leaf cape or mane (Pangrove, Mossloth).

## How it is built

A design (`pet-redesign/registry.ts`, `PetDesign`) draws the parts version 1
has, by the same names, in the same 100-unit box (ground at y 92), so the rig's
moves play. It names the anchors (`shape`) and joints (`pivots`) that moved.
`kit.ts` holds the family's light, eye, foot and hand; `leaf.ts`, `quills.ts`,
`quillpup-face.ts` and `shell.ts` what A and B of one species share.

- Sheets: `npx tsx scripts/pets/redesign/sheet.ts <out.png>` (the Classics),
  `skins-sheet.ts <species> <out.png>` (every look on the new bodies).
- Real screens: `PETS_CAST=A` (`B`, `classic`) with
  `scripts/pets/playwright.config.ts` (Lobby, Plaza, a fight, the Shop).
- Cost: `npx tsx scripts/pets/redesign/cost.ts`.

## Cost

Texture area is all parts in all five views, trimmed as the game trims them, in
the art's square units; the svg is what those views weigh.

|                                | Today           | A               | B               |
| ------------------------------ | --------------- | --------------- | --------------- |
| Sproutling                     | 24,374 / 56 KB  | 27,339 / 64 KB  | 28,762 / 60 KB  |
| Quillpup                       | 38,369 / 117 KB | 37,937 / 98 KB  | 39,927 / 92 KB  |
| Shellkin                       | 32,603 / 83 KB  | 33,806 / 71 KB  | 37,221 / 69 KB  |
| Heaviest common, today's limit | 40,940 / 129 KB | 40,595 / 109 KB | 41,873 / 103 KB |
| Heaviest rare                  | 45,387 / 120 KB | 44,955 / 101 KB | 46,975 / 95 KB  |
| Heaviest epic                  | 72,769 / 141 KB | 72,337 / 126 KB | 74,327 / 124 KB |
| Heaviest legendary             | 62,111 / 141 KB | 61,679 / 121 KB | 63,724 / 117 KB |
| Heaviest mythical              | 50,697 / 192 KB | 50,270 / 149 KB | 53,200 / 150 KB |

All six Classics are inside the limit (today's heaviest of the same rarity), and
so is every look on A. On B eight looks go over it until round two trims them:
seven Quillpups by 2 to 5% (Mossy, Little Knight, DJ Spike, Inferno Mane, Comet
King, Void Howler, Tiny Climber) and Aurora Bloom by 1.5%. `cost.ts` lists them.

**Recommended:** B for Sproutling and Shellkin, A for Quillpup. B's quiff hides
most of the quills from the front, so A reads more as a hedgehog. That mix has
about 25 looks to refit, and one over the limit (Aurora Bloom).

## Accessories to refit

Counted by eye on `skins-sheet.ts`, front, side and back, of the 64 looks that
aren't a Classic. The rest sit well as they are, through the anchors.

- **A: about 16.** Sproutling 5 (Rose Waltz, Honeybee, World Seed, Aurora
  Bloom, Tiny Climber: the new tail, the glow finish). Quillpup 7 (Desert
  Bandit, DJ Spike, Rocket Pup, Inferno Mane, Dragonling, Comet King, Void
  Howler: the ear and locks in profile, the color finish). Shellkin 4 (Deep
  Diver, Captain, Pearl Belle, Nebula Shell).
- **B: about 27.** Sproutling 8 (A's five, Lotus Dream, Ancient Grove, Morning
  Dew: the bud). Quillpup 9 (Mossy, Sky Pilot, Party Pup, Superpup, Rocket Pup,
  Inferno Mane, Dragonling, Comet King, Void Howler). Shellkin 10 (A's four,
  Moss Stone, Treasure Shell, Golden Fortress, Moon Tide, Ancient Leviathan,
  Tiny Climber: the taller shell).

The Legendary and Mythical color finishes (`pet-bodies.ts`) are part of version
1's bodies: a new body shows the look's plain colors until round two draws them.

## Every other place that shows a pet

Follow by themselves (they draw through `pets/pet-art.ts` or `pet-paint.ts`):
the Lobby, a fight, the Plaza and its name badge, the Shop, My Pets, the
fitting room, the bought screen, the pick room and the rooms list.

To check by eye or redo by hand, not touched yet:

- **Story comics:** the villagers are pets through `pet-paint.ts`, so they
  change with the switch. Their fitted parts don't: `cast/pet-face.ts`
  (Shellkin's face box), `closed-eyes.ts`, `foot-shades.ts`, `carried.ts`,
  `pet-stance.ts` in `apps/client/src/story/comic/`. Scenery painted into
  pictures with a pet in it needs a look too.
- **Website:** `apps/site/img/pets/` (three species, five files each), the
  scenes of `apps/site/tools/make-scenes.py`, `gen-data.ts`, and the words
  about each pet in six languages.
- **README:** `docs/readme/pets.webp`, and `lobby`, `plaza`, `shop`,
  `pick-room` and the fights wherever a pet is in the picture.
- **Stores:** `scripts/store-art/v8/kit.ts` and `spotlight.ts`,
  `scripts/app-store/figures.ts`.
- **Instagram and Reels:** `scripts/instagram/` (`screens.spec.ts`,
  `update.spec.ts`, `holiday/christmas-scene.ts`); posts already out stay.
- **1.x:** nothing. The switch lives on the 2.0 branch only.

## The comics: feet, height and bubbles

From `npx tsx scripts/pets/redesign/stance.ts` (front view, art units; feet
down, eyes as a share of the drawing's height from its top):

| Pet        |        | Today | A    | B    |
| ---------- | ------ | ----- | ---- | ---- |
| Sproutling | feet   | 91.8  | 92.5 | 92.5 |
|            | height | 73.3  | 74.8 | 79.0 |
|            | eyes   | 0.57  | 0.58 | 0.64 |
| Quillpup   | feet   | 93.0  | 93.0 | 93.0 |
|            | height | 73.0  | 72.5 | 69.3 |
|            | eyes   | 0.40  | 0.42 | 0.47 |
| Shellkin   | feet   | 91.5  | 92.5 | 92.5 |
|            | height | 56.8  | 57.8 | 65.3 |
|            | eyes   | 0.57  | 0.53 | 0.55 |

- **Feet:** the same ground line in all of them, within 1 unit.
- **Height:** A within 2 units in every view. B moves it: Sproutling 4 to 6 taller
  (bigger leaves), Quillpup 4 to 5 shorter (no spikes on top), Shellkin 8 to 14
  taller, most from the side (the high shell). A comic sizes a
  villager by its own box to its spot's height, so on a page the height and feet
  stay and the pet's width and face change size: a B Shellkin comes out about a
  fifth narrower. Two that touch or carry something need a look.
- **Bubble:** the tail aims at a share of the box (0.6 down; a Shellkin at the
  middle of `cast/pet-face.ts`), so the point itself stays. The face stays within
  0.07 of the height of where it was, B's Sproutling and Quillpup the most.

**Pages with villagers: 153, in 61 of the 107 comics** (every variant counted;
the list was read from each page's data). Chapter 1: 9 comics, 2: 9, 3: 7,
4: 9, 5: 9, 6: 9, 7: 7, 8 (`c8`): 2. The full list of pages and names comes
from `scripts/pets/redesign/comic-pages.ts`.

**Also checked:** no story sticker is drawn from a pet, the results screen's
stage draws none, and `docs/pictures-2-0.md` lists `img/pets` as pets alone.

## Round two

The owner chose B for all three on 30 Dec 2026, with Shellkin's shell too high
and too narrow. Each rarity's batch is shown in the real screens and checked
before the next one starts.

- **Shellkin's proportions:** the owner chose B2 (30 Dec 2026): version 1's
  width and height, its head 8% smaller (`SHELL` and `HEAD_SIZE` in
  `pet-redesign/shellkin.ts`). A, the first B shell and B1 are gone from the
  code; "new" is the one new drawing per pet (`PetCast`).
- **Common, Shellkin (7):** color only too; Moss Stone keeps its garden.
- **Common, Sproutling and Quillpup (14):** color only, plain on purpose, so the
  rarer ones stand out. Mossy's moss moved onto the new quiff and coat
  (`PetDesign.moss`). All are under today's heaviest Common: from behind,
  Quillpup's head is now only the nape that shows.
- **Rare (15), Epic (16), Legendary (9), Mythical (6):** every accessory is
  drawn for its new body in `pet-redesign/worn/`: `<species>.ts` (Rares and the
  shared pieces), `<species>-epic.ts`, `<species>-legend.ts`. `worn.ts` says how
  a piece lies on the parts (`dress`). A Legendary's or a Mythical's own piece
  (`pets/legend/`, `pets/mythic/`) still comes from version 1 and is moved, sized
  or added to by `PetDesign.refits`.
- **Rarer is more shape, not only color:** a Rare wears one thing; an Epic wears
  a made thing seen from all five views; a Legendary changes its silhouette
  (leaf cloak, sun petals, towers, a fin, waves, a cape, a dragon's tail); a
  Mythical has its own form and effect round it.
- **Cost:** every look is within today's heaviest of its rarity (`cost.ts`). The
  tightest are the Epics, by 14 units of 72,769.
- **Visual specs on the new bodies:** `VISUAL_PET_CAST=new` before the usual
  Playwright command.
- **For account 1:** the comic pages where figures touch or hold something, and
  the 7 to adjust: [pets-2-0-comics.md](pets-2-0-comics.md).

## Into the shell, into a ball

Both face us all the way through (`moves/shellkin-moves.ts`,
`moves/quillpup-moves.ts`), half a second in and half a second out.

- **Tuck:** the head goes straight back into the opening
  (`shellkin-opening.ts`), smaller and darker by as much, the dark being the
  head's own outline; then two eyes blink in there. A hat waits outside.
- **Curl:** the coat of its back, as its look has it from behind, spreads
  from a tuft at its top over the crown and the eyes to the nose, solid all
  the way and no wider than the root of how far down it is, so it stays inside
  the head's outline; the quills of its belly come down from behind its cheeks
  (`quillpup-ball.ts`). Its edge runs from quill tip to
  quill tip, drawn for each view.
- **Kept parts** (`moves/kept.ts`) are painted with the pet and shown only by
  a move. `Joint.shown` is how much of one shows (0-1), so it fades in and
  out, unless it starts tiny or hidden and grows. A move cut short by a tap melts into the next (`pets/pose-ease.ts`).
