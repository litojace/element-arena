import {
  alongSpine,
  dot,
  line,
  path,
  ribbon,
  smooth,
  type Pt,
} from "../../../champion-redesign/kit";
import { lit } from "../glow";
import type { Kit } from "../types";

/**
 * Tre đằng ngà: the bamboo Thánh Gióng pulled up by the roots when his iron
 * whip broke, burned golden by his horse's fire. A stout culm and a thin one
 * from one root, earth still on it, scorched spots on the skin and green
 * leaves at the top.
 */
const GOLD = {
  lit: "#fff0a0",
  base: "#f0c238",
  shade: "#c98a1e",
  deep: "#7a4a12",
} as const;
const LEAF = { lit: "#b6e06a", base: "#5fae3c", deep: "#2c6a30" } as const;
const EARTH = { lit: "#a5714a", base: "#6e4529", deep: "#3c2415" } as const;
const SCORCH = "#5a3110";

export interface BambooPlace {
  /** The middle of the root, and the culm's top. */
  root: Pt;
  top: Pt;
  /** Half the stout culm's width. */
  half?: number;
  small?: boolean;
}
/** A culm: tubes between rings, each swelling a little at its ring. */
function culm(
  k: Kit,
  name: string,
  from: Pt,
  to: Pt,
  half: number,
  joints: number,
  small: boolean,
) {
  const spine = Array.from({ length: 5 }, (_, i) => {
    const t = i / 4;
    return [
      from[0] + (to[0] - from[0]) * t,
      from[1] + (to[1] - from[1]) * t,
      half * (1 - t * 0.22),
    ] as const;
  });
  const long = Math.hypot(to[0] - from[0], to[1] - from[1]),
    nx = -(to[1] - from[1]) / long,
    ny = (to[0] - from[0]) / long;
  const rings = alongSpine(spine, joints, [0.12, 0.93]);
  const across = ({ x, y, half: h }: (typeof rings)[number], up = 0) =>
    `M${(x - nx * h * 1.1 + (to[0] - from[0]) * up).toFixed(1)} ${(y - ny * h * 1.1 + (to[1] - from[1]) * up).toFixed(1)}Q${x.toFixed(1)} ${(y + 1.6).toFixed(1)} ${(x + nx * h * 1.1 + (to[0] - from[0]) * up).toFixed(1)} ${(y + ny * h * 1.1 + (to[1] - from[1]) * up).toFixed(1)}`;
  const spots = alongSpine(spine, joints * 2, [0.18, 0.84])
    .map(({ x, y, half: h }, i) =>
      dot(
        x + nx * h * (i % 3 ? 0.42 : -0.3),
        y + (i % 2 ? 1.6 : -1),
        h * 0.2,
        h * (i % 2 ? 0.36 : 0.24),
        SCORCH,
        0.55,
      ),
    )
    .join("");
  const [mx, my] = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
  return (
    k.form(
      ribbon(spine),
      k.linear(
        name,
        [
          +(mx - nx * half).toFixed(1),
          +(my - ny * half).toFixed(1),
          +(mx + nx * half).toFixed(1),
          +(my + ny * half).toFixed(1),
        ],
        nx > 0
          ? [
              [0, GOLD.base],
              [0.28, GOLD.lit],
              [0.55, GOLD.base],
              [1, GOLD.shade],
            ]
          : [
              [0, GOLD.shade],
              [0.45, GOLD.base],
              [0.72, GOLD.lit],
              [1, GOLD.base],
            ],
      ),
      small ? "" : spots,
    ) +
    rings
      .map(
        (ring) =>
          line(across(ring), GOLD.deep, 3.4) +
          line(across(ring, -0.012), GOLD.lit, 1.5),
      )
      .join("")
  );
}
/** One long bamboo leaf from its stem. */
const leaf = (
  [x, y]: Pt,
  turn: number,
  long: number,
  tone: string = LEAF.base,
) => {
  const a = (turn * Math.PI) / 180,
    at = (along: number, out: number) =>
      `${(x + Math.cos(a) * along - Math.sin(a) * out).toFixed(1)} ${(y + Math.sin(a) * along + Math.cos(a) * out).toFixed(1)}`;
  return (
    path(
      `M${at(0, 0)}Q${at(long * 0.35, -long * 0.2)} ${at(long, 0)}Q${at(long * 0.4, long * 0.17)} ${at(0, 0)}Z`,
      tone,
      ' stroke-width="1.5"',
    ) + line(`M${at(2, 0)}L${at(long * 0.78, -0.4)}`, LEAF.lit, 0.9, 0.8)
  );
};
/** The root pulled out whole: a clod of earth, fine roots, a few crumbs. */
const clod = (k: Kit, [x, y]: Pt, size: number) => {
  const p = (dx: number, dy: number): Pt => [x + dx * size, y + dy * size];
  const strands = [
    [p(-0.7, 0.5), p(-1.1, 0.9), p(-1, 1.3)],
    [p(-0.2, 0.7), p(-0.3, 1.1), p(-0.6, 1.4)],
    [p(0.3, 0.7), p(0.5, 1.1), p(0.3, 1.42)],
    [p(0.75, 0.45), p(1.15, 0.8), p(1.2, 1.2)],
  ];
  return (
    strands
      .map(
        (s) =>
          line(smooth(s, false), EARTH.deep, 2.8) +
          line(smooth(s, false), GOLD.shade, 1.2),
      )
      .join("") +
    k.form(
      smooth([
        p(-0.9, 0.05),
        p(-0.5, -0.5),
        p(0.1, -0.42),
        p(0.62, -0.5),
        p(1, 0.1),
        p(0.72, 0.62),
        p(0.1, 0.78),
        p(-0.62, 0.66),
      ]),
      k.radial(
        "earth",
        [x - size * 0.35, y - size * 0.35, size * 1.7],
        [
          [0, EARTH.lit],
          [0.5, EARTH.base],
          [1, EARTH.deep],
        ],
      ),
      [
        [-0.5, 0.2, 0.16],
        [0.42, 0.06, 0.13],
        [0.1, 0.42, 0.18],
        [-0.1, -0.12, 0.1],
      ]
        .map(([dx, dy, r]) =>
          dot(
            x + dx * size,
            y + dy * size,
            r * size,
            r * size * 0.8,
            EARTH.deep,
            0.55,
          ),
        )
        .join(""),
    )
  );
};

