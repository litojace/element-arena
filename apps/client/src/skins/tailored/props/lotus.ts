import { mixHex } from "../../../champion-markings";
import {
  airLight,
  dot,
  flat,
  line,
  path,
  type Pt,
} from "../../../champion-redesign/kit";
import { lit } from "../glow";
import type { Kit } from "../types";

/**
 * The lotus: as the paper lamp set afloat on the Perfume River (hoa đăng), its
 * waxed petals round a candle on a leaf, lit from inside; and as the same
 * flower in silk thread.
 */
const PETAL = { tip: "#ff6f9f", heart: "#ffd9d2", edge: "#8f1f4e" } as const;
const LEAF = ["#7fd07c", "#2f8f52", "#14543a"] as const;

interface PetalCut {
  /** Its root, how far it leans (degrees), how long and how wide it is. */
  at: Pt;
  lean: number;
  long: number;
  wide: number;
}
/** One waxed petal: pale and lit at its root, deep pink at its pointed tip. */
const petal = (
  k: Kit,
  name: string,
  { at, lean, long, wide }: PetalCut,
  veined: boolean,
) => {
  const d = `M0 0C${-wide} ${-long * 0.16} ${-wide * 1.1} ${-long * 0.62} 0 ${-long}C${wide * 1.1} ${-long * 0.62} ${wide} ${-long * 0.16} 0 0Z`;
  return `<g transform="translate(${at[0]} ${at[1]}) rotate(${lean})">${k.form(
    d,
    k.linear(
      name,
      [0, 0, 0, -long],
      [
        [0, "#fff6cf"],
        [0.3, PETAL.heart],
        [0.72, mixHex(PETAL.tip, PETAL.heart, 0.3)],
        [1, PETAL.tip],
      ],
    ),
    flat(
      `M0 0Q${wide * 1.2} ${-long * 0.4} 0 ${-long}H${wide * 2}V0Z`,
      PETAL.edge,
      0.16,
    ) +
      (veined
        ? line(
            `M0 ${-long * 0.12}V${-long * 0.84}M${-wide * 0.2} ${-long * 0.16}Q${-wide * 0.62} ${-long * 0.5} ${-wide * 0.18} ${-long * 0.8}M${wide * 0.2} ${-long * 0.16}Q${wide * 0.62} ${-long * 0.5} ${wide * 0.18} ${-long * 0.8}`,
            PETAL.edge,
            0.8,
            0.34,
          )
        : ""),
  )}</g>`;
};

const leafVeins = (r: number) =>
  line(
    `M0 0L${-r} ${r * 0.1}M0 0L${-r * 0.7} ${r * 0.44}M0 0L${-r * 0.2} ${r * 0.5}M0 0L${r * 0.3} ${r * 0.5}M0 0L${r * 0.8} ${r * 0.36}M0 0L${r} 0`,
    LEAF[2],
    1,
    0.6,
  );

/** How far the petals lean, back row then front (the middle one on top). */
const WHOLE = {
  back: [-58, -30, 0, 30, 58],
  front: [-82, -44, 44, 82, 0],
  wide: 1,
};
/** Fewer and wider in a fight, so that color shows between their dark edges. */
const BOLD = { back: [-48, 48, 0], front: [-76, 76, 0], wide: 1.32 };

/**
 * The lamp, its leaf's middle at (x, y), `r` from there to the leaf's edge;
 * `small`, painted for a fight (TailorView).
 */
