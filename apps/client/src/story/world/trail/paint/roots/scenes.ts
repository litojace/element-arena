/**
 * What each of the finale's trail scenes is made of (scene-item.ts says how
 * an item is laid along the road): the road where chapter 1 began, by night,
 * then down. The places are the finale's own (docs/story/finale.md on
 * claude/story-design, section 2). The roots, the arches and the Spire's
 * foot are the hall itself (hall.ts).
 */
import { far, near, type SceneItem } from "../scene-item";

const lamp = (along: number, side = far, back = 10, size = 1) =>
  side("huntLamp", along, back, size);

export const ROOTS_SCENES = {
  // Where chapter 1 began, by night: its pines, its signpost, and
  // Pillarfoot's windows alight behind.
  nightRoad: [
    far("pine", -345, 40, 1.05, "pines"),
    far("pine", -265, 14, 1.2, "pines"),
    far("pine", -190, 34, 0.95, "pines"),
    far("signpost", -140, 6),
    near("bush", -170, 10, 1),
    near("rock", -125, 14, 0.8),
    near("flowers", -150, 34),
    far("cottage", 180, 70, 0.8, "homes"),
    far("cottage", 164, 176, 0.64, "homes"),
    lamp(150),
  ],
  // The hunt: its lamps along the road, and the earth Pangrove dug out.
  hunt: [
    far("pine", 160, 112, 0.85),
    lamp(-158, far, 14),
    lamp(-196, near, 64, 0.9),
    far("dugHeap", 176, 12, 0.78),
    lamp(150, near, 64, 0.9),
  ],
  // The tunnel's end: the heap they brought down with them, a bed of moss,
  // and the only light there is.
  tunnelEnd: [
    near("freshHeap", -172, 62, 0.62),
    lamp(-134, far, 8, 0.9),
    far("mossSeat", 166, 20, 1),
    far("rootFern", 212, 6, 0.7),
    near("rootFern", 160, 46, 0.8),
  ],
  // Shh: the paved floor's west side, four stones stood up on it.
  stones: [
    far("standingStone", -160, 22, 0.95),
    far("standingStone", 168, 34, 0.95),
    near("standingStone", -178, 96, 1),
    near("standingStone", 176, 96, 1),
  ],
  // The Octave: the same floor, nothing on it.
  openFloor: [near("rootFern", 212, 80, 0.8)],
  // First Tussle: under the Spire's foot, open floor.
  spireFoot: [
    far("rootFern", 330, 60, 0.9),
    near("fallenStone", 640, 50, 1),
    near("rootFern", 690, 62, 0.95),
    far("fallenStone", 860, 60, 1),
    far("rootFern", 930, 30, 0.9),
  ],
} satisfies Record<string, readonly SceneItem[]>;
