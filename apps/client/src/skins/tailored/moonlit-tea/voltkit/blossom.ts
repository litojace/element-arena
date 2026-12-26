import { dot, flat, group, line } from "../../../../champion-redesign/kit";
import { yuzu } from "../../props/yuzu";
import type { Kit } from "../../types";
import { bloom, leaf } from "../bloom";
import { stick } from "../hairpin";

export const INK = "#6e1b32";
/** Yuzu blossom: five thick waxy petals, a tuft of yellow stamens. */
const PETAL =
  "M0 1Q-6.6 -3 -5 -10.4Q-3 -14.4 0 -14.6Q3 -14.4 5 -10.4Q6.6 -3 0 1Z";
/** The blossom, and the first small yuzu under it. */
export const blossom = (k: Kit) =>
  stick(INK) +
  leaf(62, INK, { long: 18 }) +
  leaf(-64, INK, { long: 15 }) +
  yuzu(k, "pinyuzu", { at: [8.6, 10.6], size: 0.74, ink: INK }) +
  bloom(k, "yuzuflower", {
    petal: PETAL,
    count: 5,
    reach: 15,
    colors: ["#f6e6a8", "#ffffff", "#fff8ee"],
    ink: INK,
    vein: "#e6d3b4",
  }) +
  line("M0 0L0 -5M0 0L4.6 -2M0 0L3 4M0 0L-3 4M0 0L-4.6 -2", "#f3a712", 1.2) +
  [
    [0, -5],
    [4.6, -2],
    [3, 4],
    [-3, 4],
    [-4.6, -2],
  ]
    .map(([x, y]) => dot(x, y, 1.4, 1.4, "#ffd23c"))
    .join("");
/** On the cloth: a small yuzu with its leaf. */
export const PRINT =
  dot(0, 1, 3.5, 3.2, "#f6cf52") +
  dot(-1.1, 0, 1, 0.8, "#fff1b0") +
  group(flat("M0 0Q0 -4 5 -4.6Q4.6 -0.6 0 0Z", "#a8cf9a"), "translate(0.4 -2)");
