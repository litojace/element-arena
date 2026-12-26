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
 * The paw that calls luck in, the lucky cat's own right: bent up beside its
 * cheek, clear of the ruff, with a koban in it. It stays up in a wave, a cheer
 * or a strike (heldUp).
 */
interface Raised {
  spine: Spine;
  /** The middle of the paw, and how far the coin leans from upright. */
  paw: Pt;
  lean: number;
  wrist: readonly Pt[];
}
const RAISED: Record<"front" | "side", Raised> = {
  front: {
    spine: [
      [82, 127, 8.4],
      [62, 135.6, 8],
      [42, 136.4, 7.8],
      [30, 129, 8],
      [25, 119, 10.4],
      [23.2, 111, 8.6],
    ],
    paw: [24.4, 118],
    lean: -16,
    wrist: [
      [21, 133],
      [29, 131.6],
      [36.4, 126],
    ],
  },
  side: {
    spine: [
      [88, 129, 8],
      [72, 137.6, 7.6],
      [55, 138.4, 7.6],
      [43.6, 132, 9.6],
      [39.6, 125.6, 8],
    ],
    paw: [43, 131],
    lean: -34,
    wrist: [
      [51, 146.4],
      [54, 138.8],
      [54.4, 131.2],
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
