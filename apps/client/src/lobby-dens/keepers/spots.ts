/**
 * Where each Keeper lives in each den (docs/den-keepers.md, "Where they
 * stand"), in drawing units: `x`, `y` is the point its feet stand on.
 *
 * One row high on the wall, above every fighter's head and under the top
 * bar, clear of the rail, the Journey card and the invite, for a party of
 * one to four on every screen (tests/visual/den-keepers.spec.ts measures
 * it). It belongs to the room: the camera moves it with the den.
 */
import type { DenId } from "../../../../../packages/shared/src/lobby-dens";
import type { RaidBossId } from "../../../../../packages/shared/src/raid-roster";

/** What a Keeper that can't float sits on: the den's own material. */
export type PerchId =
  "oak" | "walnut" | "bamboo" | "steel" | "hull" | "swing" | "longSwing";
export interface KeeperSpot {
  x: number;
  y: number;
  /** Its own seat, where it isn't the den's. */
  perch?: PerchId;
}
export type KeeperSpots = Record<RaidBossId, KeeperSpot>;

/**
 * What a finger takes round each Keeper (drawing units): 44 px on the
 * smallest phone with a party of four (0.417 px a unit), and never over the
 * next one's.
 */
export const HIT = { w: 107, h: 106 } as const;

/** The Keepers that bring their own seat: they float. */
export const FLOATERS: ReadonlySet<RaidBossId> = new Set([
  "somnara",
  "emberwing",
  "storm-twins",
]);

/** Every Keeper's size: about a third of a fighter's height, alone. */
export const KEEPER_SIZE = 0.92;

/**
 * A swing's ropes, from its seat up to the cable (drawing units): long at
 * the row's two ends, whose Keepers sit lower, clear of the player card and
 * the Journey card.
 */
export const SWING_ROPE = { swing: 114, longSwing: 143 } as const;
/** The rooftop's string of lights at `x` (dens/roof.ts `bulbs`). */
const roofCable = (x: number) => {
  const t = (x - 226) / (1336 - 226);
  return 104 + 4 * 22 * t * (1 - t);
};
const onSwing = (x: number, perch: keyof typeof SWING_ROPE): KeeperSpot => ({
  x,
  y: Math.round(roofCable(x) + SWING_ROPE[perch]),
  perch,
});

/**
 * From the rail's slanted edge (x 420, alone on the smallest phone) to the
 * Journey card (x 1237), a finger's width apart; floaters ride higher than
 * the shelves beside them, and the middle three stay over the head of a
 * fighter alone.
 */
export const ROW_ENDS = { left: 420, right: 1237 };
const ROW: KeeperSpots = {
  tidewyrm: { x: 474, y: 262 },
  emberwing: { x: 591, y: 234 },
  grumblecrag: { x: 708, y: 240 },
  "storm-twins": { x: 826, y: 230 },
  gloomshade: { x: 943, y: 240 },
  somnara: { x: 1060, y: 220 },
  prismatail: { x: 1178, y: 262 },
};

export const DEN_SPOTS: Record<DenId, { perch: PerchId; at: KeeperSpots }> = {
  club: { perch: "oak", at: ROW },
  locker: { perch: "steel", at: ROW },
  tree: { perch: "oak", at: ROW },
  dojo: { perch: "walnut", at: ROW },
  beach: { perch: "bamboo", at: ROW },
  cabin: { perch: "walnut", at: ROW },
  roof: {
    perch: "swing",
    at: {
      ...ROW,
      tidewyrm: onSwing(ROW.tidewyrm.x, "longSwing"),
      grumblecrag: onSwing(ROW.grumblecrag.x, "swing"),
      gloomshade: onSwing(ROW.gloomshade.x, "swing"),
      prismatail: onSwing(ROW.prismatail.x, "longSwing"),
    },
  },
  space: { perch: "hull", at: ROW },
};
