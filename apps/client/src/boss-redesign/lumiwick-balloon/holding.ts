// How far each arm is on its way from one pose to the next. The battle's
// tables switch an arm's pose at a moment; its ribbons take a little while to
// follow, through the drawings that lie between (ribbons.ts).
import {
  ACTIONS,
  lumiwickAction,
  type ArmMove,
  type LumiCue,
} from "../../boss-lumiwick";
import { smooth } from "../kit/color";
import type { Side } from "../lumiwick/skeleton";
import { wayFrom, type HoldName, type TrailName } from "./ribbons";

/** Seconds of its table an arm takes to follow. */
const FOLLOWS = 0.24;
const KEY = { L: "al", R: "ar" } as const;
/** Its last change of pose in a table by a moment of it, and how far through. */
export function moveAt(id: string, t: number, side: Side): ArmMove {
  const keys = ACTIONS[id].keys,
    pose = (i: number) => keys[i][KEY[side]];
  let last = 0;
  for (let i = 1; i < keys.length && keys[i].t <= t; i++)
    if (pose(i) !== pose(i - 1)) last = i;
  return last
    ? {
        from: pose(last - 1),
        to: pose(last),
        share: smooth(0, FOLLOWS, t - keys[last].t),
      }
    : { from: pose(0), to: pose(0), share: 1 };
}
export function armsAt(cue: LumiCue): Record<Side, ArmMove> {
  const { id, t } = lumiwickAction(cue);
  return { L: moveAt(id, t, "L"), R: moveAt(id, t, "R") };
}

/** What the battle calls its arms' poses, and how it holds its skewer in them. */
const HELD: Record<string, HoldName> = {
  rest: "toast",
  up: "up",
  sweep: "sweep",
  point: "sweep",
  wrap: "wrap",
  slump: "slump",
};
export const holdFor = (pose: string) => HELD[pose];
/** What its other ribbon does meanwhile: over the fire, or on the way up, it only trails. */
const TRAILS_BY: Record<HoldName, TrailName> = {
  toast: "trail",
  out: "trail",
  admire: "trail",
  up: "up",
  sweep: "sweep",
  wrap: "wrap",
  slump: "slump",
};
export const trailFor = (pose: string) => TRAILS_BY[HELD[pose]];
/** A drawing of an arm: a pose, or one between two, this far along. */
export interface Drawn<Name> {
  from: Name;
  to: Name;
  share: number;
}
/** The drawing nearest to that far along, or the pose it goes to if none is. */
export function drawingOf(
  from: HoldName,
  to: HoldName,
  share: number,
): Drawn<HoldName> {
  const still = (at: HoldName) => ({ from: at, to: at, share: 0 }),
    ahead = wayFrom(from, to),
    way = ahead ?? wayFrom(to, from);
  if (from === to || !way) return still(to);
  const steps = way.shares.length + 1,
    step = Math.round(share * steps);
  if (step === steps) return still(to);
  if (!step) return still(from);
  return {
    from: way.from,
    to: way.to,
    share: way.shares[(ahead ? step : steps - step) - 1],
  };
}
export const drawingName = ({ from, to, share }: Drawn<string>) =>
  share ? `${from}_${to}_${Math.round(share * 100)}` : from;
