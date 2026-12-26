import { flat, group, line } from "../../../../champion-redesign/kit";
import type { Kit, TailorView } from "../../types";
import type { Held } from "../../vestment/held";
import {
  gloss,
  goldLine,
  goldRod,
  goldwork,
  tile,
} from "../../vestment/porcelain";
import { INK, WARE } from "./ware";

/**
 * First Rain, a watering can: a small one, as it goes back often to talk. It
 * stands upright, the middle of its own handle at (0, 0), its spout to the
 * viewer's left.
 */
const DROP = "M0 -4Q3.4 1 0 3.4Q-3.4 1 0 -4Z";
const drops = (count: number) =>
  [
    [-50, 4],
    [-55, -1],
    [-47, 11],
  ]
    .slice(0, count)
    .map(([x, y]) =>
      group(
        flat(DROP, INK) +
          group(flat(DROP, "#bfeaff"), "translate(0 .2) scale(.66)"),
        `translate(${x} ${y})`,
      ),
    )
    .join("");
const can = (k: Kit, stage: number, handle: string) =>
  goldRod(handle, INK, 5) +
  // The spout, its rose at the end.
  tile(k, "spout", "M-32 9L-44 -9L-40.6 -11.6L-30 -1Z", WARE, {
    span: [-44, -8, -32, 6],
    colored: true,
    rim: 1,
  }) +
  goldwork(
    k,
    "rose",
    "M-49.6 -7.4L-39.6 -15L-37.8 -11.6L-46.6 -4.6Z",
    [-49, -8, -39, -12],
  ) +
  tile(k, "body", "M-32 -8H-14L-11.6 14Q-23 19 -34.4 14Z", WARE, {
    span: [-33, -8, -13, 14],
    rim: 1.3,
    inner:
      line("M-36 13Q-23 18 -10 13", WARE.glaze, 7) +
      flat(
        "M-23 1Q-29 -4 -28 1Q-31 5 -25.6 5.4Q-23 10 -20.4 5.4Q-15 5 -18 1Q-17 -4 -23 1Z",
        WARE.glaze,
      ) +
      gloss("M-29.6 -4L-31 7", 1.8),
  }) +
  tile(k, "lid", "M-33 -10Q-23 -15 -13 -10V-6Q-23 -2.6 -33 -6Z", WARE, {
    span: [-33, -12, -13, -5],
    colored: true,
    rim: 1.1,
  }) +
  goldLine("M-23 -14.6V-12.6", 2.4) +
  drops(stage);
const HELD = {
  down: { at: [63.5, 151.5], lean: -30, size: 0.96, tip: -8 },
  up: { at: [136.5, 151.5], lean: 30, size: 0.96, tip: 8 },
  left: { at: [69, 156], lean: -80, size: 0.9, tip: -6 },
} as const;
const SIZE = [0.92, 1, 1.08] as const;
/** The handle, held behind the can, or from above side on. */
const LOOP = {
  round: "M-20 -9Q-14 -19 -5 -10Q3 0 0 5Q-4 12 -13 10",
  left: "M-19 -10Q-13 -5 -7 -1.6Q0 0 7 0Q10 8 -13 11",
};
export const firstRain = ({ dir, stage }: TailorView): Held => {
  const { at, lean, size, tip } = HELD[dir],
    far = +(size * SIZE[stage - 1]!).toFixed(2);
  return {
    at,
    lean,
    // It hangs level whatever the paw does, tipped a little to pour.
    draw: (k) =>
      group(
        can(k, stage, LOOP[dir === "left" ? "left" : "round"]),
        `rotate(${-lean + tip}) scale(${dir === "up" ? -far : far} ${far})`,
      ),
  };
};
