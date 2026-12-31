import { dot, group, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { clothFill } from "../../fabric";
import type { Kit } from "../../types";
import { GOLD } from "../kit/gold";
import { CANVAS, HIDE, INK, RED } from "./cloth";

/** A blade of canvas on a brass spar, up from the hub at (0, 0). */
const blade = (k: Kit, name: string) =>
  k.form(
    "M-3 -4Q-11 -14 -9.4 -28Q-6 -35 1 -34Q8 -31 7 -20Q6 -10 3 -4Z",
    clothFill(k, name, CANVAS, [-10, -32, 8, -6]),
    line("M-7.6 -27Q-1 -30 6 -26", RED.base, 3.4) +
      line("M-6 -12Q-7.4 -20 -6.4 -24", CANVAS.light, 1.6, 0.9),
  ) +
  line("M0 -3V-31", INK, 4) +
  line("M0 -3V-31", GOLD.mid, 2);
const hub =
  dot(0, 0, 8.4, 8.4, INK) +
  dot(0, 0, 6.8, 6.8, GOLD.mid) +
  line("M-5 -2.2A5.4 5.4 0 0 1 0 -5.4", GOLD.lit, 1.5) +
  dot(0, 0, 3, 3, GOLD.deep) +
  dot(-0.5, -0.6, 1.5, 1.4, GOLD.lit);
const propeller = (k: Kit) =>
  [0, 120, 240]
    .map((a) => group(blade(k, `blade${a}`), `rotate(${a + 24})`))
    .join("") + hub;
/** The engine it is on: a small brass drum on a leather back plate. */
const drum = (k: Kit) =>
  k.form(
    "M-13 -13Q0 -17 13 -13V13Q0 17 -13 13Z",
    clothFill(k, "plate", HIDE, [-13, -13, 13, 13]),
    line("M-11 -10.6Q0 -14 11 -10.6", HIDE.light, 1.3, 0.8),
  );
const AT: Record<RedesignView, string> = {
  down: "translate(100 122)",
  left: "translate(134 133)",
  up: "translate(100 137)",
};
/** On its back, between the wings. */
export const propellerPack = (k: Kit, dir: RedesignView) =>
  slungProp(
    "propeller-pack",
    group(
      dir === "left"
        ? // Edge on: the drum's side, a shaft, and the blades foreshortened.
          path("M-12 -11H4V11H-12Z", HIDE.base, "") +
            path("M4 -8H12V8H4Z", GOLD.mid, ' stroke-width="1.9"') +
            line("M6.4 -6V6", GOLD.lit, 1.4) +
            group(propeller(k), "translate(16 0) scale(.3 1)")
        : (dir === "up" ? drum(k) : "") + propeller(k),
      AT[dir],
    ),
  );
