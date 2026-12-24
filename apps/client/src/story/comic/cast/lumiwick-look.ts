/**
 * Lumiwick as a comic shows it, before anything is drawn: the raid's look with
 * nothing of a fight in it, and how big each of its pieces gets.
 */
import type { AnimationState } from "../../../animation/controller";
import { LUMI_SCALE, lumiwickFacing } from "../../../boss-lumiwick";
import { layLumiwick, type LumiwickLook } from "../../../boss-lumiwick-rig";
import { ANGLE, facingsOf, type PoseOrder } from "../comic-actors";
import type { Facing } from "../comic-types";
import { lumiwickAt, type LumiMoment } from "./lumiwick-pose";

/** Nothing of a fight: calm, whole, in the air. */
const AT_PEACE = {
  phase: 1,
  gilded: false,
  reduced: false,
  flight: 1,
  windup: 0,
  castAge: 99,
  exposed: false,
  groundAge: 99,
  takeoffAge: 99,
  stagger: false,
  hurt: 0,
  dead: false,
  deadAge: 0,
  roarAge: 99,
} as const;

/** What the raid's rig is asked to draw at this moment of a panel. */
export const lumiwickLook = (m: LumiMoment, facing: Facing): LumiwickLook => ({
  ...AT_PEACE,
  x: 0,
  y: 0,
  angle: ANGLE[facing],
  clock: m.clock,
  pose: lumiwickAt(m),
});

/** How brightly it burns where a panel doesn't say. */
export const EVERYDAY_LIGHT = 0.5;
/** Seconds looked at, and how often: its flame goes through all its shapes. */
const WATCHED = { seconds: 2, steps: 60 };

/** The pose an order's panel holds, at `clock`. */
const holding = (
  { light = EVERYDAY_LIGHT, mood }: PoseOrder,
  held: AnimationState,
  clock: number,
): LumiMoment => ({
  clock,
  held,
  from: held,
  settled: 1,
  move: held,
  k: 0,
  mood,
  light,
});

/**
 * The biggest each piece is placed while it holds `order`'s pose, of the size
 * it was painted for. A piece is not placed at that size: all of it is a
 * little smaller than its drawing, its flame smaller still, and more so the
 * lower it burns.
 */
export function placedSizes(order: PoseOrder) {
  const biggest = new Map<string, number>();
  for (const facing of facingsOf(order))
    for (let i = 0; i < WATCHED.steps; i++) {
      const clock = (i / WATCHED.steps) * WATCHED.seconds;
      const look = lumiwickLook(holding(order, order.pose, clock), facing);
      const { placed } = layLumiwick(look, lumiwickFacing(look.angle), false);
      for (const { piece, sx, sy } of placed.placements)
        biggest.set(
          piece,
          Math.max(biggest.get(piece) ?? 0, Math.abs(sx), Math.abs(sy)),
        );
    }
  /** (One it doesn't show in that pose is as its body would be.) */
  return (piece: string) => biggest.get(piece) ?? LUMI_SCALE;
}
