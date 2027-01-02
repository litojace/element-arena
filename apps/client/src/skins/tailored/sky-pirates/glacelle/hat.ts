import { edgeOn, roundShape } from "../../props/edge-on";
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
/** A snowflake on a silver disc. */
const pin = (y: number) =>
  dot(0, y, 8, 8, INK) +
  dot(0, y, 6.6, 6.6, SILVER.mid) +
  group(snowflake(5, "#ffffff", ICE.deep, 1.6), `translate(0 ${y})`);
/** Its front cocked up to a point, bound in fur, a snowflake pinned on. */
const cocked = (k: Kit) =>
  group(splinters(k), "translate(0 -21)") +
  k.form(
    FRONT,
    clothFill(k, "front", ICE, [-28, -20, 28, 6]),
    line("M-20 -6Q-10 -12 0 -15", ICE.light, 1.8, 0.6),
  ) +
  fur(EDGE, 6, FUR) +
  pin(-8);
/** In profile the turned-up front runs back along the side, lower and lower. */
const SIDE = "M-3 3Q-7 -11 -3.4 -25Q3 -20 11 -18Q25 -13 31 3Q15 9 -3 3Z",
  SIDE_EDGE = "M-4.4 0Q-7 -11 -3.4 -24Q3 -20 11 -17.6Q24 -13 30 1";
const cockedSide = (k: Kit) =>
  group(splinters(k), "translate(-2.6 -19) rotate(-4) scale(.6 1)") +
  k.form(
    SIDE,
    clothFill(k, "front", ICE, [-6, -20, 30, 6]),
    line("M6 -11Q16 -9 21 -3", ICE.light, 1.8, 0.6),
  ) +
  fur(SIDE_EDGE, 6, FUR) +
  edgeOn(
    { at: [-6.4, -8], turn: 2 },
    {
      shape: roundShape(7.3),
      wall: SILVER.deep,
      face: pin(0),
      deep: 2.2,
      wide: 0.5,
    },
  );
export const frostHat = (k: Kit, dir: RedesignView) => {
  const { edge } = roundCapPlaces(dir, CAP),
    [x, y] = edge[dir === "left" ? 0 : (edge.length - 1) / 2];
  return (
    roundCap(k, dir, CAP) +
    (dir === "up"
      ? ""
      : group(
          dir === "left" ? cockedSide(k) : cocked(k),
          dir === "left"
            ? `translate(${(x + 4).toFixed(1)} ${(y - 5).toFixed(1)})`
            : `translate(${x.toFixed(1)} ${(y - 5).toFixed(1)})`,
        )) +
    fur(smooth(edge, false), 8, FUR)
  );
};
