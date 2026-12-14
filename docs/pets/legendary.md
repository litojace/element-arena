# Legendary pets

What a Legendary pet skin has that an Epic never does (owner, 14 Dec 2026:
"kiểm tra luôn skin legendary có xứng đáng với ranking chưa luôn";
approved: "ok duyệt hướng đi cho legendary"). The audit and the ladder are
in the proposal on the branch `claude/pet-mythic-proposal`
(`docs/pets/mythic-proposal/README.md`, "Legendary").

Each rarity adds something you can see that the one below never has, and
no piece is worn by two rarities. A Legendary adds **its own piece with a
part that moves on its own**, a glow and a two-tone body, a trail in the
fight and the Plaza, and one idle move of its own.

## Its own piece

`PetSkin.legend = { piece }` (`packages/shared/src/pets.ts`). Each piece
is drawn once for any skin that names it, in that skin's colours, in every
view (`apps/client/src/pets/legend/`, one file a piece, merged by
`petLayers` like the Mythical forms). Its moving part is on the ornament's
layer, `accTop`, which the rig moves by data (`TOP_BY_LEGEND`, `TOP_PIVOT`
in `pets/pet-rig.ts`).

| Skin | Piece | What moves | Built |
| --- | --- | --- | --- |
| Spring Festival | `blossom-pin`: three large blossoms on a gold pin at the side of its head, three strands of small blossoms and gold beads hanging beside its face (mirrored from behind); it drops Fairy Ring's flower crown | the pin and strands sway, more on the move | yes |
| Sky Paladin | `winged-helm`: feathered wings at its helm's sides and a tall sky-white plume, over its own helm (`paladin-helm`: no crest, a brow pointed between its eyes, a sun on it), which no Rare or Epic knight wears | the wings and plume flutter, faster on the move | yes |
| Golden Fortress | `fortress-turret`: a castle turret on its centre scute (battlements, a gate, a gem, a gold band); it drops Treasure Shell's gems | the red pennant on its pole waves | yes |
| Sunflower Sovereign | `sunflower-crown`: a round sunflower at the foot of its sprout, a ring of golden petals round a seeded disc, its green back from behind; it drops Lotus Dream's lotus | it slowly turns as if to the light, its petals breathing | yes |
| Abyssal Emperor | `lure-crown`: a dark crown on its head with three anglerfish lures arching up, glowing in its cyan (forward over its brow in profile, above its eyes); hidden with its head from behind; it drops Reef Royal's coral crown | the lures bob | yes |
| Moon Tide | `moon-staff`: a staff on its centre scute with a crescent moon and a hanging star; it drops Lantern Keeper's lantern | the moon rocks, a boat on the tide | yes |

Layered by depth in each view (CLAUDE.md, "Designing skins"): Sky
Paladin's far wing is behind its head three-quarters on, and from behind
its wings and plume are behind its quills, only their tips past them.

### Still to build

| Legendary | Its own piece, and what moves |
| --- | --- |
| Ancient Grove | its vine cape gains a moss-and-mushroom hood; the cape's leaves ripple |
| Inferno Mane | its flame mane flickers on its own layer; embers lift off its tips |
| Dragonling | its horns (its own, unlike Void Howler's crescents) and small dragon wings on its back that beat |

Then the Plaza draws a Legendary's trail, and each gets one idle move of
its own.

## Tests

`tests/unit/pet-legend.test.ts`: a Legendary's accessory is worn by no
lower rarity (none still shares one), each piece is one Legendary's, drawn in every view on its own
layer, moved by the rig, and Sky Paladin's wings sit by depth.
`tests/unit/pet-shell-mount.test.ts`: the turret and its pole stand on the
centre scute in every view.

Pictures: [Moon Tide, Abyssal Emperor and Sunflower Sovereign in five views](legendary/views-part2.webp); [Spring Festival, Sky Paladin and Golden Fortress in five views](legendary/views-2x.webp); [the three helmed Quillpups (Sky Paladin, Little Knight, Frost Knight)](legendary/helms.webp): under a helm a Quillpup's spiky hairline is hidden (pet-bodies.ts `quillCap`), so the helm meets its fur with a smooth edge.
