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

No two share a silhouette, a head piece or a held thing.

| Skin             | Champion | Set         | What it is                                                          | Stage III adds                           |
| ---------------- | -------- | ----------- | ------------------------------------------------------------------- | ---------------------------------------- |
| Storm Revenant   | Voltkit  | Void Knight | A knight the storm raised: a sallet with a plume of storm, a glaive | A crown of blades, the storm's own wings |
| Hellforge        | Cindrake | Void Knight | Smith and forge in one: a crucible helm, a furnace door, a hammer   | A cog-sun behind it, the hammer on fire  |
| Void Inquisitor  | Mystowl  | Void Knight | A hooded judge: third eye, feathers of plate, a sealed book         | A sunburst of quills behind it           |
| Abyssal Reaver   | Tidefin  | Void Knight | A deep-sea diver: porthole helm, angler's lure, anchor              | A leviathan's jaws round it              |
| Rimebane         | Glacelle | Void Knight | Winter in armor: rimed helm, ice antlers, a caged heart             | A stag king's antlers, a wide cloak      |
| Thunderglaze     | Voltkit  | Goldmend    | A storm angel: a pleated alb, a bolt diadem, the Thunder Bell       | A halo of bolts, great wings             |
| Oracle Porcelain | Mystowl  | Goldmend    | A night oracle: a hood of moon phases, an orb in its armillary      | A moon on the halo, great wings          |
| Kilnheart        | Cindrake | Goldmend    | A living kiln: a bottle-oven mitre, a small kiln on a staff         | Wide wings of flame feathers             |
| Celadon Tide     | Tidefin  | Goldmend    | A sea empress in green celadon, pouring from a ewer                 | A great scallop shell behind it          |
| Frostglaze       | Glacelle | Goldmend    | A snow maiden: kokoshnik, lace veil, a monstrance                   | The first snowflake, behind it           |

Each costume's `index.ts` says what every stage adds.

## Learned while drawing

- **Not every rig draws a back piece.** On Duskveil, Pyranda, Glacelle,
  Halcyra, Sunbara and Shadopus a piece on `backpiece` shows on a sheet and
  not in the game: pass `backOn: "wings"` to `dressedChest`. Add each new skin
  to a group in `scripts/costumes-2-0/looks.ts`, so
  `tests/unit/tailored-layers.test.ts` checks it.
- **Look for faces.** Two slanted arms over an empty middle read as a frown at
  battle size: give a wheel, a flake or a fan a clear hub.
- **From behind, the skin's gold halo effect turns in front of a Goldmend.** Keep
  what lies under it plain, with no gold ring of its own.
- After every change, measure the rig's crops again (`scripts/rig-bounds/`).

## Pictures

`scripts/mythicals-2-0/sheet.ts` draws one skin beside today's;
`owner_sheet.py` puts it over pictures from a match and the Lobby
(`scripts/costumes-2-0/game/`, `GROUP=<name>`).
