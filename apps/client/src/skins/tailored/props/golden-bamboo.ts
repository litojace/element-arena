import {
  alongSpine,
  dot,
  group,
  line,
  oval,
  path,
  ribbon,
  type Pt,
} from "../../../champion-redesign/kit";
import { lit } from "../glow";
import type { Kit } from "../types";

/**
 * Tre đằng ngà: the bamboo Thánh Gióng fought on with when his iron whip
 * broke, burned golden by his horse's fire. A stout culm and a thin one, each
 * cut clean at a joint, scorched spots on the skin and green leaves at the
 * top. The tale has him pull it up by the roots, but the owner found roots by
 * the feet creepy: only stalks and leaves are drawn.
 */
const GOLD = {
  lit: "#fff0a0",
  base: "#f0c238",
  shade: "#c98a1e",
  deep: "#7a4a12",
} as const;
const LEAF = { lit: "#b6e06a", base: "#5fae3c", deep: "#2c6a30" } as const;
const SCORCH = "#5a3110";

export interface BambooPlace {
  /** Where the stout culm is cut, and its top. */
  foot: Pt;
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
  const rings = alongSpine(spine, joints, [0.05, 0.93]);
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
/** Where a culm was cut, just under a ring: its pale wall round the hollow. */
const cut = ([x, y]: Pt, [tx, ty]: Pt, half: number) => {
  const lean = (Math.atan2(tx - x, y - ty) * 180) / Math.PI;
  return group(
    oval(0, 0, half * 1.02, half * 0.5, "#fff3c4", ' stroke-width="1.5"') +
      dot(0, 0.2, half * 0.5, half * 0.22, GOLD.deep),
    `translate(${x} ${y}) rotate(${lean.toFixed(1)})`,
  );
};

export function goldenBamboo(
  k: Kit,
  { foot, top, half = 4.4, small = false }: BambooPlace,
) {
  const on = (t: number, out = 0): Pt => [
    foot[0] + (top[0] - foot[0]) * t + out,
    foot[1] + (top[1] - foot[1]) * t,
  ];
  // The thin one grows on the side it leans to, away from the cheek.
  const way = Math.sign(top[0] - foot[0]) || 1;
  const shoot = on(0.66, way * half * 2.6),
    thin = on(0.07, way * half * 1.4),
    crown = top;
  const leaves = [
    leaf(crown, -152, 19, LEAF.deep),
    leaf(crown, -30, 18, LEAF.deep),
    leaf(on(0.9), 172, 15),
    leaf(crown, -118, 20),
    leaf(crown, -66, 21),
    leaf(shoot, -90 + way * 74, 15),
    leaf(shoot, -90 + way * 28, 15, LEAF.deep),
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
    culm(k, "thin", thin, shoot, half * 0.58, 4, small) +
    cut(thin, shoot, half * 0.58) +
    culm(k, "stout", foot, top, half, 5, small) +
    cut(foot, top, half) +
    leaves +
    (seams ? lit(line(seams, GOLD.lit, 1.4, 0.9), "#ffe08a", "chase") : "")
  );
}
