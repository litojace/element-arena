import { dot, flat, line } from "../../../../champion-redesign/kit";
import { edgeGlow } from "../../starlight-idol/props/soft-glow";
import type { Kit } from "../../types";
import { INK, STONE, stoneFill } from "./stone";

const IRON = "#4a4f5e";
/** Broad at the shoulders, drawn in to a blunt foot, round (0, 0). */
const cut = (r: number) =>
  `M${-r} ${-r * 0.86}Q0 ${-r * 1.24} ${r} ${-r * 0.86}Q${r * 1.12} ${r * 0.42} 0 ${r * 1.36}Q${-r * 1.12} ${r * 0.42} ${-r} ${-r * 0.86}Z`;
const R = 18;
const CRACK = "M-6 -17L-0.6 -8L-4 -1L3 5L0.6 12L2.4 18M3 5L9 2.4";
export const face = (k: Kit) =>
  k.form(cut(R), IRON, line(cut(R - 1.6), "#aab2c6", 1.3, 0.8)) +
  k.form(
    cut(R - 4),
    stoneFill(k, "slab", [-13, -16, 12, 18]),
    flat("M4 -20L0 -4L6 8L2 26L20 20V-20Z", STONE.deep, 0.32) +
      `<g opacity=".7">${edgeGlow(CRACK, "#ff8a2e")}</g>` +
      line(CRACK, "#6a2410", 4) +
      line(CRACK, "#ff8a2e", 2.6) +
      line(CRACK, "#fff0a8", 1),
  );
/** What its keeper sees: iron-bound boards, and the bar the paw is closed on. */
export const inside = (k: Kit) =>
  k.form(cut(R), IRON, "") +
  k.form(cut(R - 4), "#6b4a34", line("M-7 -20V22M7 -20V22", "#3a261a", 1.4)) +
  line("M0 -13V13", INK, 7.4) +
  line("M0 -13V13", "#b98a5c", 4.6) +
  [-13, 13]
    .map((y) => dot(0, y, 2.6, 2.6, INK) + dot(0, y, 1.6, 1.6, "#aab2c6"))
    .join("");
