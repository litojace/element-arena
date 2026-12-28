// The shape of Snoozaku's nightcap grown as long as its lane: out of its brim,
// flung up behind it, and whipped over to lie along the lane to its very end.
import type { CapSeat } from "../../boss-lent-parts";
import { clamp, mix, smooth } from "../kit/motion";
import {
  type Lane,
  limb,
  type Node,
  NODES,
  type Point,
  turned,
  walk,
} from "./limb";

/** How long it stands: a share of its lane. It stays under the bars above. */
const STANDS = 0.46;
/** How far it leans back from its lane as it stands, and its tip's curl over (radians). */
const LEANS = 0.75,
  CURLS = 1.9;
/** Its cloth, of its brim's half width: at its fullest, and at its tip. */
const FULL = 1.12,
  TIP = 0.42;
/** As long as its everyday cap (px): what it grows from. */
const EVERYDAY = 62;
/** Lying, it steers for its lane's middle so far ahead (px). */
const AHEAD = 58;
/**
 * It comes down round its own side of the face: so far from its lane's middle
 * at most, until it is past the cloud, and onto the middle over the next (px).
 */
const ROUND = { most: 112, from: 0, over: 135 };
/** Turning more than this, it goes over on its own horn's side, clear of the face. */
const OVER = 2.2;
/** Its wool bob, of its brim's half width. */
export const BOB = 0.7;

const thickAt = (brim: number, s: number) =>
  brim *
  mix(mix(0.86, FULL, smooth(s / 0.22)), TIP, smooth((s - 0.2) / 0.8) ** 0.8);

/**
 * Its middle line. `grown` 0 to 1 is how much of it is out, `fallen` 0 stands
 * and 1 lies along its lane, `sway` leans it a little (radians).
 */
export function capLine(
  root: CapSeat,
  lane: Lane,
  grown: number,
  fallen: number,
  sway = 0,
): Node[] {
  const dx = lane.tx - lane.x,
    dy = lane.ty - lane.y,
    long = Math.hypot(dx, dy) || 1,
    [ux, uy] = [dx / long, dy / long],
    last = NODES - 1,
    thick = Array.from({ length: NODES }, (_, i) =>
      thickAt(root.brim, i / last),
    ),
    // Which way round it turns from its horn to its lane.
    short = turned(Math.atan2(dy, dx) - root.way),
    round =
      Math.abs(short) > OVER && short * root.side < 0
        ? short + root.side * Math.PI * 2
        : short,
    over = Math.sign(round) || root.side,
    reach = ({ x, y }: Point) => (x - lane.x) * ux + (y - lane.y) * uy,
    across = ({ x, y }: Point) => (y - lane.y) * ux - (x - lane.x) * uy,
    outside = clamp(across(root), -ROUND.most, ROUND.most),
    tall = mix(EVERYDAY, long * STANDS, grown),
    up = limb(root, root.way, tall / last, thick, (_, s) => {
      const back = LEANS * smooth(grown * 1.5) * smooth(s / 0.4),
        curl = CURLS * clamp((s - 0.45) / 0.55) ** 1.5;
      return root.way + over * (curl - back) + sway * s;
    }),
    lies = (length: number) =>
      limb(root, root.way, length / last, thick, (at) => {
        const past = (reach(at) - ROUND.from) / ROUND.over;
        return (
          root.way +
          round -
          Math.atan2(across(at) - outside * (1 - smooth(past)), AHEAD)
        );
      }),
    // Its bob, not its cloth, comes to the lane's very end.
    end = long - root.brim * BOB,
    goal = mix(Math.max(0, reach(root)), end, grown);
  let length = Math.max(EVERYDAY, goal - reach(root)),
    down = lies(length);
  for (let i = 0; i < 6; i++) {
    const tip = walk(root, down, length / last)[last];
    length = Math.max(EVERYDAY, length + goal - reach(tip));
    down = lies(length);
  }
  // It whips: its root comes over first and its tip last.
  const step = mix(tall, length, fallen) / last,
    ways = limb(root, root.way, step, thick, (_, s) => {
      const i = Math.round(s * last),
        k = smooth(fallen * 1.6 - 0.6 * s);
      return mix(up[i], down[i], k);
    });
  return walk(root, ways, step).map((place, i) => ({
    ...place,
    r: thick[i],
    out: 1,
  }));
}
/** How many of its nodes are still coming down from the horn, not on the floor yet. */
export function offFloor(line: readonly Node[], lane: Lane) {
  const long = Math.hypot(lane.tx - lane.x, lane.ty - lane.y) || 1,
    off = ({ x, y }: Point) =>
      Math.abs(
        (y - lane.y) * (lane.tx - lane.x) - (x - lane.x) * (lane.ty - lane.y),
      ) / long,
    along = ({ x, y }: Point) =>
      ((x - lane.x) * (lane.tx - lane.x) + (y - lane.y) * (lane.ty - lane.y)) /
      long;
  const lands = line.findIndex(
    (n) => off(n) < lane.radius / 2 && along(n) > 46,
  );
  return Math.min(line.length, (lands < 0 ? line.length : lands) + 2);
}
