import { mixHex } from "../../champion-markings";
import { line, path } from "../kit";
import type { RedesignView } from "../registry";
import { ARM_POSES } from "./arm-poses";
import { closedMitt, DRAWN_WIDE, mittCreases } from "./closed-mitt";
import { GRIPS, HANDLE_LEAN } from "./mallet-grip";
import type { Fur, Kit } from "./soft";

/** Its everyday paw is no larger than this beside the other one. */
const OVER_PAW = 1.05;
/** Half of that one across, where the middle of the paw is. */
const OTHER_HALF = ARM_POSES.astrabun.front.spine[3][2];
/** The forearm's end and the fist in one line, over the arm above `cut`. */
interface Joined {
  edge: string;
  cut: number;
  /** Its fur comes in from here, down to the foot of the fist. */
  light: readonly [from: number, foot: number];
  /** The arm's own shade there (0 white, 1 the coat's middle). */
  shade: number;
  creases?: string;
}
const JOINED: Record<"left" | "up", Joined> = {
  left: {
    edge: "M100.5 132C100.4 134.4 99.7 135.7 98.4 137.4C95.3 140.2 93.4 143.4 93.4 147.4C93.4 152.2 97 155.2 101.2 155.2C105.6 155.2 108.6 152.2 109.4 148C110.4 145 112.6 141 113.3 138.8C114 136.4 114.4 134.2 114.5 132",
    cut: 136,
    light: [131, 155],
    shade: 0.42,
    creases: "M98.3 148.9L98 152.4M102.4 149.2L102.3 152.7",
  },
  up: {
    edge: "M127.1 137.5C128.6 140.8 130.9 143.6 131.2 148.6C131.4 153.6 134.8 156.9 139.2 156.9C143.9 156.9 147.2 153.6 147.2 149.2C147.2 145.6 144.3 144 143 141.6C142.5 139.9 142.1 138.5 141.6 137.1",
    cut: 140.5,
    light: [136, 157],
    shade: 0.65,
  },
};
/**
 * From the front its lower line runs on into the fist, where the forearm gives
 * way to it: cut level there, it ended in the air as the arm came up.
 */
const INTO_FIST = "127.8 139.4C129 143 130 147 134 150.6";
/** All of the forearm above that line, and outside it. */
const FOREARM = `M0 0V139.4L${INTO_FIST}H200V0Z`;
/** All of the arm above a level line. */
const above = (y: number) => `M0 0H200V${y}H0Z`;

/**
 * Astrabun's bare paw closed on its mallet (owner, 26 Dec 2026: "giữ mẫu A").
 * From the front a mitt lies over the handle. In profile and from behind, where
 * the handle is beyond the hand, arm and fist are one outline.
 */
export function malletInBarePaw(
  k: Kit,
  dir: RedesignView,
  fur: Fur,
  { arm, held: mallet }: { arm: string; held: string },
) {
  const shade = (much: number) => mixHex(fur.lit, fur.mid, much);
  if (dir === "down") {
    const at = GRIPS.down,
      paw = {
        fur: { ...fur, mid: shade(0.18), deep: shade(0.7) },
        at,
        lean: HANDLE_LEAN,
        size: (OVER_PAW * 2 * OTHER_HALF) / DRAWN_WIDE,
      };
    return (
      k.cut(arm, FOREARM) +
      line(`M${INTO_FIST}`, fur.ink, 2.1) +
      mallet +
      closedMitt(k, paw, 1) +
      mittCreases(paw, 1)
    );
  }
  const { edge, cut, light, shade: root, creases } = JOINED[dir];
  return (
    mallet +
    k.cut(arm, above(cut)) +
    path(
      edge,
      k.linear(
        "fist",
        [0, light[0], 0, light[1]],
        [
          [0, shade(root), 0],
          [0.19, shade(root)],
          [0.6, shade(0.08)],
          [1, shade(0.32)],
        ],
      ),
      ' stroke-width="2.1" stroke-linecap="round"',
    ) +
    (creases ? line(creases, fur.ink, 1.7, 0.55) : "")
  );
}
