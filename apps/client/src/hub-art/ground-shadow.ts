/**
 * The shape and darkness of a shadow on ground seen from above. Kept apart
 * from ../ground.ts, which re-exports them, because the Plaza's pictures
 * keep these two (scripts/plaza-blender/cutting.py) and nothing of the
 * champions' own ground.
 */

/**
 * Height over width of a champion's shadow and aura in battle and on the
 * Plaza: the court's 48 × 18 shadow.
 */
export const BATTLE_GROUND_FLAT = 18 / 48;
/**
 * How dark a shadow on the Plaza's ground is: a champion's (plaza-ground-
 * marks.ts) and every still thing's and prop's (hub-art/gfx.ts `shadow`),
 * one sun straight overhead for all of them (owner, 21 Dec: "Bóng của tất
 * cả vật thể của plaza ... đi theo mặt trời chiếu từ trên xuống ... Cho hợp
 * với bóng của tướng").
 */
export const PLAZA_SHADOW_ALPHA = 0.28;
