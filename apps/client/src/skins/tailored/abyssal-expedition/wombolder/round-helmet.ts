import { dot, group, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { softLight } from "../../neon-campus/props/soft-light";
import type { Kit } from "../../types";
import { domeOf, type DomeCut } from "../props/dome";
import { BRASS } from "../props/metal";
import { INK, LAMP } from "./cloth";

const TOP = 33;
const CUT: DomeCut = {
  head: "wombolder",
  brow: 66,
  nape: 71,
  top: TOP,
  past: 1.4,
  round: 7,
};
/** The round window it looks out of when the helmet is down, a lamp behind it. */
const port = (k: Kit) =>
  softLight(k, [0, 0, 22], LAMP) +
  dot(0, 0, 13.4, 13.4, INK) +
  dot(0, 0, 11.6, 11.6, clothFill(k, "portrim", BRASS, [-11, -11, 11, 11])) +
  dot(0, 0, 8.4, 8.4, INK) +
  dot(
    0,
    0,
    7.2,
    7.2,
    k.radial(
      "portlamp",
      [0, 0, 7.4],
      [
        [0, "#fffbe4"],
        [0.55, "#ffdc86"],
        [1, LAMP],
      ],
    ),
  ) +
  line("M-7 0H7M0 -7V7", INK, 2.2) +
  [45, 135, 225, 315]
    .map((turn) => {
      const a = (turn * Math.PI) / 180,
        x = Math.cos(a) * 10,
        y = Math.sin(a) * 10;
      return dot(x, y, 1.5, 1.5, INK) + dot(x, y, 0.8, 0.8, BRASS.light);
    })
    .join("");
/** A smaller window at each side, dark, barred down its middle. */
const sidePort = (k: Kit, name: string, x: number, wide: number) =>
  group(
    dot(0, 0, 9.4, 9.4, INK) +
      dot(0, 0, 7.6, 7.6, BRASS.base) +
      dot(0, 0, 5.8, 5.8, INK) +
      dot(
        0,
        0,
        4.8,
        4.8,
        k.linear(
          name,
          [-4, -4, 4, 4],
          [
            [0, "#c9f4ee"],
            [1, "#2f7f86"],
          ],
        ),
      ) +
      line("M0 -5V5", INK, 1.8),
    `translate(${x} 53) scale(${wide} 1)`,
  );
/** Where the air comes in, at the back. */
const inlet =
  dot(0, 0, 7, 7, INK) +
  dot(0, 0, 5.2, 5.2, BRASS.base) +
  dot(0, 0, 3, 3, BRASS.deep) +
  line("M-2.6 -3Q0 -4.6 2.6 -3", BRASS.light, 1.2);
/** A round brass helmet, its riveted collar resting on the brow. */
export const roundHelmet = (k: Kit, dir: RedesignView) => {
  const { edge, middle: m, half, shape, rim } = domeOf(dir, CUT);
  const collar = rim(2);
  const rivets = edge
    .slice(1, -1)
    .map(
      ([x, y]) =>
        dot(x, y - 2, 1.9, 1.9, INK) + dot(x, y - 2, 1.1, 1.1, BRASS.light),
    )
    .join("");
  return `<g data-hat="worn">${
    // The eye it is lifted by.
    line(`M${m - 5} ${TOP + 1}Q${m} ${TOP - 9} ${m + 5} ${TOP + 1}`, INK, 6) +
    line(
      `M${m - 5} ${TOP + 1}Q${m} ${TOP - 9} ${m + 5} ${TOP + 1}`,
      BRASS.base,
      3,
    ) +
    k.form(
      shape,
      clothFill(k, "helmet", BRASS, [m - half, TOP, m + half, 70]),
      line(
        `M${m - half * 0.72} ${TOP + 13}Q${m - half * 0.5} ${TOP + 5.6} ${m - half * 0.14} ${TOP + 3.6}`,
        "#ffffff",
        2.8,
        0.85,
      ) +
        line(`M${m} ${TOP}Q${m + 2} ${TOP + 14} ${m} 70`, BRASS.deep, 1.5, 0.6),
    ) +
    line(collar, INK, 10.6) +
    line(collar, BRASS.base, 7) +
    line(rim(4.4), BRASS.light, 1.2, 0.9) +
    rivets +
    (dir === "left"
      ? sidePort(k, "sidenear", m + half * 0.34, 0.95) +
        group(port(k), `translate(${m - half * 0.56} 53) scale(.72 1)`)
      : sidePort(k, "sidel", m - half * 0.78, 0.5) +
        sidePort(k, "sider", m + half * 0.78, 0.5) +
        group(dir === "up" ? inlet : port(k), `translate(${m} 53)`))
  }</g>`;
};
