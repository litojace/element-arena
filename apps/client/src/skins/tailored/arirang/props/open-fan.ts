import {
  flat,
  group,
  line,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { plumBlossom, plumBud, twig } from "./plum";

/**
 * A folding fan (hapjukseon), open: the singer's only prop, by turns a letter,
 * an oar or a door. Bamboo ribs carry a pleated leaf of mulberry paper with a
 * branch of plum blossom painted across it.
 */
const PAPER = { lit: "#fffdf4", base: "#f7edd2", deep: "#c4a876" },
  BAMBOO = { lit: "#f1c987", base: "#b87838", deep: "#5e3315" },
  BLOSSOM = { petal: "#e5476a", lit: "#ffb3c2", heart: "#ffe08a" },
  BRANCH = "#5a3527";
const OPEN = 64,
  FOLDS = 14;
export interface OpenFan {
  /** Where its ribs meet, how far they reach, and how it leans. */
  foot: Pt;
  reach: number;
  lean: number;
  ink: string;
  /** Seen from its back: no painting, the ribs over the paper. */
  back?: boolean;
}
export function openFan(k: Kit, { foot, reach, lean, ink, back }: OpenFan) {
  const at = (turn: number, r: number) => {
    const a = (turn * Math.PI) / 180;
    return `${(Math.sin(a) * r * reach).toFixed(1)} ${(-Math.cos(a) * r * reach).toFixed(1)}`;
  };
  const turns = Array.from(
    { length: FOLDS + 1 },
    (_, i) => -OPEN + (i * 2 * OPEN) / FOLDS,
  );
  const inner = (reach * 0.4).toFixed(1);
  // Its edge steps a little at each fold.
  const edge = turns
    .map((t, i) => `${i ? "L" : "M"}${at(t, i % 2 ? 0.965 : 1)}`)
    .join("");
  const leaf = `${edge}L${at(OPEN, 0.4)}A${inner} ${inner} 0 0 0 ${at(-OPEN, 0.4)}Z`;
  const ribs = (from: number, to: number) =>
    turns
      .filter((_, i) => i % 2 === 0)
      .map((t) => `M${at(t, from)}L${at(t, to)}`)
      .join("");
  const pleats = turns
    .slice(0, -1)
    .filter((_, i) => i % 2)
    .map(
      (t) =>
        `M${at(t, 0.4)}L${at(t, 0.97)}L${at(t + (2 * OPEN) / FOLDS, 1)}L${at(t + (2 * OPEN) / FOLDS, 0.4)}Z`,
    )
    .join("");
  const spot = (turn: number, r: number): Pt => {
    const a = (turn * Math.PI) / 180;
    return [Math.sin(a) * r * reach, -Math.cos(a) * r * reach];
  };
  const painted =
    twig(
      `M${at(-58, 0.5)}Q${at(-34, 0.74)} ${at(-8, 0.68)}T${at(38, 0.84)}`,
      1.9,
      BRANCH,
    ) +
    twig(
      `M${at(-30, 0.69)}L${at(-22, 0.9)}M${at(8, 0.7)}L${at(26, 0.56)}`,
      1.2,
      BRANCH,
    ) +
    plumBlossom(spot(-38, 0.74), 4.6, BLOSSOM) +
    plumBlossom(spot(2, 0.77), 5.2, BLOSSOM, 20) +
    plumBlossom(spot(33, 0.68), 4.4, BLOSSOM, 44) +
    plumBud(spot(-20, 0.89), 1.7, BLOSSOM) +
    plumBud(spot(46, 0.85), 1.9, BLOSSOM) +
    plumBud(spot(27, 0.53), 1.5, BLOSSOM);
  const guard = (turn: number) => {
    const d = `M${at(turn, -0.05)}L${at(turn, 0.98)}`;
    return (
      line(d, ink, 4.6) +
      line(d, BAMBOO.base, 2.6) +
      line(d, BAMBOO.lit, 0.8, 0.8)
    );
  };
  return group(
    line(ribs(0, 0.42), ink, 3.2) +
      line(ribs(0, 0.42), BAMBOO.base, 1.7) +
      k.form(
        leaf,
        k.linear(
          "leaf",
          [0, -reach, 0, -reach * 0.35],
          [
            [0, PAPER.lit],
            [0.6, PAPER.base],
            [1, PAPER.deep],
          ],
        ),
        flat(pleats, PAPER.deep, 0.3) +
          (back ? line(ribs(0.4, 0.96), BAMBOO.base, 1.1, 0.8) : painted) +
          line(edge, "#d9a63c", 2.4, 0.9),
      ) +
      guard(-OPEN) +
      guard(OPEN) +
      path(
        "M-2.6 0A2.6 2.6 0 1 0 2.6 0A2.6 2.6 0 1 0 -2.6 0Z",
        "#f3cf6a",
        ' stroke-width="1.3"',
      ),
    `translate(${foot.join(" ")}) rotate(${lean})`,
  );
}