export function goldenBamboo(
  k: Kit,
  { root, top, half = 4.4, small = false }: BambooPlace,
) {
  const on = (t: number, out = 0): Pt => [
    root[0] + (top[0] - root[0]) * t + out,
    root[1] + (top[1] - root[1]) * t,
  ];
  const shoot = on(0.72, half * 2.5),
    crown = top;
  const leaves = [
    leaf(crown, -152, 19, LEAF.deep),
    leaf(crown, -30, 18, LEAF.deep),
    leaf(on(0.9), 172, 15),
    leaf(crown, -118, 20),
    leaf(crown, -66, 21),
    leaf(shoot, -16, 15),
    leaf(shoot, -62, 15, LEAF.deep),
  ].join("");
  const seams = small
    ? ""
    : [0.3, 0.55]
        .map((t) => {
          const [x, y] = on(t);
          return `M${x - half * 0.7} ${y}L${x + half * 0.7} ${y}`;
        })
        .join("");
  return (
    culm(k, "thin", on(0.03, half * 1.1), shoot, half * 0.58, 4, small) +
    clod(k, on(0), half * 2.1) +
    culm(k, "stout", on(0.03), top, half, 5, small) +
    leaves +
    (seams ? lit(line(seams, GOLD.lit, 1.4, 0.9), "#ffe08a", "chase") : "")
  );
}
