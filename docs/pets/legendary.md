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

### Part 3

| Skin | Piece | What moves | Built |
| --- | --- | --- | --- |
| Ancient Grove | `moss-crown`: a mossy mound at its sprout's foot with two tiny red-capped mushrooms and a fern curl, beside its own vine cape | the mushrooms wobble | yes |
| Inferno Mane | `flame-crest`: four S-curved, leaning flame tongues of uneven height (orange-red at the base to a white-hot core at the tip) rising from a small gold circlet on its crown, over its own flame mane; behind its quills from behind | the flames flicker | yes |
| Dragonling | `dragon-wings`: small dragon wings on its back, beside its own horns (unlike Void Howler's crescents): behind it from the front with their tips past it, over its back from behind, near wing in front and far wing behind in profile | the wings beat, faster on the move | yes |

What carries each piece is data (`LEGEND_CARRIER` in `pets/pet-rig.ts`): Abyssal Emperor's lures ride its head, Dragonling's wings its body though its horns are on its head.

## Its trail in the Plaza, and its own idle move

- **Trail:** the Plaza draws a Legendary's or a Mythical's trail as it runs, as a fight does: a pool of eight glowing dots with a darker edge for the light floor (`pets/pet-trail.ts`, drawn by `plaza/plaza-pets.ts`; none with Reduce motion). [In the Plaza](legendary/plaza-trail.webp).
- **Idle move:** now and then while it waits in the Lobby, and on a tap in the Lobby and the Plaza, a Legendary flaunts its piece (`flaunt`, 1.2 s, `petMoves`): its piece's own move up to 3.5 times bigger, its head tipped proud. It is one of its waiting moves, no more often than the others. Never in a fight, which plays only a pet's power.

## Tests

`tests/unit/pet-legend.test.ts`: a Legendary's accessory is worn by no
lower rarity (none still shares one), each piece is one Legendary's, drawn in every view on its own
layer, moved by the rig, and Sky Paladin's wings sit by depth.
`tests/unit/pet-shell-mount.test.ts`: the turret and its pole stand on the
centre scute in every view.

In a fight, all nine, 8 frames: [strip](legendary/fight.webp), [zoomed](legendary/fight-zoom.webp) (Moon Tide, Abyssal Emperor, Sky Paladin, Spring Festival): their pieces read at fight size, and the fight's own particles (pet-follow.ts) stay round their feet and shells, off their faces.

Pictures: [Ancient Grove, Inferno Mane and Dragonling in five views](legendary/views-part3.webp) and [front, side and back zoomed](legendary/views-part3-zoom.webp); [Moon Tide, Abyssal Emperor and Sunflower Sovereign in five views](legendary/views-part2.webp); [Spring Festival, Sky Paladin and Golden Fortress in five views](legendary/views-2x.webp); [the three helmed Quillpups (Sky Paladin, Little Knight, Frost Knight)](legendary/helms.webp): under a helm a Quillpup's spiky hairline is hidden (pet-bodies.ts `quillCap`), so the helm meets its fur with a smooth edge.
