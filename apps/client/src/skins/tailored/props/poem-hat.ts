import {
  dot,
  flat,
  line,
  path,
  smooth,
  type Pt,
} from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import { drape, sewn, type Drape } from "../drape";
import { fading } from "../folds";
import { lit } from "../glow";
import { lotusThread } from "./lotus";
import type { Kit } from "../types";

/**
 * Huế's poem hat (nón bài thơ): sixteen split-bamboo hoops under two layers of
 * ironed palm leaf, with a verse and Trường Tiền bridge cut from paper between
 * them, which glow when the light comes through; a silk strap under the chin.
 * Drawn on the head, in the head's art units: the cone covers the skull down
 * to the brow and its rim reaches past the cheeks.
 */
const LEAF = ["#fffbe6", "#f3dfa8", "#c9964a", "#8a5a24"] as const;
const PAPER = "#9a5a2c";
export interface HatFit {
  /** The cone's point, and its rim: its ends' height and how far it bows down in front. */
  tip: Pt;
  rim: { left: number; right: number; y: number; bow: number };
}
const HOOPS = 15;

/** Trường Tiền: six low arches over a deck, on piers. */
const bridge = (u0: number, u1: number, on: Drape, v: number) => {
  const spans = 5,
    step = (u1 - u0) / spans;
  // Each arch a low bow: a circle's upper part, not a peak.
  const arch = Array.from({ length: spans }, (_, i): string =>
    smooth(
      Array.from({ length: 7 }, (_, j): Pt => {
        const a = (Math.PI * j) / 6,
          { x, y } = on.spot(
            u0 + (i + 0.5 - Math.cos(a) * 0.46) * step,
            v - Math.sin(a) * 4,
          );
        return [x, y];
      }),
      false,
    ),
  ).join("");
  const piers = Array.from({ length: spans + 1 }, (_, i) => {
    const { x, y } = on.spot(u0 + i * step, v);
    return `M${x.toFixed(1)} ${y.toFixed(1)}v3.4`;
  }).join("");
  return (
    line(on.level(v, u0, u1), PAPER, 1.7, 0.85) +
    line(arch, PAPER, 1.2, 0.85) +
    line(piers, PAPER, 1.4, 0.85) +
    line(on.level(v + 4.6, u0 + 0.05, u1 - 0.12), "#4f9bb0", 0.9, 0.7)
  );
};
/** Two lines of brushed verse, too small to read, as on the hat itself. */
const verse = (on: Drape, u: number, v: number) =>
  line(
    [0, 1, 2]
      .map((row) =>
        [0, 1, 2]
          .map((word) =>
            smooth(
              Array.from({ length: 5 }, (_, i): Pt => {
                const { x, y } = on.spot(
                  u + word * 0.13 + i * 0.024 + row * 0.02,
                  v + row * 4 + (i % 2 ? -0.8 : 0.8),
                );
                return [x, y];
              }),
              false,
            ),
          )
          .join(""),
      )
      .join(""),
    PAPER,
    1,
    0.8,
  );

export function poemHat(k: Kit, dir: RedesignView, { tip, rim }: HatFit) {
  const [tx, ty] = tip,
    { left, right, y, bow } = rim;
  const on = drape([
    [ty, tx - 0.6, tx + 0.6, 0],
    [y, left, right, bow],
  ]);
  const p = (points: readonly Pt[]) => smooth(points, false);
  const cone = `M${tx} ${ty - 1.4}Q${tx - 1.6} ${ty - 1.4} ${(tx - 3).toFixed(1)} ${ty + 2.4}L${left} ${y}${p(on.along(y)).replace(/^M/, "L")}L${(tx + 3).toFixed(1)} ${ty + 2.4}Q${tx + 1.6} ${ty - 1.4} ${tx} ${ty - 1.4}Z`;
  const hoops = Array.from({ length: HOOPS }, (_, i) =>
    on.level(ty + ((y - ty) * (i + 1.4)) / (HOOPS + 1)),
  ).join("");
  const ribs = [-0.78, -0.56, -0.34, -0.12, 0.1, 0.32, 0.54, 0.76]
    .map((u) => p(on.down(u, ty + 3, y, 3)))
    .join("");
  const front = dir !== "up";
  const art = front
    ? bridge(
        dir === "left" ? -0.66 : -0.42,
        dir === "left" ? 0.02 : 0.26,
        on,
        y - 11.6,
      ) +
      verse(on, dir === "left" ? 0.18 : 0.4, y - 17) +
      sewn(
        lotusThread("#e88aa4", PAPER),
        on.spot(dir === "left" ? -0.4 : -0.12, y - 26),
        0.62,
      )
    : sewn(lotusThread("#e88aa4", PAPER), on.spot(0, y - 17), 1.05);
  return (
    k.form(
      cone,
      k.linear(
        "leaf",
        [left, y - 10, right, y],
        [
          [0, LEAF[1]],
          [0.24, LEAF[0]],
          [0.5, LEAF[1]],
          [0.84, LEAF[2]],
          [1, LEAF[1]],
        ],
      ),
      line(ribs, LEAF[2], 1, 0.5) +
        line(hoops, LEAF[3], 1, 0.34) +
        lit(art, "#ffe9b0") +
        fading(k, "glow", on.along(y - 3), -20, "#ffffff", 0.3, true) +
        // The rim: a stouter hoop, laced on with clear thread.
        line(on.level(y - 0.4), LEAF[3], 5.6, 0.75) +
        line(on.level(y - 0.8), "#e6b765", 3.4) +
        line(on.level(y - 1.6), "#fff3c4", 1, 0.9) +
        `<path d="${on.level(y - 0.8)}" fill="none" stroke="${LEAF[3]}" stroke-width="3.2" stroke-dasharray="0.9 3.4"/>`,
    ) +
    path(
      `M${tx - 3.4} ${ty + 3}Q${tx} ${ty - 5} ${tx + 3.4} ${ty + 3}Q${tx} ${ty + 5} ${tx - 3.4} ${ty + 3}Z`,
      "#8b4aa8",
      ' stroke-width="1.4"',
    ) +
    dot(tx - 0.8, ty - 0.4, 0.9, 1.2, "#e3c1f2", 0.9)
  );
}

/** The hat's shade on the brow: deepest under the rim, thinning out at the temples. */
export const hatShade = (k: Kit, { rim }: HatFit, color: string) => {
  const middle = (rim.left + rim.right) / 2,
    [l, r] = [rim.left + 13, rim.right - 13],
    foot = rim.y + rim.bow + 11;
  return flat(
    `M${l} ${rim.y}Q${middle} ${rim.y + rim.bow} ${r} ${rim.y}Q${r - 14} ${foot} ${middle} ${foot}Q${l + 14} ${foot} ${l} ${rim.y}Z`,
    k.linear(
      "brow",
      [0, rim.y + 2, 0, foot],
      [
        [0, color, 0.55],
        [1, color, 0],
      ],
    ),
  );
};

/** A silk strap: a flat ribbon along the points, lit on its upper edge. */
export const strap = (points: readonly Pt[], ink: string, width = 3) =>
  line(smooth(points, false), ink, width + 2.4) +
  line(smooth(points, false), "#9a57b8", width) +
  line(
    smooth(
      points.map(([x, y]): Pt => [x - width * 0.2, y - width * 0.2]),
      false,
    ),
    "#e0b8f0",
    width * 0.3,
    0.85,
  );
