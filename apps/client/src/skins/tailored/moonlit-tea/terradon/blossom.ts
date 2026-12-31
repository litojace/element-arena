import { dot, flat, group, line } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { bloom, leaf } from "../bloom";
import { stick } from "../hairpin";

export const INK = "#4e1425";
/** The tea plant's own flower: cupped white petals round a thick gold tuft. */
const PETAL =
  "M0 1Q-8.4 -2 -8.4 -8.6Q-7.4 -14.6 -1.6 -14.4Q0 -12.8 2 -14.2Q8 -14 8.4 -8.6Q8.4 -2 0 1Z";
const TUFT = Array.from({ length: 12 }, (_, i) => {
  const a = (i / 12) * Math.PI * 2,
    r = i % 2 ? 6 : 3.8;
  return [+(Math.cos(a) * r).toFixed(1), +(Math.sin(a) * r).toFixed(1)];
});
export const blossom = (k: Kit) =>
  stick(INK, "#6b4a2c") +
  leaf(74, INK, { long: 23, wide: 6, base: "#4f8f4a" }) +
  leaf(126, INK, { long: 20, wide: 5.4, base: "#7fb24f" }) +
  leaf(-84, INK, { long: 18, wide: 5.4, base: "#4f8f4a" }) +
  bloom(k, "teaflower", {
    petal: PETAL,
    count: 5,
    reach: 14.6,
    colors: ["#dfe6b4", "#ffffff", "#fff7ea"],
    ink: INK,
  }) +
  dot(0, 0, 6.6, 6.6, "#e59a17") +
  TUFT.map(([x, y]) => dot(x, y, 1.5, 1.5, "#ffd84a")).join("") +
  dot(-0.8, -0.8, 1.6, 1.6, "#fff0a6");
/** On the cloth: two leaves and a bud, the part that is picked. */
export const PRINT =
  line("M0 5V-1", "#e8f3cf", 1.1) +
  flat("M0 1.4Q-5.4 0.6 -5.6 -4.6Q-0.8 -3.8 0 1.4Z", "#e8f3cf") +
  flat("M0 1.4Q5.4 0.6 5.6 -4.6Q0.8 -3.8 0 1.4Z", "#cfe3a8") +
  group(flat("M0 0Q-1.8 -3 0 -6.4Q1.8 -3 0 0Z", "#f6fbe6"), "translate(0 -.6)");
