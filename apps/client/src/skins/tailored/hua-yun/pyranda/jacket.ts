import { line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { hem } from "../../folds";
import type { Kit } from "../../types";
import { middleJacket } from "../middle-jacket";
import { GOLD, INK, PLUM, THREAD, WOOL } from "./cloth";

/** A plum padded jacket, quilted in diamonds, and a wool scarf over its collar. */
const quilted = (on: Drape) => {
  let d = "";
  for (let i = -7; i <= 7; i++)
    for (const way of [1, -1]) {
      const a = on.spot(i * 0.3, 112),
        b = on.spot(i * 0.3 + way * 1.1, 160);
      d += `M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
    }
  return line(d, PLUM.deep, 1.4, 0.45);
};
const scarf = (k: Kit, dir: RedesignView) => {
  const [l, r, m] = dir === "left" ? [79, 119, 97] : [77, 123, 100];
  const tail =
    dir === "left" ? [108, 116] : dir === "up" ? [88, 118] : [86, 118];
  const [x, y] = tail;
  return (
    k.form(
      `M${x - 5} ${y}H${x + 5}L${x + 6} ${y + 19}H${x - 6}Z`,
      clothFill(k, "scarfend", WOOL, [x - 6, y, x + 6, y + 8]),
      line(`M${x - 6} ${y + 12}h12M${x - 6} ${y + 15.4}h12`, "#d5402f", 1.7),
    ) +
    line(
      [-4.4, -1.4, 1.6, 4.6].map((dx) => `M${x + dx} ${y + 19.4}v3.4`).join(""),
      WOOL.deep,
      1.6,
    ) +
    k.form(
      `M${l} 107Q${m} 117 ${r} 107Q${r + 3.4} 111 ${r + 1.4} 116Q${m} 129 ${l - 1.4} 116Q${l - 3.4} 111 ${l} 107Z`,
      clothFill(k, "scarf", WOOL, [l, 110, r, 122]),
      line(`M${l + 1} 113Q${m} 124 ${r - 1} 112.6`, WOOL.deep, 1.4, 0.7) +
        line(`M${l + 4} 110.4Q${m} 119.6 ${r - 6} 110.6`, WOOL.light, 1.4, 0.8),
    )
  );
};
const padded = middleJacket({
  cloth: PLUM,
  collar: PLUM,
  under: WOOL,
  ink: INK,
  cord: GOLD,
  buttonsAt: [153],
  worn: (_, on) =>
    quilted(on) + hem(on.level(158), PLUM, THREAD, "#ffffff", 1.8),
  over: (k, _, dir) => scarf(k, dir),
});
export const jacket = (dir: RedesignView) => (k: Kit) => padded(k, dir);
