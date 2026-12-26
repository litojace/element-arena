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
      [64, 135, 8],
      [46, 135.6, 7.8],
      [35, 128, 8],
      [31, 118, 10.4],
      [29.6, 110, 8.6],
    ],
    paw: [30.6, 117],
    lean: -14,
    wrist: [
      [26.6, 132],
      [34.6, 130.6],
      [42, 125],
    ],
  },
  side: {
    spine: [
      [88, 129, 8],
      [74, 137, 7.6],
      [60, 137, 7.6],
      [50.6, 130, 9.6],
      [47, 123.6, 8],
    ],
    paw: [50, 129],
    lean: -32,
    wrist: [
      [57.4, 144.6],
      [60.4, 137],
      [61, 129.6],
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
