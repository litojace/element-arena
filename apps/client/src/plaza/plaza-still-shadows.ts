/*
 * The shadows of everything that stands still on the Plaza: trees, bushes,
 * boulders, lamps, benches, the floodlights' masts, the map board, the
 * leaderboard and the houses. Each is the ellipse where it meets the ground
 * (the one the scene used to stamp under it every frame) and how tall it
 * stands, so its shade can be cast down and to the right, away from the
 * Plaza's sun at the top left.
 *
 * The painted ground bakes them in (plaza-ground-paint.ts paintBg), so the
 * scene no longer draws them each frame (docs/plaza-paint.md, "Shadows").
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
import { PLAZA_SCALE } from "./plaza-surround";

/** One still thing's foot on the ground, and how tall it stands (world px). */
export interface StillShadow {
  /** Where its contact shade sits (centre), and its radii. */
  x: number;
  y: number;
  rx: number;
  ry: number;
  /** How tall it stands: the taller, the longer its cast shade. */
  h: number;
  /** A thin thing (a pole): its cast shade is a long narrow streak. */
  pole?: boolean;
}

const HK = PLAZA_SCALE.house;

/** Every still thing's shadow, from the shared layout. */
export function stillShadows(): StillShadow[] {
  return [
    ...PLAZA_TREES.map((t) =>
      t.kind === "pine"
        ? { x: t.x + 14, y: t.y + 2, rx: 45, ry: 18, h: 150 }
        : { x: t.x + 14, y: t.y + 2, rx: 64, ry: 18, h: 190 },
    ),
    ...PLAZA_BUSHES.map((b) => ({
      x: b.x + 6,
      y: b.y + 2,
      rx: 36,
      ry: 9,
      h: 46,
    })),
    ...PLAZA_ROCKS.map((b) => ({
      x: b.x + 4,
      y: b.y + 2,
      rx: 24,
      ry: 6,
      h: 28,
    })),
    ...PLAZA_LAMPS.map((l) => ({
      x: l.x + 6,
      y: l.y + 2,
      rx: 18,
      ry: 6,
      h: 110 * PLAZA_SCALE.lamp,
      pole: true,
    })),
    ...PLAZA_BENCHES.map((b) => ({
      x: b.x + 4,
      y: b.y + 2,
      rx: 46,
      ry: 8,
      h: 34,
    })),
    ...PLAZA_FLOODLIGHTS.map((f) => ({
      x: f.x + 10,
      y: f.y + 2,
      rx: 18,
      ry: 6,
      h: 250,
      pole: true,
    })),
    { x: PLAZA_BOARD.x + 8, y: PLAZA_BOARD.y + 2, rx: 76, ry: 14, h: 120 },
    { x: PLAZA_LEADER.x + 10, y: PLAZA_LEADER.y + 3, rx: 92, ry: 14, h: 130 },
    ...PLAZA_HOUSES.map((h) => ({
      x: h.x + 30 * HK,
      y: h.y + 4,
      rx: 110 * HK,
      ry: 22 * HK,
      h: 200 * HK,
    })),
  ];
}
