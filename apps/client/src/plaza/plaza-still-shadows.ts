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
 * The ground has them baked in (scripts/plaza-blender/ground_cut.py), so the
 * scene never draws them (docs/modeled-plaza.md, "Shadows").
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
  PLAZA_LED,
  PLAZA_PHOTO,
  PLAZA_PHOTO_CAMERA,
  PLAZA_PITCH,
  PLAZA_STAGE,
  PLAZA_TRACK,
  PLAZA_TREES,
  PLAZA_BUSHES,
  PLAZA_ROCKS,
} from "../../../../packages/shared/src/plaza";
import { GFX, HOUSE_PLAN } from "../hub-art/gfx";
import { PLAZA_SCALE } from "./plaza-surround";

/** One still thing's shadow on the ground (world px). */
export interface StillShadow {
  x: number;
  y: number;
  rx: number;
  ry: number;
  /** How wide its rim fades. */
  soft: number;
  /** How full it is, of a shadow's darkness; 1 when left out. */
  deep?: number;
}

const HK = PLAZA_SCALE.house;

/** How far to each side of its middle a board's posts stand (world px, as
 * modeled: scripts/plaza-blender/plaza/). */
const POSTS = { map: 62, leader: 62, score: 66 };
const posts = (at: { x: number; y: number }, half: number) =>
  [-half, half].map((side) => ({ x: at.x + side, y: at.y }));

/** The feet of what stands on two: the flower arches', the gantry's and the
 * boards'. */
function pairedFeet(): { x: number; y: number }[] {
  const { cx, cy, ro, ri } = PLAZA_TRACK;
  return [
    ...posts(PLAZA_BOARD, POSTS.map),
    ...posts(PLAZA_LEADER, POSTS.leader),
    ...posts(SCOREBOARD, POSTS.score),
    ...[-70, 70].map((side) => ({ x: PLAZA_GATE.x + side, y: PLAZA_GATE.y })),
    ...[-80, 80].map((side) => ({ x: PLAZA_PHOTO.x + side, y: PLAZA_PHOTO.y })),
    { x: cx, y: cy - ro[1] - 4 },
    { x: cx, y: cy - ri[1] + 4 },
  ];
}

/** Where the pitch's scoreboard stands. */
const SCOREBOARD = {
  x: (PLAZA_PITCH.x0 + PLAZA_PITCH.x1) / 2,
  y: PLAZA_PITCH.y0 - 6,
};

/** A lamp's head is straight over its foot: a small round shade, deeper where
 * the post meets the ground. */
function lampShadows({ x, y }: { x: number; y: number }): StillShadow[] {
  return [
    { x, y, rx: 18, ry: 11, soft: 5 },
    { x, y: y + 1, rx: 16, ry: 9, soft: 4, deep: 0.7 },
  ];
}

/** A tree's: as wide as its crown, and deeper where the trunk meets the grass. */
function treeShadows(t: { x: number; y: number; kind: string }): StillShadow[] {
  const crown = GFX.treeShadow(t.kind === "pine");
  return [
    { x: t.x, y: t.y + 2, ...crown, soft: 12 },
    { x: t.x, y: t.y - 2, rx: 19, ry: 9, soft: 7, deep: 0.7 },
  ];
}

/** The Photo Spot's camera's, as wide as its turned body over it and under
 * all three feet: a photo takes it off again (lift-shadow.ts). */
export const PHOTO_CAMERA_SHADOW: StillShadow = {
  ...PLAZA_PHOTO_CAMERA,
  rx: 20,
  ry: 12,
  soft: 5,
};

/** Every round still thing's shadow, from the shared layout. It lies round
 * the line its feet stand on, so it shows in front of them: behind it, a
 * narrow thing hid its own shadow and seemed to float. */
export function stillShadows(): StillShadow[] {
  const under = (rx: number, ry: number) => (o: { x: number; y: number }) => ({
    x: o.x,
    y: o.y,
    rx,
    ry,
    soft: 5,
  });
  return [
    ...PLAZA_TREES.flatMap(treeShadows),
    ...PLAZA_BUSHES.map(under(38, 12)),
    ...PLAZA_ROCKS.map(under(24, 9)),
    ...PLAZA_LAMPS.flatMap(lampShadows),
    ...PLAZA_BENCHES.map(under(44, 11)),
    ...PLAZA_FLOODLIGHTS.map(under(18, 7)),
    ...[PLAZA_BOARD].map(under(78, 13)),
    ...[PLAZA_LEADER].map(under(88, 14)),
    ...[PLAZA_CAFE].map(under(122, 18)),
    PHOTO_CAMERA_SHADOW,
    ...pairedFeet().map(under(13, 6)),
    // The pitch's scoreboard, and the speakers on either side of the screen.
    ...[SCOREBOARD].map(under(126, 10)),
    ...[PLAZA_LED.x0 - 50, PLAZA_LED.x1 + 50]
      .map((x) => ({ x, y: PLAZA_STAGE.y0 - 1 }))
      .map(under(27, 11)),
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
