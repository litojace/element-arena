import { dot, flat, group, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill, fabric } from "../../fabric";
import { sides } from "../../props/tilted-ring";
import type { Kit } from "../../types";
import { INK, JADE, PALE, RED } from "./cloth";

/**
 * The close helmet of the great stone heads, in basalt: a round dome over the
 * skull, a carved band above the brow and a jade spool by each ear. The ears
 * come out at its sides.
 */
const BASALT = fabric("cotton", "#8f8c98", {
  light: "#e6e4ec",
  deep: "#474452",
});
/** Where its lower edge meets the head's sides, and the top of the dome. */
const BRIM = 69,
  TOP = 36;
const FUR = { lit: "#7deab4", deep: "#2aa676", inner: "#c4c2a0" };

const spool = (x: number, y: number, r = 5) =>
  dot(x, y, r + 1.4, r + 1.4, INK) +
  dot(x, y, r, r, JADE.base) +
  dot(x, y, r * 0.42, r * 0.42, JADE.deep) +
  dot(x - r * 0.36, y - r * 0.42, r * 0.25, r * 0.25, "#ffffff");
/** Cut into the stone: a dark groove, lit along its lower edge. */
const carved = (d: string, width = 1.8) =>
  group(line(d, BASALT.light, width, 0.75), "translate(.4 1.2)") +
  line(d, BASALT.deep, width);
/** A jaguar's paw on a raised plate, over the brow. */
const plate = (k: Kit) =>
  k.form(
    "M-9 -8Q0 -11 9 -8Q10.6 0 9 8Q0 10.6 -9 8Q-10.6 0 -9 -8Z",
    clothFill(k, "plate", BASALT, [-9, -9, 9, 9]),
    flat(
      "M-4.6 3.6Q-5 -.4 0 -.6Q5 -.4 4.6 3.6Q3 6.4 0 5.6Q-3 6.4 -4.6 3.6Z",
      RED,
    ) +
      dot(-5, -2.6, 1.7, 2, RED) +
      dot(-1.8, -4.8, 1.7, 2.1, RED) +
      dot(1.8, -4.8, 1.7, 2.1, RED) +
      dot(5, -2.6, 1.7, 2, RED),
  );
/** Its near ear in profile, out through the side of the helmet. */
const nearEar = (k: Kit, x: number, y: number) =>
  k.form(
    `M${x - 11} ${y + 3}Q${x - 13} ${y - 13} ${x} ${y - 13.6}Q${x + 13} ${y - 13} ${x + 11} ${y + 3}Q${x} ${y + 10} ${x - 11} ${y + 3}Z`,
    k.linear(
      "ear",
      [x - 9, y - 12, x + 9, y + 8],
      [
        [0, FUR.lit],
        [1, FUR.deep],
      ],
    ),
    dot(x - 0.6, y - 1.6, 6.6, 6.8, FUR.inner, 0.9),
  );
export const helmet = (k: Kit, dir: RedesignView) => {
  const [a, b] = sides("wombolder", dir, BRIM).map(
      (x, i) => x + (i ? 2.6 : -2.6),
    ),
    m = (a + b) / 2,
    w = (b - a) / 2,
    sag = dir === "left" ? 2 : 3.2;
  /** A line round the dome at height `v`. */
  const round = (v: number) => {
    const t = (BRIM - v) / (BRIM - TOP),
      half = w * Math.sqrt(Math.max(0, 1 - t * t)) + 1;
    return `M${m - half} ${v}Q${m} ${v + sag * 2} ${m + half} ${v}`;
  };
  const dome = `M${a} ${BRIM}C${a + 1} ${TOP + 11} ${m - w * 0.56} ${TOP} ${m} ${TOP}C${m + w * 0.56} ${TOP} ${b + 1} ${TOP + 12} ${b + 0.4} ${BRIM}Q${m} ${BRIM + sag * 2} ${a} ${BRIM}Z`;
  const band = round(BRIM - 4.8);
  const steps = [-0.8, -0.42, 0, 0.42, 0.8]
    .map((s, i) => {
      const x = m + w * s,
        y = BRIM - 4.8 + sag * (1 - s * s);
      return i % 2
        ? line(
            `M${x - 5.4} ${y + 2.2}V${y - 0.4}H${x - 2.2}V${y - 2.6}H${x + 2.2}V${y - 0.4}H${x + 5.4}V${y + 2.2}`,
            PALE,
            1.6,
          )
        : dot(x, y, 2.6, 2.6, PALE) + dot(x, y, 1, 1, RED);
    })
    .join("");
  const pecks = (
    [
      [-0.62, 55],
      [-0.5, 47],
      [-0.2, 41],
      [0.3, 42],
      [0.56, 49],
      [0.7, 56],
    ] as const
  )
    .map(([s, y]) => dot(m + w * s, y, 1.4, 0.9, BASALT.deep, 0.5))
    .join("");
  // The straps cut over the crown, seen from each side.
  const straps =
    dir === "left"
      ? `M${m + 6} ${TOP + 1}Q${m + 10} 48 ${m + 8} ${BRIM - 8}M${m + 14} ${TOP + 3}Q${m + 19} 50 ${m + 17} ${BRIM - 8}`
      : `M${m - 14} ${TOP + 2}Q${m - 18} 48 ${m - 18} ${BRIM - 7}M${m + 14} ${TOP + 2}Q${m + 18} 48 ${m + 18} ${BRIM - 7}`;
  return `<g data-hat="worn">${
    k.form(
      dome,
      k.radial(
        "dome",
        [m - w * 0.36, TOP + 9, w * 1.7],
        [
          [0, "#f1f0f6"],
          [0.32, "#b4b1bd"],
          [0.7, "#7b7886"],
          [1, "#474452"],
        ],
      ),
      pecks +
        carved(straps) +
        carved(round(BRIM - 13)) +
        flat(
          `M${m - w * 0.62} ${TOP + 13}Q${m - w * 0.42} ${TOP + 4} ${m - w * 0.12} ${TOP + 4}Q${m - w * 0.4} ${TOP + 8} ${m - w * 0.62} ${TOP + 13}Z`,
          "#ffffff",
          0.8,
        ) +
        line(band, BASALT.deep, 12.4) +
        line(band, RED, 9.6) +
        line(round(BRIM - 8.6), "#ff8a70", 1.1, 0.8) +
        steps,
    ) +
    (dir === "up"
      ? ""
      : group(
          plate(k),
          dir === "left"
            ? `translate(${m - w * 0.44} 51) rotate(-9) scale(.74 .95)`
            : `translate(${m} 51.6)`,
        ))
  }</g>${
    dir === "left"
      ? nearEar(k, 119, 61) + spool(119, 75.6, 4.6)
      : spool(a - 0.6, BRIM + 1, 4.4) + spool(b + 0.6, BRIM + 1, 4.4)
  }`;
};
