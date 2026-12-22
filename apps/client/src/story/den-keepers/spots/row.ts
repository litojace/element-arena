/**
 * The first layout, one row high on the wall: the dens whose own places
 * aren't drawn yet (docs/den-keepers.md, "Where they live").
 */
import type {
  DenPlaces,
  FurnitureId,
  KeeperPlace,
  KeeperPlaces,
} from "./types";

export const SWING_ROPE = { swing: 114, longSwing: 143 } as const;
/** The rooftop's string of lights at `x` (dens/roof.ts `bulbs`). */
const roofCable = (x: number) => {
  const t = (x - 226) / (1336 - 226);
  return 104 + 4 * 22 * t * (1 - t);
};
const rowOn = (seat: FurnitureId): KeeperPlaces => ({
  tidewyrm: { x: 474, y: 262, behind: [seat] },
  emberwing: { x: 591, y: 234, floats: true },
  grumblecrag: { x: 708, y: 240, behind: [seat] },
  "storm-twins": { x: 826, y: 230, floats: true },
  gloomshade: { x: 943, y: 240, behind: [seat] },
  somnara: { x: 1060, y: 220, floats: true },
  prismatail: { x: 1178, y: 262, behind: [seat] },
});
export const shelfRow = (seat: FurnitureId): DenPlaces => ({
  every: { 1: rowOn(seat) },
});

const onSwing = (x: number, perch: keyof typeof SWING_ROPE): KeeperPlace => ({
  x,
  y: Math.round(roofCable(x) + SWING_ROPE[perch]),
  behind: [perch],
});
export const swingRow = (): DenPlaces => ({
  every: {
    1: {
      ...rowOn("swing"),
      tidewyrm: onSwing(474, "longSwing"),
      grumblecrag: onSwing(708, "swing"),
      gloomshade: onSwing(943, "swing"),
      prismatail: onSwing(1178, "longSwing"),
    },
  },
});
