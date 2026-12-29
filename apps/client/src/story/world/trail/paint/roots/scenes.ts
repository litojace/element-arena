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
  // a Pillarfoot home with its windows alight.
  nightRoad: [
    far("pine", -345, 40, 1.05, "pines"),
    far("pine", -265, 14, 1.2, "pines"),
    far("pine", -190, 34, 0.95, "pines"),
    far("signpost", -140, 6),
    near("bush", -200, 70, 1.3),
    near("rock", -140, 92, 1.1),
    near("flowers", -166, 128),
    far("cottage", 162, 56, 0.84, "homes"),
    near("bush", 190, 116, 1.1),
  ],
  // The hunt: its lamps along the road, and the earth Pangrove dug out.
  hunt: [
    lamp(-158, far, 14),
    lamp(-196, near, 64, 0.9),
    near("rock", -160, 150, 0.9),
    far("dugHeap", 172, 8, 0.78),
    lamp(140, near, 70, 0.9),
  ],
  // The tunnel's end: the heap they brought down with them, a bed of moss,
  // and the only light there is.
  tunnelEnd: [
    near("freshHeap", -172, 66, 0.62),
    lamp(-134, far, 8, 0.9),
    far("mossSeat", 166, 20, 1),
    far("rootFern", 212, 6, 0.7),
    near("rootFern", 160, 56, 0.8),
  ],
  // Shh: stones stood up round the paved floor, on the earth outside it, the
  // fourth past the next stop.
  stones: [
    far("standingStone", -176, 44, 1.2),
    far("standingStone", 176, 96, 1.25),
    near("standingStone", -174, 98, 0.95),
  ],
  // The Octave: the same floor, nothing on it; the fourth stone past it.
  openFloor: [
    near("standingStone", 176, 98, 0.95),
    near("rootFern", 216, 66, 0.8),
  ],
  // First Tussle: under the Spire's foot, open floor; then on to the stair.
  spireFoot: [
    near("fallenStone", 196, 78, 1),
    near("rootFern", 226, 92, 0.95),
    far("rootFern", 640, 70, 0.9),
    far("fallenStone", 690, 60, 1.1),
    far("rootFern", 930, 40, 0.9),
  ],
} satisfies Record<string, readonly SceneItem[]>;
