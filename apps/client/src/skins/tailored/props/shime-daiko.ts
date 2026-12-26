import { flat, line, path, type Pt } from "../../../champion-redesign/kit";
import type { Kit } from "../types";

/**
 * A shime-daiko: a small high drum. Two skins, each sewn on an iron ring wider
 * than the wooden body, are pulled together by a red rope that runs up and
 * down between them and is drawn in tight round its waist.
 */
const HIDE = { lit: "#fffaf0", base: "#f3dfbd", deep: "#b98d5c" },
  LACQUER = { lit: "#7b4a3a", base: "#3a1d1c", deep: "#1a0b10" },
  ROPE = { lit: "#ffb08a", base: "#e0402c", deep: "#7c1420" };
export interface Drum {
  /** The middle of the skin that is played. */
  at: Pt;
  /** Half the width of a skin, and half how deep it looks from above. */
  wide: number;
  deep: number;
  tall: number;
}
const n = (v: number) => +v.toFixed(1);
const oval = (x: number, y: number, rx: number, ry: number) =>
  `M${n(x - rx)} ${n(y)}A${n(rx)} ${n(ry)} 0 1 0 ${n(x + rx)} ${n(y)}A${n(rx)} ${n(ry)} 0 1 0 ${n(x - rx)} ${n(y)}Z`;
/** The near edge of a ring, from its left end to its right one. */
const nearEdge = (x: number, y: number, rx: number, ry: number) =>
  `M${n(x - rx)} ${n(y)}A${n(rx)} ${n(ry)} 0 0 0 ${n(x + rx)} ${n(y)}`;

export function shimeDaiko(
  k: Kit,
  ink: string,
  { at: [x, y], wide, deep, tall }: Drum,
) {
  const foot = y + tall,
    waist = wide * 0.8;
  /** Where the near edge of a skin is, `u` of the way across it. */
  const edgeAt = (u: number, level: number): Pt => [
    n(x + wide * u),
    n(level + deep * Math.sqrt(1 - u * u)),
  ];
  const body = `M${n(x - waist)} ${y}V${n(foot)}A${n(waist)} ${n(deep * 0.8)} 0 0 0 ${n(x + waist)} ${n(foot)}V${y}Z`;
  const ups = [-0.96, -0.72, -0.44, -0.15, 0.15, 0.44, 0.72, 0.96];
  const lacing = ups
    .slice(0, -1)
    .map((u, i) => {
      const [ax, ay] = edgeAt(u, i % 2 ? foot : y + 1),
        [bx, by] = edgeAt(ups[i + 1], i % 2 ? y + 1 : foot);
      return `M${ax} ${ay}L${bx} ${by}`;
    })
    .join("");
  const cinch = nearEdge(x, y + tall * 0.5, waist + 1.6, deep * 0.9);
  const ring = (level: number, name: string) =>
    k.form(
      oval(x, level, wide, deep),
      k.linear(
        name,
        [n(x - wide), 0, n(x + wide), 0],
        [
          [0, HIDE.base],
          [0.3, HIDE.lit],
          [0.7, HIDE.base],
          [1, HIDE.deep],
        ],
      ),
      "",
    );
  return (
    // The other skin's rim, below.
    ring(foot, "skin2") +
    k.form(
      body,
      k.linear(
        "lacquer",
        [n(x - waist), 0, n(x + waist), 0],
        [
          [0, LACQUER.base],
          [0.26, LACQUER.lit],
          [0.5, LACQUER.base],
          [1, LACQUER.deep],
        ],
      ),
      "",
    ) +
    line(nearEdge(x, foot, wide - 0.4, deep), ink, 4.4) +
    line(nearEdge(x, foot, wide - 0.4, deep), HIDE.base, 2.2) +
    line(lacing, ink, 3.6) +
    line(lacing, ROPE.base, 2) +
    line(cinch, ink, 5.6) +
    line(cinch, ROPE.base, 3.6) +
    line(cinch, ROPE.lit, 1, 0.8) +
    ring(y, "skin1") +
    // The seam round the skin, and the patch in its middle that is struck.
    path(
      oval(x, y, wide * 0.8, deep * 0.76),
      "none",
      ` stroke="${HIDE.deep}" stroke-width="1"`,
    ) +
    flat(oval(x, y, wide * 0.3, deep * 0.3), LACQUER.base) +
    flat(
      oval(x - wide * 0.34, y - deep * 0.4, wide * 0.3, deep * 0.16),
      "#ffffff",
      0.7,
    )
  );
}

/** A bachi: a plain stick of pale wood, thick, round at both ends. */
const WOOD = { ink: "#5b3216", base: "#e2b372", lit: "#fff0cc" };
export const bachi = ([ax, ay]: Pt, [bx, by]: Pt) => {
  const d = `M${ax} ${ay}L${bx} ${by}`,
    long = Math.hypot(bx - ax, by - ay) || 1,
    [ox, oy] = [(-(by - ay) / long) * 0.9, ((bx - ax) / long) * 0.9],
    up = oy > 0 ? -1 : 1;
  return (
    line(d, WOOD.ink, 7.4) +
    line(d, WOOD.base, 4.6) +
    line(
      `M${n(ax + ox * up)} ${n(ay + oy * up)}L${n(bx + ox * up)} ${n(by + oy * up)}`,
      WOOD.lit,
      1.2,
      0.9,
    )
  );
};
