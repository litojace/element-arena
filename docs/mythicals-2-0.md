# Mythicals drawn anew for 2.0

Both Mythical sets, the Void Knight and Goldmend, are drawn again on the 2.0
bodies (owner, 25 Dec 2026), champion by champion. Ids, names, prices, colors
and the three Awakening stages stay as they are. The kit they are cut from is
[fashion-collections.md](fashion-collections.md), "Tailoring for the 2.0
bodies"; what an angel must keep is in [goldmend.md](goldmend.md).

- **Void Knight:** dark plate, worn edges, rivets and one rune light in the
  skin's color (`skins/tailored/armor/`).
- **Goldmend:** glazed porcelain mended in gold, a halo nothing covers
  (`skins/tailored/vestment/`).

## Each one's own idea

No two share a silhouette, a head piece or a held thing. None is a sacred thing
of any faith: no cross, mitre, monstrance, censer or altar piece, and no name
from one in the code either (owner, 25 Dec).

| Skin                | Champion | Set         | What it is                                                                                   | Stage III adds                              |
| ------------------- | -------- | ----------- | -------------------------------------------------------------------------------------------- | ------------------------------------------- |
| Storm Revenant      | Voltkit  | Void Knight | A knight the storm raised: a sallet with a plume of storm, a glaive                          | A crown of blades, the storm's own wings    |
| Hellforge           | Cindrake | Void Knight | Smith and forge in one: a crucible helm, a furnace door, a hammer                            | A cog-sun behind it, the hammer on fire     |
| Void Inquisitor     | Mystowl  | Void Knight | A hooded judge: third eye, feathers of plate, a sealed book                                  | A sunburst of quills behind it              |
| Abyssal Reaver      | Tidefin  | Void Knight | A deep-sea diver: porthole helm, angler's lure, anchor                                       | A leviathan's jaws round it                 |
| Rimebane            | Glacelle | Void Knight | Winter in armor: rimed helm, ice antlers, a caged heart                                      | A stag king's antlers, a wide cloak         |
| Thunderglaze        | Voltkit  | Goldmend    | A storm angel: a pleated robe, a bolt diadem, the Thunder Bell                               | A halo of bolts, great wings                |
| Oracle Porcelain    | Mystowl  | Goldmend    | A night oracle: a hood of moon phases, an orb in its armillary                               | A moon on the halo, great wings             |
| Kilnheart           | Cindrake | Goldmend    | A living kiln: a bottle-kiln crown, a small kiln on a staff                                  | Wide wings of flame feathers                |
| Celadon Tide        | Tidefin  | Goldmend    | A sea empress in green celadon, a blue train, a ewer that pours                              | A great scallop shell behind it             |
| Frostglaze          | Glacelle | Goldmend    | A snow maiden: kokoshnik, lace veil, the Winter Heart                                        | The first snowflake, behind it              |
| Spectral Warden     | Auralynx | Void Knight | A ghosts' jailer: a lantern helm with a ghost inside, a cell door, a halberd                 | The jail's gate behind it                   |
| Fallen Lightbringer | Lumoth   | Void Knight | A sun that fell: a crooked ray crown, torn steel moth wings, a candle-lit sword              | Wider wings, the second candle lit          |
| Obsidian Bulwark    | Terradon | Void Knight | A castle on legs: a tower helm with ram horns, a portcullis shell, the shield Last Gate      | Obsidian spires out of the walls            |
| Crimson Sovereign   | Duskveil | Void Knight | A king of briars: a hood of steel lames in a high collar, bull horns, a caged drop of light  | The throne it brought along, in briar roses |
| Prism Reliquary     | Auralynx | Goldmend    | A prism lantern that walks: a glasshouse roof, a coat of colored panes, the First Prism      | A kaleidoscope wheel behind it              |
| Lumen Relic         | Lumoth   | Goldmend    | A candle bearer: a wreath of candles, wings like lampshades, the lamp Vigil on a crook       | Wide wings, a halo of three stones          |
| Mended Mountain     | Terradon | Goldmend    | A mountain that walks: a pavilion roof for a hat, a cloud collar, a tiny pine in a bowl      | Three roofs, a range of peaks behind it     |
| Crescent Vessel     | Duskveil | Goldmend    | The ferryman of the moon: a boat on the brow, the month round the shoulders, a ferry lantern | The great boat, a star lamp at each end     |

A batch that is drawn but not approved yet goes in `skins/tailored/waiting.ts`:
its skins look as they did until it moves to `tailored/index.ts`.

Each costume's `index.ts` says what every stage adds.

## Learned while drawing

- **Not every rig draws a back piece.** On Duskveil, Pyranda, Glacelle,
  Halcyra, Sunbara and Shadopus a piece on `backpiece` shows on a sheet and
  not in the game: pass `backOn: "wings"` to `dressedChest`
  (`tests/unit/tailored-preview.test.ts` checks it). Add each new skin to a
  group in `scripts/costumes-2-0/groups.ts`, so a match and the Lobby show it.
- **Tidefin's paw takes its back piece to strike** (`Redesign.backWeapon`), so what
  a whole costume hangs there goes on the wings' layer too. Look at every skin in
  a film (`scripts/champion-redesign/skin-moves.ts`): no still picture shows it.
- **Look for faces.** Two slanted arms over an empty middle read as a frown at
  battle size: give a wheel, a flake or a fan a clear hub.
- **From behind, the skin's gold halo effect turns in front of a Goldmend.** Keep
  what lies under it plain, with no gold ring of its own.
- **Cindrake keeps the flame on its tail.** Wings open above it and head cloth
  ends short of it (`tests/visual/redesign-motion.spec.ts` checks every move).
  The Hellforge's forge would stand before it, so there the tail runs
  along the floor, out past the forge (`void/cindrake/tail.ts`).
- **Terradon's shell stands alone in Shell Up.** Side on, the wall and the
  mountain go on under the body, or a cut half is left on the court
  (`Redesign.tuckedShell`, `tests/unit/redesign-terradon-tucked.test.ts`).
- **A rune can say more than you mean.** No Y on a stem (the Algiz rune), no
  six-pointed star, nothing like a cross: a bolt, a key, a small castle or two
  curves of thorn do the same job.
- **A Mythical stands beside a Legendary.** `scripts/mythicals-2-0/ranks.ts` puts
  a champion's Hồn Việt beside its Mythicals at Stages I and III: Stage I must
  already look a step above.
- After every change, measure the rig's crops again (`scripts/rig-bounds/`).

## Pictures

`scripts/mythicals-2-0/sheet.ts` draws one skin beside today's;
`owner_sheet.py` puts it over pictures from a match and the Lobby
(`scripts/costumes-2-0/game/`, `GROUP=<name>`).
