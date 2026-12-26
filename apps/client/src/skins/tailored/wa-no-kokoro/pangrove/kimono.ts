import { flat, group, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { drape, type Drape } from "../../drape";
import { paintedSakura } from "../../props/sakura";
import type { Kit } from "../../types";
import type { Side } from "../haori";
import { kimono } from "../kimono";
import { bunko } from "../obi";
import { INK, LEAF, PETAL, RED, SHADE } from "./cloth";

/**
 * A spring kimono: pale pink that deepens toward the hem, where the blossoms
 * have fallen thickest.
 */
const CUT: Record<Side, string> = {
  front:
    "M85 106Q78 111 75 120Q72 133 72 147L67.4 164.6Q84 170 100 170Q116 170 132.6 164.6L128 147Q128 133 125 120Q122 111 115 106Z",
  side: "M88 106Q81 111 78 120Q74.8 133 74.8 147L70.4 164.6Q86 170 101 170Q117 170 132.6 164.6L127.6 147Q127.4 133 122.6 120Q119.4 111 112 106Z",
};
const ROUND: Record<Side, Drape> = {
  front: drape([
    [108, 80, 120, 4],
    [120, 75, 125, 5],
    [147, 72, 128, 6],
    [165, 67.4, 132.6, 5.4],
  ]),
  side: drape([
    [108, 84, 116, 4],
    [120, 78, 122.6, 5],
    [147, 74.8, 127.6, 6],
    [165, 70.4, 132.6, 5.4],
  ]),
};
const deeper = (k: Kit) =>
  flat(
    "M20 140H180V180H20Z",
    k.linear(
      "deeper",
      [0, 144, 0, 170],
      [
        [0, "#f7a3bd", 0],
        [0.5, "#f490b0", 0.7],
        [1, "#e26a94", 1],
      ],
    ),
  );
type Fallen = readonly [u: number, v: number, size: number, turn: number];
/** How far round, how far down, how big. */
const FALLEN: Record<RedesignView, readonly Fallen[]> = {
  down: [
    [-0.66, 124, 0.34, 10],
    [0.62, 122, 0.38, 40],
    [-0.74, 154, 0.4, 24],
    [0.06, 154, 0.36, 50],
    [0.44, 159, 0.52, 8],
    [0.78, 151, 0.31, 30],
    [-0.12, 163, 0.29, 12],
  ],
  left: [
    [-0.4, 124, 0.34, 10],
    [0.6, 123, 0.36, 40],
    [-0.5, 156, 0.38, 24],
    [0.12, 154, 0.36, 50],
    [0.46, 159, 0.49, 8],
    [0.8, 151, 0.31, 30],
  ],
  up: [
    [-0.7, 124, 0.38, 10],
    [0.7, 122, 0.34, 40],
    [-0.52, 159, 0.49, 24],
    [0.2, 158, 0.38, 50],
    [0.7, 156, 0.45, 8],
  ],
};
const blossoms = (on: Drape, dir: RedesignView) =>
  FALLEN[dir]
    .map(([u, v, size, turn], i) =>
      paintedSakura(
        on.spot(u, v),
        size,
        turn,
        i % 3 === 1
          ? { petal: "#e8608f", heart: "#ffe08a" }
          : { petal: "#ffffff", heart: "#ee6f9c" },
      ),
    )
    .join("");
export const robe = kimono({
  cloth: PETAL,
  cut: CUT,
  on: ROUND,
  waist: 144,
  foot: 166,
  lining: RED.base,
  neck: "#ffffff",
  ink: INK,
  shade: SHADE,
  collar: {
    cloth: LEAF,
    worked: (lineAt) => line(lineAt(0.42), RED.base, 1.3),
  },
  obi: {
    cloth: LEAF,
    cord: [RED.base, RED.light, INK],
    ink: INK,
    from: 130.6,
    to: 143.8,
    woven: (on) => line(on.level(133.4) + on.level(142.6), LEAF.light, 1, 0.7),
  },
  dyed: (k, on, dir) => deeper(k) + blossoms(on, dir),
  edged: (on) => line(on.level(165), RED.base, 2.2),
});
/** Tied over the leaves on its back. */
export const bow = (dir: "left" | "up") => (k: Kit) =>
  group(
    bunko(k, {
      cloth: LEAF,
      lining: RED.base,
      at: [0, 0],
      wide: dir === "left" ? 0.5 : 0.8,
    }),
    dir === "left"
      ? "translate(127 135) scale(.7)"
      : "translate(100 136) scale(.78)",
  );
