import {
  dot,
  flat,
  group,
  line,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import { slungProp } from "../../../modern-designs";
import { softLight } from "../../neon-campus/props/soft-light";
import type { Kit } from "../../types";
import { CREAM, GLOW, INK, STAR } from "./cloth";

const FAR = 17,
  NEAR = 8.4;
/** Five soft arms round (0, 0), the first one up. */
const SHAPE = (() => {
  const at = (far: number, turn: number): Pt => {
    const a = ((turn - 90) * Math.PI) / 180;
    return [Math.cos(a) * far, Math.sin(a) * far];
  };
  const run = Array.from({ length: 5 }, (_, i) => i * 72).flatMap((turn) => [
    at(FAR - 1, turn - 9),
    at(FAR - 1, turn + 9),
    at(NEAR, turn + 36),
  ]);
  return smooth(run);
})();
/** The patient: a bandage round one arm, and already smiling. */
export const starfish = (k: Kit) =>
  softLight(k, [0, 0, 27], GLOW) +
  k.form(
    SHAPE,
    k.radial(
      "starfish",
      [-2, -3, 18],
      [
        [0, STAR.lit],
        [0.5, STAR.mid],
        [1, STAR.deep],
      ],
    ),
    group(
      line("M-7 -9.4H7", INK, 7.4) +
        line("M-7 -9.4H7", CREAM.light, 4.6) +
        line("M-7 -9.4H7", CREAM.deep, 0.8, 0.8),
      "rotate(-6)",
    ) +
      [-72, 72, 144, 216]
        .map((turn) =>
          group(
            dot(0, -10, 1.1, 1.1, STAR.lit) + dot(0, -13, 0.8, 0.8, STAR.lit),
            `rotate(${turn})`,
          ),
        )
        .join(""),
  ) +
  dot(-3.2, -0.6, 1.5, 1.9, INK) +
  dot(3.2, -0.6, 1.5, 1.9, INK) +
  dot(-3.6, -1.2, 0.5, 0.6, "#ffffff") +
  dot(2.8, -1.2, 0.5, 0.6, "#ffffff") +
  line("M-1.8 2.8Q0 4.6 1.8 2.8", INK, 1.3) +
  flat(
    "M-7 1.4a1.5 1 0 1 0 3 0a1.5 1 0 1 0 -3 0ZM4 1.4a1.5 1 0 1 0 3 0a1.5 1 0 1 0 -3 0Z",
    "#ff8a6a",
    0.8,
  );
/** Cradled between both paws. */
const PLACE: Record<"down" | "left", string> = {
  down: "translate(100 143)",
  left: "translate(71 143) scale(.92 1)",
};
export const heldStarfish = (dir: "down" | "left") => (k: Kit) =>
  slungProp("starfish", group(starfish(k), PLACE[dir]));
