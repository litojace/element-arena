import { flat, group, line } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { leaf } from "../bloom";

export const INK = "#501520";
/** A pin cut from green bamboo, its joints left on, with the leaves that grew there. */
const culm = (k: Kit) =>
  k.form(
    "M-3.6 -19Q0 -20.6 3.6 -19L3 -5.4L4.2 -4L3 -2.6L3.4 10.4L4.6 11.8L3.4 13.2L3 21Q0 22.4 -3 21L-3.4 13.2L-4.6 11.8L-3.4 10.4L-3 -2.6L-4.2 -4L-3 -5.4Z",
    k.linear(
      "culm",
      [-4, 0, 4, 0],
      [
        [0, "#d6e98a"],
        [0.45, "#9cc255"],
        [1, "#577f2f"],
      ],
    ),
    line("M-4 -4H4M-4.4 11.8H4.4", "#4a6d2a", 1.4) +
      line("M-1.4 -17V-7M-1.4 0V8", "#f4fbcf", 1.1, 0.9),
  );
const slim = { long: 25, wide: 4, base: "#6aa84a", rib: "#d5eda4" };
export const blossom = (k: Kit) =>
  group(culm(k), "rotate(-46)") +
  leaf(40, INK, { ...slim, long: 24 }) +
  leaf(74, INK, slim) +
  leaf(108, INK, { ...slim, base: "#4f8f4a" }) +
  leaf(144, INK, { ...slim, long: 20, base: "#4f8f4a" });
/** On the cloth: three bamboo leaves from one joint, as they hang. */
const blade = (turn: number, color: string) =>
  group(flat("M0 0Q-2 3.4 0 8Q2 3.4 0 0Z", color), `rotate(${turn})`);
export const PRINT = group(
  blade(44, "#d9ecb4") + blade(0, "#f0f7da") + blade(-44, "#d9ecb4"),
  "translate(0 -3.6)",
);
