import { dot, group, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { heldUp } from "../../../free-paw";
import { slungProp } from "../../../modern-designs";
import { clothFill } from "../../fabric";
import { softLight } from "../../neon-campus/props/soft-light";
import type { Kit } from "../../types";
import { BRASS } from "../props/metal";
import { HUB, INK, TEAK } from "./cloth";

const R = 14;
const SPOKES = [0, 60, 120, 180, 240, 300];
const ring = (r: number, color: string, wide: number) =>
  `<circle r="${r}" fill="none" stroke="${color}" stroke-width="${wide}"/>`;
/** A small ship's wheel round (0, 0): teak, brass at the rim, its hub lit. */
const wheel = (k: Kit) => {
  const spokes = (color: string, wide: number, far: number) =>
    SPOKES.map((turn) =>
      group(line(`M0 -3V${-far}`, color, wide), `rotate(${turn})`),
    ).join("");
  return (
    softLight(k, [0, 0, 19], HUB) +
    spokes(INK, 6.4, R + 7) +
    spokes(TEAK.base, 3.4, R + 7) +
    ring(R, INK, 8.4) +
    ring(R, clothFill(k, "rim", TEAK, [-R, -R, R, R]), 5) +
    ring(R + 1.2, TEAK.light, 0.9) +
    SPOKES.map((turn) =>
      group(dot(0, -R, 1.2, 1.2, BRASS.light), `rotate(${turn + 30})`),
    ).join("") +
    dot(0, 0, 6.4, 6.4, INK) +
    dot(0, 0, 4.8, 4.8, BRASS.base) +
    dot(0, 0, 3.2, 3.2, HUB) +
    dot(-0.6, -0.8, 1.6, 1.6, "#fff6d0")
  );
};
/** Its rim runs through the curl of the arm that never casts. */
const PLACE: Record<RedesignView, string> = {
  down: "translate(35 132) rotate(14)",
  left: "translate(44 135) rotate(14) scale(.86 1)",
  up: "translate(165 132) rotate(-14)",
};
export const heldWheel = (dir: RedesignView) => (k: Kit) =>
  heldUp(slungProp("ships-wheel", group(wheel(k), PLACE[dir])));
