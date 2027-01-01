/**
 * Prismell's Sun Atrium: a glasshouse palace at noon, pale marble among raised
 * beds and orange trees. Modeled in Blender (scripts/court-blender/
 * raid_sun_atrium); this names its pictures, and the plain colors that stand
 * in for one that couldn't be had. Nothing on its floor is solid.
 */
import type { ModeledPieces } from "./modeled-pieces";

export const RAID_SUN_ATRIUM: ModeledPieces = {
  name: "raid-sun-atrium",
  cover: [],
  plain: {
    ground: "#cabd9f",
    wall: "#8fae5f",
    cover: "#e9dec4",
    coverEdge: "#4a3a33",
  },
};
