import { dot, group } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { bloom, leaf, printedBloom } from "../bloom";
import { stick } from "../hairpin";

export const INK = "#5f183c";
/** Jasmine: six slim white petals that come to a point. */
const PETAL = "M0 1Q-5 -4 -3.8 -9.4Q-2.4 -13 0 -15Q2.4 -13 3.8 -9.4Q5 -4 0 1Z";
const star = (k: Kit, turn: number) =>
  bloom(k, "jasmine", {
    petal: PETAL,
    count: 6,
    reach: 15,
    colors: ["#dfe9a8", "#ffffff", "#fffaf2"],
    ink: INK,
    turn,
  }) +
  dot(0, 0, 2.6, 2.6, "#f4c542") +
  dot(-0.7, -0.7, 0.9, 0.9, "#fff3bf");
/** A cluster of three, the largest nearest the face. */
export const blossom = (k: Kit) =>
  stick(INK) +
  leaf(118, INK, { long: 22 }) +
  leaf(-20, INK, { long: 23 }) +
  leaf(-112, INK, { long: 18 }) +
  group(star(k, 20), "translate(12 -9) scale(.66)") +
  group(star(k, 8), "translate(8 11) scale(.6)") +
  group(star(k, 0), "translate(-3 0) scale(.96)");
export const PRINT =
  group(printedBloom(PETAL, 6, "#fbfff2"), "scale(.3)") +
  dot(0, 0, 1, 1, "#e8c64e");
