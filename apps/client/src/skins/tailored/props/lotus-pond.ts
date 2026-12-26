import {
  dot,
  flat,
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../champion-redesign/kit";
import { lit } from "../glow";
import type { Kit } from "../types";

/**
 * From a lotus pond in Đồng Tháp: a leaf turned over and worn as a hat, so its
 * pale ribbed side is out and the stub of its stem stands on top; and a pink
 * lotus on its long stem.
 */
const LEAF = {
  lit: "#b6e58a",
  base: "#5cab55",
  deep: "#256b41",
  rib: "#dff5b4",
};
export interface LeafHat {
  /** Where the stem was cut. */
  crown: Pt;
  /** Its edge round the top, from the left tip to the right one. */
  back: readonly Pt[];
  /** Its frilled edge over the brow, from the right tip to the left one. */
  brim: readonly Pt[];
}
export function leafHat(k: Kit, { crown, back, brim }: LeafHat) {
  const [cx, cy] = crown;
  const shape = `${smooth(back, false)}${smooth(brim, false).replace("M", "L")}Z`;
  const ribs = brim.slice(1, -1).map(([x, y], i) => {
    const mx = cx + (x - cx) * 0.62,
      my = cy + (y - cy) * 0.42;
    // Every rib forks before it reaches the edge.
    const fork =
      i % 2
        ? ""
        : `M${mx.toFixed(1)} ${my.toFixed(1)}L${(x + (x < cx ? -7 : 7)).toFixed(1)} ${(y - 3).toFixed(1)}`;
    return `M${cx} ${cy}Q${mx.toFixed(1)} ${my.toFixed(1)} ${x} ${y}${fork}`;
  });
  const frill = smooth(brim, false);
  return (
    k.form(
      shape,
      k.radial(
        "senhat",
        [cx - 10, cy + 2, 74],
        [
          [0, LEAF.lit],
          [0.45, LEAF.base],
          [1, LEAF.deep],
        ],
      ),
      line(ribs.join(""), LEAF.deep, 2.6, 0.45) +
        line(ribs.join(""), LEAF.rib, 1.2, 0.9) +
        line(frill, LEAF.deep, 7, 0.45) +
        line(frill, LEAF.rib, 2.6, 0.55),
    ) +
    // The stub of its stem, pale where it was cut.
    line(
      `M${cx} ${cy + 1}Q${cx - 1} ${cy - 7} ${cx + 3} ${cy - 13}`,
      "#14402a",
      7,
    ) +
    line(
      `M${cx} ${cy + 1}Q${cx - 1} ${cy - 7} ${cx + 3} ${cy - 13}`,
      "#6dba5c",
      4,
    ) +
    dot(cx + 3, cy - 13.4, 2.6, 1.8, "#e8f7c8")
  );
}

const PETAL = {
  tip: "#ff5f97",
  base: "#ffa9c6",
  heart: "#fff0ea",
  ink: "#8f1f4e",
};
/** An opening lotus: its root at the origin, its petals up. */
const flower = (k: Kit) => {
  const petal = (lean: number, long: number, wide: number) =>
    group(
      path(
        `M0 0C${-wide} ${-long * 0.2} ${-wide} ${-long * 0.7} 0 ${-long}C${wide} ${-long * 0.7} ${wide} ${-long * 0.2} 0 0Z`,
        k.linear(
          "senpetal",
          [0, 0, 0, -27],
          [
            [0, PETAL.heart],
            [0.5, PETAL.base],
            [1, PETAL.tip],
          ],
        ),
        ` stroke="${PETAL.ink}" stroke-width="1.6"`,
      ) + line(`M0 ${-long * 0.2}V${-long * 0.76}`, PETAL.ink, 0.9, 0.3),
      `rotate(${lean})`,
    );
  return (
    petal(-62, 20, 6.6) +
    petal(62, 20, 6.6) +
    petal(-34, 25, 8) +
    petal(34, 25, 8) +
    lit(petal(0, 27, 9.4), "#ffb3cf", "pulse") +
    petal(-84, 15, 5) +
    petal(84, 15, 5) +
    flat("M-5 0Q0 -4 5 0Q0 4 -5 0Z", "#5cab55")
  );
};
/**
 * A picked lotus. Its stem ends just under the paw in a clean, pale cut:
 * nothing trails by the feet (docs/hon-viet-references.md, Cindrake).
 */
export function lotusStem(k: Kit, foot: Pt, tip: Pt, size: number) {
  const turn = (Math.atan2(tip[0] - foot[0], foot[1] - tip[1]) * 180) / Math.PI,
    stem = `M${foot.join(" ")}Q${foot[0] + (tip[0] - foot[0]) * 0.36} ${foot[1] + (tip[1] - foot[1]) * 0.6} ${tip.join(" ")}`;
  return (
    line(stem, "#14402a", 5.4) +
    line(stem, "#6dba5c", 3) +
    dot(foot[0], foot[1], 3.1, 2.4, "#14402a") +
    dot(foot[0], foot[1], 1.9, 1.3, "#e6f3c4") +
    group(
      flower(k),
      `translate(${tip.join(" ")}) rotate(${(turn * 0.5).toFixed(1)}) scale(${size})`,
    )
  );
}
