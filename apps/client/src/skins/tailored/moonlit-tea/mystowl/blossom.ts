import { dot, group, line, path } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { bloom, printedBloom } from "../bloom";

export const INK = "#611834";
/** Plum blossom: five petals as round as coins, long stamens, on a bare twig. */
const PETAL = "M0 1Q-7 -2 -7 -8.4Q-6.4 -14 0 -14.2Q6.4 -14 7 -8.4Q7 -2 0 1Z";
const TWIG = "M-14 -15Q-4 -6 5 6T15 21M7 9Q15 7 20 -2";
const STAMENS = Array.from({ length: 7 }, (_, i) => {
  const a = (i / 7) * Math.PI * 2;
  return [+(Math.cos(a) * 5.6).toFixed(1), +(Math.sin(a) * 5.6).toFixed(1)];
});
const bud = path(
  "M0 4Q-5 2 -4.4 -2Q-3 -5.6 0 -5.6Q3 -5.6 4.4 -2Q5 2 0 4Z",
  "#e8557d",
  ` stroke="${INK}" stroke-width="1.6"`,
);
export const blossom = (k: Kit) =>
  line(TWIG, INK, 5) +
  line(TWIG, "#7a4636", 2.8) +
  line(TWIG, "#b9785a", 0.9, 0.8) +
  group(bud, "translate(20.6 -5) rotate(20)") +
  group(bud, "translate(14.6 21) rotate(150) scale(.86)") +
  bloom(k, "plum", {
    petal: PETAL,
    count: 5,
    reach: 14.4,
    colors: ["#c22a5a", "#fbd3dd", "#fff3f3"],
    ink: INK,
  }) +
  line(STAMENS.map(([x, y]) => `M0 0L${x} ${y}`).join(""), "#c22a5a", 1) +
  STAMENS.map(([x, y]) => dot(x, y, 1.3, 1.3, "#ffd23c")).join("") +
  dot(0, 0, 1.8, 1.8, "#8f1238");
/** On the cloth: one round blossom, its heart dark. */
export const PRINT =
  group(printedBloom(PETAL, 5, "#f7bccb"), "scale(.29)") +
  dot(0, 0, 1.2, 1.2, "#a63a62");
