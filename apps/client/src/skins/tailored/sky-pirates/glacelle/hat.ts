import {
  dot,
  group,
  line,
  path,
  smooth,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { lit } from "../../glow";
import { fur } from "../../stars-stripes/props/fur";
import type { Kit } from "../../types";
import { roundCap, roundCapPlaces, type RoundCap } from "../kit/round-cap";
import { FROST, FUR, ICE, INK, SHARD, SILVER } from "./cloth";
import { snowflake } from "./snowflake";

const CAP: RoundCap = {
  head: "glacelle",
  cloth: ICE,
  brow: 63,
  nape: 70,
  top: 36,
};
/** A splinter of ice, standing on (0, 0). */
const shard = (k: Kit, wide: number, tall: number) =>
  path(
    `M${-wide} 0L${-wide * 0.8} ${-tall * 0.66}L0 ${-tall}L${wide * 0.8} ${-tall * 0.66}L${wide} 0Z`,
    k.linear(
      `ice${tall}`,
      [-wide, 0, wide, 0],
      [
        [0, SHARD.lit],
        [0.5, SHARD.mid],
        [1, SHARD.deep],
      ],
    ),
    ' stroke-width="1.8"',
  ) + line(`M${-wide * 0.2} -2V${-tall * 0.8}`, "#ffffff", 1.2, 0.85);
/** Three for a plume, out of the top of the turned-up front. */
const splinters = (k: Kit) =>
  lit(
    group(shard(k, 3, 17), "translate(-6 0) rotate(-20)") +
      group(shard(k, 3, 16.4), "translate(6 0) rotate(20)") +
      shard(k, 3.8, 25),
    FROST,
  );
const FRONT =
    "M-30 2Q-28 -14 -13 -19Q-5 -21 0 -26Q5 -21 13 -19Q28 -14 30 2Q0 11 -30 2Z",
  EDGE = "M-29 0Q-27 -13 -13 -18Q-5 -20 0 -25Q5 -20 13 -18Q27 -13 29 0";
/** Its front cocked up to a point, bound in fur, a snowflake pinned on. */
const cocked = (k: Kit) =>
  group(splinters(k), "translate(0 -21)") +
  k.form(
    FRONT,
    clothFill(k, "front", ICE, [-28, -20, 28, 6]),
    line("M-20 -6Q-10 -12 0 -15", ICE.light, 1.8, 0.6),
  ) +
  fur(EDGE, 6, FUR) +
  dot(0, -8, 8, 8, INK) +
  dot(0, -8, 6.6, 6.6, SILVER.mid) +
  group(snowflake(5, "#ffffff", ICE.deep, 1.6), "translate(0 -8)");
export const frostHat = (k: Kit, dir: RedesignView) => {
  const { edge } = roundCapPlaces(dir, CAP),
    [x, y] = edge[dir === "left" ? 1 : (edge.length - 1) / 2];
  return (
    roundCap(k, dir, CAP) +
    (dir === "up"
      ? ""
      : group(
          cocked(k),
          dir === "left"
            ? `translate(${(x + 8).toFixed(1)} ${(y - 5).toFixed(1)}) rotate(-6) scale(.74 1)`
            : `translate(${x.toFixed(1)} ${(y - 5).toFixed(1)})`,
        )) +
    fur(smooth(edge, false), 8, FUR)
  );
};