export function lotusLamp(
  k: Kit,
  name: string,
  { x, y, r, small }: { x: number; y: number; r: number; small?: boolean },
) {
  const row = small ? BOLD : WHOLE;
  const back: PetalCut[] = row.back.map((lean) => ({
    at: [lean * r * 0.0052, -r * 0.16],
    lean,
    long: r * (1.12 - Math.abs(lean) * 0.0022),
    wide: r * 0.3 * row.wide,
  }));
  const front: PetalCut[] = row.front.map((lean) => ({
    at: [lean * r * 0.0036, r * 0.16],
    lean: lean * 0.98,
    long: r * (0.62 + Math.abs(lean) * 0.0036),
    wide: r * 0.31 * row.wide,
  }));
  const flame = r * (small ? 0.54 : 0.4);
  const wick = -r * 0.62;
  return `<g transform="translate(${x} ${y})">${
    airLight(
      0,
      -r * 0.5,
      +(r * 1.65).toFixed(1),
      k.radial(
        `${name}air`,
        [0, -r * 0.5, r * 1.65],
        [
          [0, "#ffe9a8", 0.85],
          [0.45, "#ffc56b", 0.32],
          [1, "#ffc56b", 0],
        ],
      ),
    ) +
    // The leaf it floats on, its rim turned up.
    `<g transform="translate(0 ${r * 0.1}) scale(1.16)">` +
    k.form(
      `M${-r} 0Q${-r * 0.96} ${-r * 0.34} 0 ${-r * 0.36}Q${r * 0.96} ${-r * 0.34} ${r} 0Q${r * 0.86} ${r * 0.42} 0 ${r * 0.44}Q${-r * 0.86} ${r * 0.42} ${-r} 0Z`,
      k.linear(
        `${name}leaf`,
        [-r, -r * 0.3, r, r * 0.4],
        [
          [0, LEAF[0]],
          [0.5, LEAF[1]],
          [1, LEAF[2]],
        ],
      ),
      (small ? "" : leafVeins(r)) +
        line(
          `M${-r * 0.94} ${r * 0.06}Q${-r * 0.8} ${r * 0.36} 0 ${r * 0.38}Q${r * 0.8} ${r * 0.36} ${r * 0.94} ${r * 0.06}`,
          LEAF[0],
          1.4,
          0.85,
        ),
    ) +
    "</g>" +
    back.map((cut, i) => petal(k, `${name}b${i}`, cut, !small)).join("") +
    lit(
      dot(
        0,
        -r * 0.36,
        r * 0.5,
        r * 0.46,
        k.radial(
          `${name}heart`,
          [0, -r * 0.36, r * 0.5],
          [
            [0, "#ffffff", 1],
            [0.4, "#ffe27a", 0.95],
            [1, "#ffb14a", 0],
          ],
        ),
      ) +
        path(
          `M${-r * 0.13} ${wick + r * 0.04}H${r * 0.13}V${-r * 0.1}H${-r * 0.13}Z`,
          "#fff6e2",
          ' stroke-width="1.1"',
        ) +
        path(
          `M0 ${wick - flame}Q${flame * 0.52} ${wick - flame * 0.2} 0 ${wick + flame * 0.12}Q${-flame * 0.52} ${wick - flame * 0.2} 0 ${wick - flame}Z`,
          "#ff9b2f",
          ' stroke="#d9541c" stroke-width="1"',
        ) +
        dot(0, wick - flame * 0.2, flame * 0.16, flame * 0.3, "#fffbe0"),
      "#ffd36a",
    ) +
    front.map((cut, i) => petal(k, `${name}f${i}`, cut, !small)).join("")
  }</g>`;
}

/** The flower and two buds in silk thread, about 20 wide round (0, 0). */
export const lotusThread = (thread = "#ffd9e4", gold = "#f2c14e") =>
  line("M0 5Q1 11 -2 16M-1 9Q-7 9 -9 3M0 10Q6 11 9 5", gold, 1.2) +
  flat(
    "M-9 4Q-12 -0.6 -9.4 -4Q-6.4 -0.6 -9 4ZM9 6Q6.4 1.6 9.4 -2Q12 1.6 9 6Z",
    thread,
  ) +
  [
    [-62, 7.6],
    [62, 7.6],
    [-34, 9.4],
    [34, 9.4],
    [0, 10.6],
  ]
    .map(
      ([lean, long]) =>
        `<path transform="translate(0 5) rotate(${lean})" d="M0 0Q-3.6 ${-long * 0.5} 0 ${-long}Q3.6 ${-long * 0.5} 0 0Z" fill="${thread}" stroke="${gold}" stroke-width="0.8"/>`,
    )
    .join("");
