import type { CharacterId } from "@arena/shared";
import { WORLD_ART } from "../../../packages/shared/src/world-art";

/**
 * The ground a champion stands on: ONE rule for every view (owner, 27 Nov
 * 2026: "the shadow and aura's position and shape come first, and must be
 * the same across the whole game"; in the Lobby they changed size and shape
 * between champions, floaters and standers differed, and Shadopus's
 * tentacles poked out of them).
 *
 * The shadow and the aura are one ellipse on the ground under the body:
 * - its centre is the champion's ground point: the standard feet line,
 *   lower by `groundDrop` for the few whose art reaches below it;
 * - its width follows the champion's `footprint`;
 * - its shape comes from three sets of numbers, and only three:
 *   - BATTLE_SHADOW_FLAT in a fight (PvP, raids and the Spire): the court's
 *     own plane, where the rings round every fighter's feet lie;
 *   - BATTLE_GROUND_FLAT on the Plaza and under the signature scenes;
 *   - MENU_GROUND_FLAT and MENU_GROUND_WIDE on the menus' stages, seen from
 *     the front: the Lobby, the Fighters page, the Shop and Wardrobe, the
 *     menu art's own shadow (cards, the VS screen, results, the loading
 *     runner) and the cosmetic previews.
 *   The owner (28 Nov 2026) first had every view take the battle's shape,
 *   then found it too wide on the menus (29 Nov: "option A, 0.2, the same
 *   for the Lobby, Shop and Wardrobe; keep PvP and the Plaza at 0.375").
 *   On 22 Dec 2026 they asked why a fighter's shadow was flatter and wider
 *   than its aura and target ring, and chose a smaller one on the rings'
 *   plane for fights (battle/fighter-shadow.ts); the Plaza stays as it was.
 * A champion that floats keeps the same ellipse: only its body hovers above
 * it (HOVERING in creature-design.ts).
 *
 * Fix the numbers here; no view special-cases a champion or keeps its own
 * flatness. tests/unit/ground.test.ts holds the views to this file.
 */

/**
 * Height over width of a champion's shadow and aura on the Plaza, of the
 * signature scenes' ground, and what a pet's shadow in a fight is worked out
 * from (pet-follow.ts makes it 1.6 times as deep: near the court's plane).
 */
export const BATTLE_GROUND_FLAT = 18 / 48;
/**
 * Height over width of a champion's shadow, equipped aura and moss in a
 * fight: the court's plane, as every ring on it.
 */
export const BATTLE_SHADOW_FLAT = WORLD_ART.groundY;
/**
 * How dark a shadow on the Plaza's ground is: a champion's (plaza-ground-
 * marks.ts) and every still thing's and prop's (hub-art/gfx.ts `shadow`),
 * one sun straight overhead for all of them (owner, 21 Dec: "Bóng của tất
 * cả vật thể của plaza ... đi theo mặt trời chiếu từ trên xuống ... Cho hợp
 * với bóng của tướng").
 */
export const PLAZA_SHADOW_ALPHA = 0.28;
/**
 * Height over width of a champion's shadow and aura on the menus' stages:
 * flatter, as their camera looks at the champion from the front (owner's
 * choice, 29 Nov 2026).
 */
export const MENU_GROUND_FLAT = 0.2;
/**
 * How wide a champion's shadow and aura are on the menus' stages, against
 * the battle's (1 = as wide).
 */
export const MENU_GROUND_WIDE = 1;
/** The standard footprint: half the shadow's width, in art units. */
export const FOOTPRINT = 32;

/**
 * How far below the standard feet line a champion's art reaches (art
 * units): its ground point is that much lower, so the lowest point of its
 * feet (tentacle tips, talons; a floater's lowest tip at rest, which it
 * hovers above when it moves) stands in the middle of its shadow, not
 * through it. Measured from the live rig at rest on the
 * Lobby's stage for every champion (7 Dec 2026, owner: "phải chắc chắn
 * rằng chân của tướng đứng ngay giữa phần shadow đậm"), and held there by
 * tests/visual/feet-on-shadow.spec.ts, which prints the value to set for a
 * new champion. No limit: a champion reaches as low as its art does (owner,
 * 6 Dec: "mở rộng clearance ra không được có limit gì cả"); it may also be
 * negative, for feet that end above the line.
 */
const DROP: Partial<Record<CharacterId, number>> = {
  shadopus: 14.5,
  glacelle: 12.5,
  halcyra: 7,
  mossloth: 4,
  wombolder: 4,
  terradon: 3,
  duskveil: 2.5,
  mystowl: 2.5,
  sunbara: 2,
  pangrove: 2,
};
/**
 * The menus' stages keep their floor still: one line for every champion,
 * and the champion is raised or lowered onto it (fighter-art.ts
 * stageLift), never the floor moved under it (owner, 6 Dec: "lấy bóng của
 * MỜI làm chuẩn"; the Shop's rings with Voltkit as the measure).
 * - STAGE_FLOOR_Y: the stage light's lit disc and rings (stage-light.ts),
 *   on the Fighters page, the pick room and the Shop.
 * - LOBBY_FLOOR_Y: the Lobby's shadows (.lobby-floor, each seat's podium,
 *   the INVITE's spot), 93.07% down the fighter's 200 by 202 art box
 *   (lobby.css).
 * Art units, in the fighter's own frame.
 */
export const STAGE_FLOOR_Y = 172;
export const LOBBY_FLOOR_Y = 0.9307 * 202 - 12;
/** Wider bodies: half the width of what touches the ground (art units). */
const WIDE: Partial<Record<CharacterId, number>> = {
  wombolder: 38,
  pangrove: 38,
  mossloth: 38,
  terradon: 36,
  shadopus: 36,
};

/** Art units from the standard feet line down to this champion's ground. */
export const groundDrop = (id: CharacterId) => DROP[id] ?? 0;
/**
 * The same in rig units (a rig unit is two art units): what the rig and its
 * effects add below `WORLD_ART.fighterFeet` to reach the champion's ground,
 * where its shadow and aura lie.
 */
export const rigGroundDrop = (id: CharacterId) => groundDrop(id) / 2;
/** Half the width of this champion's shadow, in art units. */
export const footprint = (id: CharacterId) => WIDE[id] ?? FOOTPRINT;
/** This champion's footprint against the standard one (scales its aura). */
export const footprintScale = (id: CharacterId) => footprint(id) / FOOTPRINT;
/** Half the width of this champion's shadow on the menus' stages (art units). */
export const menuFootprint = (id: CharacterId) =>
  footprint(id) * MENU_GROUND_WIDE;
/** This champion's aura and shadow scale on the menus' stages. */
export const menuFootprintScale = (id: CharacterId) =>
  footprintScale(id) * MENU_GROUND_WIDE;
