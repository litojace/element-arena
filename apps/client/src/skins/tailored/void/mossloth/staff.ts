import { group, line, ribbon } from "../../../../champion-redesign/kit";
import type { Spine } from "../../../../champion-redesign/plush/materials";
import { heldUp } from "../../../free-paw";
import type { Weapon } from "../../armor/gauntlet";
import { plate } from "../../armor/steel";
import { livingLight } from "../../glow";
import type { Kit, TailorView } from "../../types";
import { crystal } from "../../crystal";
import { BARK, GLOW, INK } from "./deadwood";

/**
 * Long Watch, its staff: a root pulled up whole, still closed round the crystal
 * that it found. The top of the haft is at (0, 0).
 */
const FINGER: Spine = [
  [0, 4, 5],
  [11, -5, 5],
  [14, -19, 4.4],
  [8, -30, 3.2],
  [2, -33, 2],
];
const turned = (spine: Spine): Spine =>
  spine.map(([x, y, r]) => [-x, y * 0.86, r]);
const head = (k: Kit, stage: number) =>
  livingLight(
    crystal(k, "gem", { x: 0, y: -4, tall: 30, half: 8, turn: 0 }, GLOW) +
      (stage < 2
        ? ""
        : crystal(
            k,
            "gem2",
            { x: 5, y: -4, tall: 21, half: 5, turn: 30 },
            GLOW,
          )) +
      (stage < 3
        ? ""
        : crystal(
            k,
            "gem3",
            { x: -5, y: -4, tall: 22, half: 5, turn: -32 },
            GLOW,
          )),
    BARK.rune,
  ) +
  plate(k, "fr", ribbon(FINGER), BARK, {
    span: [-2, -20, 16, -14],
    rim: 1.1,
  }) +
  plate(k, "fl", ribbon(turned(FINGER)), BARK, {
    span: [-16, -18, 2, -12],
    rim: 1.1,
  });
const haft = (up: number, down: number) => {
  const d = `M0 ${down}Q-3 ${down * 0.5} 0 0Q2.6 ${-up * 0.5} 0 ${-up}`;
  return (
    line(`M-1 ${-up * 0.55}l-7 -5`, INK, 6) +
    line(`M-1 ${-up * 0.55}l-7 -5`, BARK.base, 3) +
    line(d, INK, 9.4) +
    line(d, BARK.base, 6.2) +
    line(d, BARK.light, 1.7, 0.75)
  );
};
const HELD = {
  down: { at: [66, 158], lean: -40, up: 40, down: 16, size: 1 },
  up: { at: [134, 158], lean: 40, up: 40, down: 16, size: 1 },
  left: { at: [70, 157], lean: -66, up: 28, down: 20, size: 0.9 },
} as const;
export const staff = ({ dir, stage }: TailorView): Weapon => {
  const { at, lean, up, down, size } = HELD[dir],
    grip = `translate(${at.join(" ")}) rotate(${lean})`;
  return {
    grip,
    held: (k) =>
      heldUp(
        group(
          haft(up, down) +
            group(
              head(k, stage),
              `translate(0 ${-up}) scale(${size * (0.92 + stage * 0.08)})`,
            ),
          grip,
        ),
      ),
  };
};
