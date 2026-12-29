import { flat, group, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { plate } from "../../armor/steel";
import { cutWhole } from "../../over-tail/cut-whole";
import { flapOverTail } from "../../over-tail/flap";
import type { Kit } from "../../types";
import { robotBody } from "../props/body";
import { CHROME, INK } from "../props/paint";
import { CREAM, RUST, STEEL } from "./cloth";

/** One small tank with a bell under it, cold. */
const tank = (k: Kit, name: string) =>
  path("M-4 13L-7 21Q0 23.4 7 21L4 13Z", STEEL.base, ' stroke-width="1.9"') +
  plate(k, name, "M-8 -10Q-8 -19 0 -19Q8 -19 8 -10V12Q0 15.6 -8 12Z", CREAM, {
    span: [-8, -14, 8, 8],
    rim: 1,
    inner:
      flat("M-10 -5Q0 -2 10 -5V1Q0 4 -10 1Z", RUST.base) +
      line("M-10 -5Q0 -2 10 -5M-10 1Q0 4 10 1", INK, 1.4),
  });
const pack = (k: Kit) =>
  path("M-9 -8H9V2H-9Z", CHROME.base, ' stroke-width="1.9"') +
  group(tank(k, "tankl"), "translate(-11 0)") +
  group(tank(k, "tankr"), "translate(11 0)");
const PACK = "translate(100 134)";
/** What keeps the bells' heat off its tail: a steel shield, blued by it. */
export const HEAT_SHIELD = flapOverTail({
  top: 148,
  foot: 166.4,
  wide: [18.6, 19],
  cut: "round",
  fill: (k) =>
    k.linear(
      "shield",
      [100, 150, 100, 169],
      [
        [0, "#8f6bb8"],
        [0.4, "#5f86cc"],
        [0.7, STEEL.base],
        [1, "#a9b4cc"],
      ],
    ),
  worn: (_, on, edge) =>
    line(edge, CREAM.base, 5) +
    [160.4, 163.6]
      .map(
        (v) =>
          line(on.level(v, -0.5, 0.5), INK, 2.2) +
          line(on.level(v + 1, -0.46, 0.46), "#dfe8ff", 0.7, 0.8),
      )
      .join(""),
  hungBy: (k) => cutWhole(k, group(pack(k), PACK), "M78 130H122V160H78Z"),
});
/** A stripe down each side of the shell, like a rocket's. */
const STRIPES = [-0.72, 0.72] as const;
export const mechanicBody = (k: Kit, dir: RedesignView) =>
  (dir === "left"
    ? group(tank(k, "tank"), "translate(135 132) rotate(4)")
    : "") +
  robotBody(k, dir, {
    paint: RUST,
    hips: CREAM,
    worked: (_, on) =>
      STRIPES.map((u) => {
        const d = `M${[112, 124, 136, 152]
          .map((v) => {
            const { x, y } = on.spot(u, v);
            return `${x.toFixed(1)} ${y.toFixed(1)}`;
          })
          .join("L")}`;
        return line(d, INK, 7) + line(d, CREAM.base, 4.4);
      }).join(""),
  }) +
  (dir === "up" ? group(pack(k), PACK) : "");
