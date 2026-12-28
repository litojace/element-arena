import { group, line } from "../../../../champion-redesign/kit";
import { heldUp } from "../../../free-paw";
import type { Weapon } from "../../armor/gauntlet";
import { plate, rivets } from "../../armor/steel";
import { livingLight } from "../../glow";
import type { Kit, TailorView } from "../../types";
import { BRASS, coals, INK, IRON, type Coal } from "./iron";

/**
 * Second Helping, its coal shovel: a deep iron scoop and the fire heaped on
 * it. `head` has the end of the haft at (0, 0).
 */
const SCOOP = {
  /** Its face, as from the front. */
  open: "M-7 2Q-17 -2 -17 -12L-15 -32Q0 -40 15 -32L17 -12Q17 -2 7 2Z",
  /** From its edge, as it is held level in profile. */
  edge: "M-6 2Q-11 -4 -10 -16Q-9 -30 -3 -39L2 -37Q-1 -26 -1 -14Q0 -4 5 -1Z",
};
const HEAP: Record<keyof typeof SCOOP, readonly (readonly Coal[])[]> = {
  open: [
    [
      [-6, -13, 5.6],
      [6, -12, 5.4],
      [0, -20, 5.8],
    ],
    [
      [-8, -24, 5],
      [8, -23, 5.2],
    ],
    [
      [0, -31, 5.6],
      [-9, -33, 4.4],
      [9, -32, 4.6],
    ],
  ],
  edge: [
    [
      [3, -10, 5.4],
      [3, -20, 5.6],
      [3, -29, 4.8],
    ],
    [
      [10, -15, 4.8],
      [9.6, -24, 4.6],
    ],
    [[15, -20, 4.4]],
  ],
};
const head = (k: Kit, cut: keyof typeof SCOOP, stage: number) => {
  const heap = livingLight(coals(HEAP[cut].slice(0, stage).flat()), IRON.rune),
    scoop = plate(k, "scoop", SCOOP[cut], IRON, {
      span: cut === "open" ? [-15, -34, 15, -4] : [-10, -20, 2, -18],
      rim: 1.7,
    });
  return (
    (cut === "open" ? scoop + heap : heap + scoop) +
    plate(k, "socket", "M-5 10L-6 -1Q0 -5 6 -1L5 10Z", BRASS, {
      span: [-5, 0, 5, 1],
      rim: 1,
    }) +
    rivets(IRON, [[0, 4]], 1.4)
  );
};
const haft = (k: Kit, long: number) =>
  line(`M0 15V${-long}`, INK, 7.6) +
  line(`M0 15V${-long}`, "#5d5236", 4.4) +
  line(`M-1 14V${-long}`, "#b5a878", 1.2, 0.8) +
  plate(k, "butt", "M-4.6 12H4.6V17Q0 21 -4.6 17Z", BRASS, {
    span: [-4, 12, 4, 13],
    rim: 0.9,
  });
const HELD = {
  down: { at: [63, 157], lean: -50, haft: 28, cut: "open" },
  up: { at: [137, 157], lean: 50, haft: 28, cut: "open" },
  left: { at: [70, 157], lean: -88, haft: 22, cut: "edge" },
} as const;
const SIZE = [0.86, 0.96, 1.06] as const;
export const shovel = ({ dir, stage }: TailorView): Weapon => {
  const { at, lean, haft: long, cut } = HELD[dir],
    grip = `translate(${at.join(" ")}) rotate(${lean})`;
  return {
    grip,
    held: (k) =>
      heldUp(
        group(
          haft(k, long) +
            group(
              head(k, cut, stage),
              `translate(0 ${-long}) scale(${SIZE[stage - 1]! * (cut === "edge" ? 0.92 : 1)})`,
            ),
          grip,
        ),
      ),
  };
};
