import { mix } from "../fx-timing";
import {
  disc,
  solidShape,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";
import { dot, upright } from "./void-stone";
import type { VoidTone } from "./void-tone";

/** How long the sword is, tip to pommel. */
const LONG = 104;

type Place = (u: number, v: number) => Pt;
/** A sword's own space: its tip at `tip`, `turn` from upright, `v` up it. */
export const swordAt =
  (s: Stage, tip: Pt, turn: number): Place =>
  (u, v) =>
    s.at({
      x: tip.x + u * Math.cos(turn) + v * Math.sin(turn),
      y: tip.y + u * Math.sin(turn) - v * Math.cos(turn),
    });

type Half = [number, number][];
/** The guard, by the knight's own crest: half of it, mirrored. */
function guard(kind: VoidTone["crest"]): Half {
  switch (kind) {
    case "flames":
      return [
        [0, 62],
        [10, 60],
        [17, 64],
        [23, 60],
        [29, 70],
        [21, 69],
        [24, 80],
        [15, 72],
        [12, 78],
        [8, 71],
        [0, 72],
      ];
    case "fins":
      return [
        [0, 61],
        [12, 58],
        [25, 49],
        [21, 60],
        [29, 62],
        [20, 67],
        [23, 75],
        [11, 71],
        [0, 72],
      ];
    case "bolts":
      return [
        [0, 61],
        [13, 63],
        [11, 57],
        [25, 62],
        [22, 56],
        [32, 66],
        [18, 68],
        [20, 74],
        [8, 71],
        [0, 72],
      ];
    case "ice":
    case "crystals":
      return [
        [0, 60],
        [9, 57],
        [15, 62],
        [24, 54],
        [27, 66],
        [20, 68],
        [22, 78],
        [12, 71],
        [0, 73],
      ];
    case "eclipse":
      return [
        [0, 61],
        [10, 57],
        [19, 58],
        [26, 65],
        [28, 76],
        [22, 68],
        [12, 66],
        [0, 72],
      ];
    case "iron":
      return [
        [0, 58],
        [24, 58],
        [28, 62],
        [28, 70],
        [24, 74],
        [0, 74],
      ];
    default:
      return [
        [0, 52],
        [6, 55],
        [14, 52],
        [24, 60],
        [31, 76],
        [20, 68],
        [9, 71],
        [0, 72],
      ];
  }
}

/** The greatsword: a broad black blade, its runes lit `lit` of the way up. */
export function sword(
  g: G,
  s: Stage,
  at: Place,
  tone: VoidTone,
  lit: number,
  t: number,
  plain: boolean,
) {
  const { metal } = tone,
    line = 1.7 * s.u,
    pts = (l: Half) => l.map(([u, v]) => at(u, v)),
    both = (l: Half) =>
      pts([...l, ...[...l].reverse().map(([u, v]): Half[number] => [-u, v])]);
  // A breath of its light, so black steel reads on a dark floor.
  g.lineStyle(7 * s.u, tone.rune, 0.32).strokePoints(
    both([
      [0, 0],
      [10, 14],
      [9, 58],
    ]),
    true,
    true,
  );
  // The blade.
  solidShape(
    g,
    both([
      [0, 0],
      [10, 14],
      [8, 30],
      [9, 62],
    ]),
    metal.base,
    metal.ink,
    line,
  );
  g.fillStyle(metal.lit).fillPoints(
    pts([
      [0, 2],
      [-9.4, 14],
      [-7.4, 30],
      [-8.4, 62],
      [-4, 62],
      [-3.4, 16],
    ]),
    true,
  );
  g.fillStyle(metal.shade).fillPoints(
    pts([
      [0, 2],
      [9.4, 14],
      [7.4, 30],
      [8.4, 62],
      [4, 62],
      [3.4, 16],
    ]),
    true,
  );
  // The fuller, a channel of light with the runes in it.
  const up = mix(12, 60, lit);
  g.fillStyle(metal.ink).fillPoints(
    pts([
      [0, 9],
      [-3, 15],
      [-3, 62],
      [3, 62],
      [3, 15],
    ]),
    true,
  );
  if (lit > 0.02) {
    g.fillStyle(tone.rune).fillPoints(
      pts([
        [0, 11],
        [-2, 15],
        [-2, up],
        [2, up],
        [2, 15],
      ]),
      true,
    );
    g.fillStyle(tone.hot).fillPoints(
      pts([
        [0, 14],
        [-0.8, 17],
        [-0.8, up - 1],
        [0.8, up - 1],
        [0.8, 17],
      ]),
      true,
    );
    if (!plain)
      for (const [i, v] of [21, 31, 41, 51].entries())
        if (up > v)
          for (const k of [-1, 1])
            // A bar and a dot by turns, clear of the channel between them.
            g.lineStyle(1.6 * s.u, tone.hot, 0.95).strokePoints(
              pts(i % 2 ? dot(k * 5.6, v + 2.5) : upright(k * 5.6, v + 2.5, 3)),
            );
  }
  // Guard, grip, pommel.
  const half = guard(tone.crest);
  solidShape(g, both(half), metal.base, metal.ink, line);
  g.fillStyle(metal.lit, 0.9).fillPoints(
    pts(half.map(([u, v]) => [-u * 0.86, v * 0.4 + 42])),
    true,
  );
  g.lineStyle(1.1 * s.u, tone.rune, 0.9).strokePoints(
    both(half.slice(1, -1).map(([u, v]) => [u * 0.96, v])),
    true,
    true,
  );
  solidShape(
    g,
    both([
      [2.8, 72],
      [2.4, 92],
    ]),
    metal.shade,
    metal.ink,
    line,
  );
  if (!plain)
    for (const v of [75, 80, 85, 90])
      g.lineStyle(1.3 * s.u, tone.rune, 0.85).strokePoints(
        pts([
          [-2.6, v - 1.4],
          [2.6, v + 1.4],
        ]),
      );
  solidShape(
    g,
    pts([
      [0, 90],
      [6, 97],
      [0, LONG],
      [-6, 97],
    ]),
    tone.rune,
    metal.ink,
    line,
  );
  g.fillStyle(tone.hot).fillPoints(
    pts([
      [0, 93],
      [-4, 97],
      [0, 101],
    ]),
    true,
  );
  // The stone in the guard.
  const c = at(0, 67);
  disc(g.fillStyle(metal.ink), c.x, c.y, 6.4 * s.u);
  disc(g.fillStyle(tone.rune), c.x, c.y, 5 * s.u);
  disc(
    g.fillStyle(tone.hot),
    c.x - 1.2 * s.u,
    c.y - 1.4 * s.u,
    (2.2 + 0.5 * Math.sin(t * 7)) * s.u,
  );
}
