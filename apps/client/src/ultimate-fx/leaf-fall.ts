import { smoothstep } from "../animation/fade-curves";
import { TAU, hash } from "../fx-kits";
import type { LeafPose } from "./leaf-storm";
import { SQ, type Pt } from "./solids";

/*
 * How a dried leaf that stood with its tip in the floor goes down: it tips
 * over, catches the air once on its way, and lies flat. It keeps its size.
 */

/** Seconds after the burst the first tips over, and over how long the others
 * follow it; how long each takes. */
const TIPS = 0.58,
  FOLLOW = 0.26,
  FALLS = 0.36;

/** How far down leaf `n` is `t` seconds after the burst: 0 stands, 1 lies. */
export const fallenBy = (n: number, t: number) =>
  Math.min(1, Math.max(0, (t - TIPS - FOLLOW * hash(n + 11)) / FALLS));

/** A leaf that stands at `foot`, leaning by `lean`, `long` from tip to stem. */
interface Standing {
  n: number;
  foot: Pt;
  lean: number;
  long: number;
  pose: LeafPose;
}

/** That leaf `k` of its way down, and the shade it throws on the floor. */
export function falling({ n, foot, lean, long, pose }: Standing, k: number) {
  const down = smoothstep(0, 1, k),
    air = Math.sin(TAU * k) * (1 - k),
    // It goes over to the side it leaned, and turns a little as it falls.
    to = lean < 0 ? -1 : 1,
    turn = 1.2 * (hash(n + 13) - 0.5) * down,
    up = (Math.PI / 2 - Math.abs(lean)) * (1 - down) - 0.25 * air,
    flat = Math.cos(up) * long,
    // From its tip to its stem: along the floor, and off it.
    along = { x: to * Math.cos(turn) * flat, y: Math.sin(turn) * flat * SQ },
    tip = {
      x: foot.x + to * 8 * down + 5 * air,
      y: foot.y - 6 * Math.sin(Math.PI * k),
    },
    high = Math.sin(up) * long,
    wide = Math.hypot(pose.side.x, pose.side.y),
    // Its face turned to us, and then up.
    lying = {
      x: -Math.sin(turn) * wide,
      y: to * Math.cos(turn) * wide * SQ,
    };
  return {
    pose: {
      stem: { x: tip.x + along.x, y: tip.y + along.y - high },
      along: { x: -along.x, y: high - along.y },
      side: {
        x: pose.side.x + (lying.x - pose.side.x) * down,
        y: pose.side.y + (lying.y - pose.side.y) * down,
      },
      light: pose.light,
    },
    shade: {
      x: tip.x + along.x / 2 + 5 - 2 * down,
      y: foot.y + along.y / 2 + 1 + down,
      wide: 22 + Math.max(0, Math.abs(along.x) - 14) * down,
    },
  };
}
