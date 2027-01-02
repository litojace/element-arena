import {
  dot,
  group,
  line,
  mirrored,
  path,
  ribbon,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { Spine } from "../../../../champion-redesign/plush/materials";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { heldUp } from "../../../free-paw";
import { slungProp } from "../../../modern-designs";
import { twistedCord } from "../../edging";
import { koban } from "../../props/koban";
import type { Kit, TailoredLayers } from "../../types";
import { BRASS, CORD, FUR, PAD } from "./cloth";

/**
 * The paw that calls luck in, the lucky cat's own right: bent up below its
 * cheek, clear of the ruff, with a koban in it. It stays up in a wave, a cheer
 * or a strike (heldUp).
 */
interface Raised {
  /** As long as its other arm (own-arm.ts, MOST_REACH). */
  spine: Spine;
  /** The middle of the paw, and how far the coin leans from upright. */
  paw: Pt;
  lean: number;
  wrist: readonly Pt[];
}
export const RAISED: Record<"front" | "side", Raised> = {
  front: {
    spine: [
      [88, 119.8, 7],
      [75.6, 128.4, 7.8],
      [64, 135, 7.6],
      [54.9, 135.8, 8.2],
      [48.5, 131.4, 10.2],
      [43.2, 126, 8.6],
    ],
    paw: [47.9, 131],
    lean: -54,
    wrist: [
      [54.8, 145.1],
      [58.6, 137.4],
      [60, 128.8],
    ],
  },
  side: {
    spine: [
      [88, 128, 7.6],
      [77.6, 136, 7.6],
      [66.4, 140.2, 7.6],
      [56, 135.4, 9.6],
      [51.6, 129.4, 8],
    ],
    paw: [55.2, 134.2],
    lean: -44,
    wrist: [
      [60.6, 148.6],
      [65, 141.4],
      [66.6, 133.2],
    ],
  },
};
/** Its pads, the coin and the toes closed over it, upright on the paw. */
const palm = (k: Kit) => {
  const fill = k.linear(
    "toe",
    [0, -13, 0, -4],
    [
      [0, FUR.lit],
      [1, FUR.coat],
    ],
  );
  const toe = (x: number, top: number) =>
    path(
      `M${x - 3.2} -4Q${x - 3.8} ${top} ${x} ${top}Q${x + 3.8} ${top} ${x + 3.2} -4Q${x} -1.6 ${x - 3.2} -4Z`,
      fill,
      ' stroke-width="1.7"',
    );
  return (
    coin(k) +
    toe(-6.4, -11.6) +
    toe(6.4, -11.6) +
    toe(0, -13) +
    dot(0, 3.4, 4.6, 3.6, PAD, 0.95)
  );
};
const coin = (k: Kit) =>
  slungProp(
    "koban",
    koban(k, "coin", { at: [0, -21], turn: 0, size: 1 }, BRASS),
  );

const arm = (k: Kit, side: keyof typeof RAISED, seen: "palm" | "back") => {
  const { spine, paw, lean, wrist } = RAISED[side],
    [ax, ay] = spine[0],
    onPaw = (art: string) =>
      group(art, `translate(${paw.join(" ")}) rotate(${lean})`);
  const own = k.form(
    ribbon(spine),
    k.linear(
      "arm",
      [ax, ay, ...paw],
      [
        [0, FUR.deep],
        [0.35, FUR.mid],
        [1, FUR.lit],
      ],
    ),
    "",
  );
  const cord = twistedCord(wrist, 3, CORD, 9);
  return heldUp(
    seen === "palm"
      ? own + cord + onPaw(palm(k))
      : // From behind the coin is beyond the paw.
        onPaw(coin(k)) +
          own +
          cord +
          onPaw(line("M-3.4 -8V-4.6M3.4 -8V-4.6", FUR.ink, 1.6, 0.6)),
  );
};
export const luckyPaw = (dir: RedesignView): TailoredLayers =>
  dir === "up"
    ? {
        armR: { keep: "", over: (k) => mirrored(arm(k, "front", "back")) },
      }
    : {
        armL: {
          keep: "",
          over: (k) => arm(k, dir === "left" ? "side" : "front", "palm"),
        },
      };
