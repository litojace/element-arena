// Where the balloon Lumiwick's joints are in a frame: its hoop, the shoulders
// its ribbons grow from, its hand on the skewer, the chains and the bowl they
// carry. Read from what the battle's rig places, for the construction lines
// drawn over it (construction.ts) and for the test of its anatomy.
import type { Placement } from "../../../apps/client/src/boss-lumiwick";
import { CHAIN } from "../../../apps/client/src/boss-redesign/lumiwick-balloon/brazier";
import {
  heldBetween,
  mallowOf,
  trailBetween,
  type HoldName,
  type TrailName,
} from "../../../apps/client/src/boss-redesign/lumiwick-balloon/ribbons";
import {
  BOWL,
  HOOP,
  SIZE,
  seated,
} from "../../../apps/client/src/boss-redesign/lumiwick-balloon/shape";
import { smoothRun } from "../../../apps/client/src/boss-redesign/lumiwick-balloon/streamer";

export type Spot = { x: number; y: number };
/** A point of a piece, in its page's units, where the frame puts it. */
export const put = ({ x, y, rot, sx, sy }: Placement, at: Spot): Spot => ({
  x: x + at.x * sx * Math.cos(rot) - at.y * sy * Math.sin(rot),
  y: y + at.x * sx * Math.sin(rot) + at.y * sy * Math.cos(rot),
});
const drawn = (at: Spot): Spot => ({ x: at.x * SIZE, y: at.y * SIZE });
/** "hold_toast_up_50": from which pose to which, and how far. */
function poseOf<Name extends string>(piece: string) {
  const [, from, to = from, share = "0"] = piece.split("_");
  return [from as Name, to as Name, Number(share) / 100] as const;
}
/** Along a line of points, in pixels. */
export const lengthAlong = (run: Spot[]) =>
  run.reduce(
    (sum, p, i) =>
      i ? sum + Math.hypot(p.x - run[i - 1].x, p.y - run[i - 1].y) : 0,
    0,
  );

/** Nothing for one that lies beaten in its heap: that is one drawing. */
export function jointsOf(placements: Placement[]) {
  const find = (key: string) => placements.find((p) => p.key === key),
    [hold, trail, bowl] = ["hold", "trail", "bowl"].map(find),
    cloth = find("cloth_full") ?? find("cloth_slack");
  if (!hold || !trail || !bowl || !cloth) return undefined;
  const held = heldBetween(...poseOf<HoldName>(hold.piece)),
    along = (piece: Placement, points: Spot[]) =>
      points.map((p) => put(piece, drawn(p))),
    ring = (piece: Placement, at: Spot, r: number, deep: number) =>
      [-1, 0, 1].map((side) =>
        put(piece, { x: at.x + side * r * SIZE, y: at.y + (side ? 0 : deep) }),
      );
  return {
    /** Left end, middle and right end. */
    hoop: ring(cloth, seated({ x: 0, y: -HOOP.y }), HOOP.r, 0),
    rim: ring(bowl, { x: 0, y: 0 }, BOWL.r, 0),
    foot: put(bowl, { x: 0, y: BOWL.rim * SIZE }),
    held: along(hold, smoothRun(held.points)),
    trail: along(
      trail,
      smoothRun(trailBetween(...poseOf<TrailName>(trail.piece))),
    ),
    skewer: along(hold, [held.points[held.points.length - 1], mallowOf(held)]),
    chains: placements
      .filter(({ key }) => /^chain\d$/.test(key))
      .map((chain) =>
        // A slack one hangs in a loop: only its top is a joint.
        along(chain, [
          { x: 0, y: 0 },
          ...(chain.piece === "chain" ? [{ x: 0, y: CHAIN }] : []),
        ]),
      ),
  };
}
export type Joints = NonNullable<ReturnType<typeof jointsOf>>;
