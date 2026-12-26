import { flat, group, line } from "../../../../champion-redesign/kit";
import { livingLight } from "../../glow";
import type { Kit, TailorView } from "../../types";
import { haft, type Held } from "../../vestment/held";
import { goldRod, goldwork } from "../../vestment/porcelain";
import { bothWays, lotus, type LotusPetal } from "./lotus";
import { INK, WARE } from "./ware";

/**
 * Five More Minutes, a parasol shut like a lotus bud. It opens a little more
 * at each stage, and there is a light on in it.
 */
const SHUT: readonly LotusPetal[] = [
    { turn: 0, long: 40, half: 11 },
    ...bothWays({ turn: 11, long: 35, half: 9.4 }),
    { turn: 0, long: 29, half: 9, inner: true },
  ],
  AJAR: readonly LotusPetal[] = [
    { turn: 0, long: 42, half: 11 },
    ...bothWays({ turn: 21, long: 39, half: 10 }),
    ...bothWays({ turn: 40, long: 33, half: 9 }),
    ...bothWays({ turn: 13, long: 27, half: 8.4, inner: true }),
  ],
  OPEN: readonly LotusPetal[] = [
    { turn: 0, long: 44, half: 11.4 },
    ...bothWays({ turn: 24, long: 42, half: 10.6 }),
    ...bothWays({ turn: 48, long: 38, half: 10 }),
    ...bothWays({ turn: 72, long: 32, half: 8.6 }),
    ...bothWays({ turn: 16, long: 27, half: 8.6, inner: true }),
  ];
const HEAD = [SHUT, AJAR, OPEN] as const;
const FLAME = "M0 -25Q6 -15 3.6 -8Q0 -4 -3.6 -8Q-6 -15 0 -25Z";
const bud = (k: Kit, stage: number) =>
  // The ribs it is held open by.
  lotus(k, "bud", HEAD[stage - 1]!) +
  livingLight(
    flat(FLAME, "#ffd76a") +
      group(flat(FLAME, "#ffffff"), "translate(0 -4) scale(.5 .62)"),
    WARE.light,
  ) +
  goldwork(
    k,
    "cup",
    "M-9 -5Q0 1 9 -5Q8 5 3.4 7H-3.4Q-8 5 -9 -5Z",
    [-8, -5, 8, 7],
  );
/** A crook to hang it up by. */
const CROOK = "M0 8V12Q0 18 5.4 18Q10 18 10 13.6";
const HELD = {
  down: { at: [65.5, 149], lean: -40, above: 40, size: 0.96 },
  up: { at: [134.5, 149], lean: 40, above: 40, size: 0.96 },
  left: { at: [70, 158], lean: -80, above: 26, size: 0.8 },
} as const;
export const fiveMoreMinutes = ({ dir, stage }: TailorView): Held => {
  const { at, lean, above, size } = HELD[dir];
  return {
    at,
    lean,
    draw: (k) =>
      // From behind, a leaf hides it: all but the tip, a bit of gold alone.
      (dir === "up" ? "" : goldRod(CROOK, INK, 4.6)) +
      haft({ ink: INK, ware: WARE, above, below: 9, thick: 5 }) +
      line("M0 -14V-22", WARE.glaze, 2.2) +
      group(bud(k, stage), `translate(0 ${-above}) scale(${size})`),
  };
};
