/*
 * The shadows of everything that stands still on the Plaza: trees, bushes,
 * boulders, lamps, benches, the floodlights' masts, the map board, the
 * leaderboard and the houses. The sun is straight overhead, as it is for
 * the champions (owner, 21 Dec: "Bóng của tất cả vật thể của plaza m cho
 * nó đi theo mặt trời chiếu từ trên xuống ... Cho hợp với bóng của
 * tướng"), so each shadow is an ellipse centred under the thing, as wide
 * as what stands above it, the same by day and by night.
 *
 * The painted ground bakes them in (plaza-ground-paint.ts paintBg) with the
 * one shadow recipe (hub-art/gfx.ts `shadow`), so the scene no longer
 * draws them each frame (docs/plaza-paint.md, "Shadows").
 */
import {
  PLAZA_BENCHES,
  PLAZA_BOARD,
  PLAZA_FLOODLIGHTS,
  PLAZA_HOUSES,
  PLAZA_LAMPS,
  PLAZA_LEADER,
  PLAZA_TREES,
  PLAZA_BUSHES,
  PLAZA_ROCKS,
} from "../../../../packages/shared/src/plaza";
import { GFX } from "../hub-art/gfx";
import { PLAZA_SCALE } from "./plaza-surround";

/** One still thing's shadow on the ground: centre and radii (world px). */
export interface StillShadow {
  x: number;
  y: number;
  rx: number;
  ry: number;
}

const HK = PLAZA_SCALE.house;

/** Every still thing's shadow, from the shared layout. */
export function stillShadows(): StillShadow[] {
  return [
    ...PLAZA_TREES.map((t) => ({
      x: t.x,
      y: t.y + 2,
      ...GFX.treeShadow(t.kind === "pine"),
    })),
    ...PLAZA_BUSHES.map((b) => ({ x: b.x, y: b.y + 2, rx: 34, ry: 12 })),
    ...PLAZA_ROCKS.map((b) => ({ x: b.x, y: b.y + 2, rx: 24, ry: 8 })),
    // A lamp's head is straight over its foot: a small round shade.
    ...PLAZA_LAMPS.map((l) => ({ x: l.x, y: l.y + 2, rx: 12, ry: 5 })),
    ...PLAZA_BENCHES.map((b) => ({ x: b.x, y: b.y + 2, rx: 44, ry: 9 })),
    ...PLAZA_FLOODLIGHTS.map((f) => ({ x: f.x, y: f.y + 2, rx: 18, ry: 7 })),
    { x: PLAZA_BOARD.x, y: PLAZA_BOARD.y + 2, rx: 72, ry: 12 },
    { x: PLAZA_LEADER.x, y: PLAZA_LEADER.y + 3, rx: 88, ry: 14 },
    ...PLAZA_HOUSES.map((h) => ({
      x: h.x,
      y: h.y + 4,
      rx: 110 * HK,
      ry: 22 * HK,
    })),
  ];
}

/** Stamp every still thing's shadow on the ground being painted. */
export function paintStillShadows(g: CanvasRenderingContext2D) {
  for (const o of stillShadows()) GFX.shadow(g, o.x, o.y, o.rx, o.ry);
}
