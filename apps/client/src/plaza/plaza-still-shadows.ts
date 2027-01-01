/*
 * The shadows of everything that stands still on the Plaza: trees, bushes,
 * boulders, lamps, benches, the floodlights' masts, the map board, the
 * leaderboard, the flower arches, the lap gantry, the Photo Spot's camera,
 * Volt Boba's truck and the houses. The sun is straight overhead, as it is for
 * the champions (owner, 21 Dec: "Bóng của tất cả vật thể của plaza m cho
 * nó đi theo mặt trời chiếu từ trên xuống ... Cho hợp với bóng của
 * tướng"), so each shadow is an ellipse centred under the thing, as wide
 * as what stands above it, the same by day and by night. A house is square,
 * so its shadow is too, along the lines of its walls (owner,
 * 22 Dec, of the ellipses that stuck out past the houses like plates).
 *
 * The painted ground bakes them in (plaza-ground-paint.ts paintBg) with the
 * one shadow recipe (hub-art/gfx.ts `shadow`), so the scene no longer
 * draws them each frame (docs/plaza-paint.md, "Shadows").
 */
import {
  PLAZA_BENCHES,
  PLAZA_BOARD,
  PLAZA_CAFE,
  PLAZA_FLOODLIGHTS,
  PLAZA_GATE,
  PLAZA_HOUSES,
  PLAZA_LAMPS,
  PLAZA_LEADER,
  PLAZA_PHOTO,
  PLAZA_PHOTO_CAMERA,
  PLAZA_TRACK,
  PLAZA_TREES,
  PLAZA_BUSHES,
  PLAZA_ROCKS,
} from "../../../../packages/shared/src/plaza";
import { PLAZA_SHADOW_ALPHA } from "../ground";
import { GFX, HOUSE_PLAN } from "../hub-art/gfx";
import { PLAZA_SCALE } from "./plaza-surround";

/** One still thing's shadow on the ground: centre and radii (world px). */
export interface StillShadow {
  x: number;
  y: number;
  rx: number;
  ry: number;
}

const HK = PLAZA_SCALE.house;

/** The feet of what stands on two: the flower arches' and the gantry's. */
function pairedFeet(): { x: number; y: number }[] {
  const { cx, cy, ro, ri } = PLAZA_TRACK;
  return [
    ...[-70, 70].map((side) => ({ x: PLAZA_GATE.x + side, y: PLAZA_GATE.y })),
    ...[-80, 80].map((side) => ({ x: PLAZA_PHOTO.x + side, y: PLAZA_PHOTO.y })),
    { x: cx, y: cy - ro[1] - 4 },
    { x: cx, y: cy - ri[1] + 4 },
  ];
}

/** Every round still thing's shadow, from the shared layout. */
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
    { x: PLAZA_CAFE.x, y: PLAZA_CAFE.y + 2, rx: 120, ry: 16 },
    { x: PLAZA_PHOTO_CAMERA.x, y: PLAZA_PHOTO_CAMERA.y + 1, rx: 18, ry: 5 },
    ...pairedFeet().map((f) => ({ ...f, rx: 12, ry: 5 })),
  ];
}

/** How far a house's shadow shows past its walls (world px): to its sides,
 * and in front, far enough to hold the pots by its door. */
const HOUSE_SHADE = { side: 22, front: 16 };

/**
 * The shaded ground round each house (world px), corners from the front
 * left: front left, front right, back right, back left, along the lines of
 * its walls. `out` moves every side outward by that much.
 */
export function houseShadows(out = 0): [number, number][][] {
  const { depth, slant } = HOUSE_PLAN;
  return PLAZA_HOUSES.map((h) => {
    const half = ((h.o.w ?? 150) / 2) * HK + HOUSE_SHADE.side + out,
      front = h.y + HOUSE_SHADE.front + out,
      dx = depth * HK,
      back = h.y - depth * slant * HK - out;
    return [
      [h.x - half, front],
      [h.x + half, front],
      [h.x + half + dx, back],
      [h.x - half + dx, back],
    ];
  });
}

/** The houses' shadows: as dark as every other, the rim eased over 3 px. */
function paintHouseShadows(g: CanvasRenderingContext2D) {
  const rims = [1.5, 0, -1.5],
    a = 1 - (1 - PLAZA_SHADOW_ALPHA) ** (1 / rims.length);
  g.fillStyle = `rgba(0,0,0,${a})`;
  for (const out of rims)
    for (const plan of houseShadows(out)) {
      g.beginPath();
      const [first, second] = plan as [[number, number], [number, number]];
      g.moveTo((first[0] + second[0]) / 2, first[1]);
      for (let i = 1; i <= plan.length; i++) {
        const [x, y] = plan[i % plan.length]!,
          [nx, ny] = plan[(i + 1) % plan.length]!;
        g.arcTo(x, y, nx, ny, 9 + out);
      }
      g.closePath();
      g.fill();
    }
}

/** Stamp every still thing's shadow on the ground being painted. */
export function paintStillShadows(g: CanvasRenderingContext2D) {
  for (const o of stillShadows()) GFX.shadow(g, o.x, o.y, o.rx, o.ry);
  paintHouseShadows(g);
}
