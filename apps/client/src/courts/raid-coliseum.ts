/**
 * Cragmuff's coliseum: honey stone round the ram's wheel, five pillars, and the
 * ruined stands his flock sleeps on. Modeled in Blender (scripts/court-blender/
 * raid_coliseum); this names its pictures, and the plain colors that stand in
 * for one that couldn't be had.
 */
import type { ModeledPieces } from "./modeled-pieces";
import cover from "./painted/raid-coliseum-cover.json";

export const RAID_COLISEUM: ModeledPieces = {
  name: "raid-coliseum",
  cover,
  plain: {
    ground: "#a08a62",
    wall: "#a39a66",
    cover: "#bda67c",
    coverEdge: "#4a3a33",
  },
};
