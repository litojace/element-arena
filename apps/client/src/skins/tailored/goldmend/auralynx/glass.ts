import { mixHex } from "../../../../champion-markings";
import {
  dot,
  flat,
  group,
  line,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { goldLine, goldwork } from "../../vestment/porcelain";
import { INK, WARE } from "./ware";

/** A prism's colors, in the order light comes out of one. */
export const SPECTRUM = [
  "#ff7f9f",
  "#ffb25e",
  "#ffe06a",
  "#7fdc9d",
  "#62c9f2",
  "#a58bf2",
] as const;
/** The color at any place along it, round and round. */
export const hue = (i: number) =>
  SPECTRUM[((i % SPECTRUM.length) + SPECTRUM.length) % SPECTRUM.length]!;

const p = ([x, y]: Pt) => `${x.toFixed(1)} ${y.toFixed(1)}`;
/** One pane, a lozenge cut in four facets, the light on its upper left. */
export const lozenge = ([x, y]: Pt, w: number, h: number, color: string) => {
  const top: Pt = [x, y - h],
    right: Pt = [x + w, y],
    foot: Pt = [x, y + h],
    left: Pt = [x - w, y],
    mid: Pt = [x, y];
  const facet = (a: Pt, b: Pt, fill: string) =>
    flat(`M${p(a)}L${p(b)}L${p(mid)}Z`, fill);
  return (
    flat(`M${p(top)}L${p(right)}L${p(foot)}L${p(left)}Z`, color) +
    facet(top, left, mixHex(color, "#ffffff", 0.62)) +
    facet(top, right, mixHex(color, "#ffffff", 0.24)) +
    facet(right, foot, mixHex(color, INK, 0.26))
  );
};
/**
 * A field of panes leaded in gold: colored ones and white ware in turn, the
 * colors running across it as light through a prism does.
 */
export const leaded = (
  [x0, y0]: Pt,
  columns: number,
  rows: number,
  w: number,
  h: number,
) => {
  const panes: string[] = [],
    leads: string[] = [];
  for (let row = 0; row < rows; row++)
    for (let col = 0; col < columns; col++) {
      const at: Pt = [x0 + col * w * 2 + (row % 2 ? w : 0), y0 + row * h];
      panes.push(lozenge(at, w, h, row % 2 ? hue(col) : WARE.white));
      if (row % 2)
        leads.push(
          `M${p([at[0], at[1] - h])}L${p([at[0] + w, at[1]])}L${p([at[0], at[1] + h])}L${p([at[0] - w, at[1]])}Z`,
        );
    }
  return panes.join("") + goldLine(leads.join(""), 1.3);
};
/** What a window throws on cloth: soft lozenges of color. */
export const thrownLight = (
  at: readonly (readonly [...Pt, number])[],
  size: number,
) =>
  at
    .map(([x, y, i]) =>
      flat(
        `M${x} ${y - size * 1.5}L${x + size} ${y}L${x} ${y + size * 1.5}L${x - size} ${y}Z`,
        hue(i),
        0.62,
      ),
    )
    .join("");
/** A lancet window in a gold frame, its foot on (0, 0). */
const LANCET = "M-1 0V-0.95Q-1 -1.6 0 -2Q1 -1.6 1 -0.95V0Z";
export const lancet = (
  k: Kit,
  name: string,
  transform: string,
  w: number,
  h: number,
  colors: readonly [string, string, string],
) => {
  const d = LANCET.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) =>
    p([Number(x) * w, (Number(y) * h) / 2]),
  ).replace(/V(-?[\d.]+)/g, (_, y) => `V${((Number(y) * h) / 2).toFixed(1)}`);
  return group(
    goldwork(k, name, d, [-w, -h, w, 0]) +
      group(
        flat(d, colors[1]) +
          flat(`M${-w} ${-h * 0.3}H${w}V0H${-w}Z`, colors[2]) +
          flat(
            `M${-w} ${-h * 0.5}Q${-w} ${-h * 0.8} 0 ${-h}Q${w} ${-h * 0.8} ${w} ${-h * 0.5}L0 ${-h * 0.66}Z`,
            colors[0],
          ) +
          line(
            `M${-w} ${-h * 0.3}H${w}M${-w} ${-h * 0.5}L0 ${-h * 0.66}L${w} ${-h * 0.5}M0 ${-h * 0.66}V${-h * 0.3}`,
            "#b0741c",
            1.3,
          ) +
          line(
            `M${-w * 0.55} ${-h * 0.12}V${-h * 0.62}`,
            "#ffffff",
            w * 0.22,
            0.85,
          ),
        `translate(0 ${-h * 0.09}) scale(.76 .82)`,
      ),
    transform,
  );
};

/**
 * The great rose: a window with a petal of glass for each color twice over,
 * white ware between the leads. Its middle is on (0, 0), its radius 72.
 */
const PETALS = 12;
const PETAL = "M0 -20L9.4 -44Q11 -58 0 -61Q-11 -58 -9.4 -44Z",
  FOIL = "M-15.4 -52Q-22 -72 0 -78Q22 -72 15.4 -52Q0 -47 -15.4 -52Z";
export const rose = (k: Kit) => {
  const each = (count: number, art: (i: number) => string, from = 0) =>
    Array.from({ length: count }, (_, i) =>
      group(art(i), `rotate(${from + (i * 360) / count})`),
    ).join("");
  return (
    // The foils that make its edge a flower, each with a round light in it.
    each(
      8,
      (i) =>
        goldwork(k, `foil${i}`, FOIL, [-14, -76, 14, -50]) +
        flat(
          "M-12 -54Q-16 -70 0 -74Q16 -70 12 -54Q0 -50 -12 -54Z",
          WARE.white,
        ) +
        dot(0, -64.6, 6.4, 5.6, "#b0741c") +
        dot(0, -64.6, 5, 4.3, hue(i * 2 + 1)) +
        dot(-1.4, -66, 1.7, 1.3, "#ffffff", 0.9),
    ) +
    dot(0, 0, 64.6, 64.6, INK) +
    dot(
      0,
      0,
      63,
      63,
      k.linear(
        "roseground",
        [-40, -50, 40, 50],
        [
          [0, "#ffffff"],
          [0.5, WARE.white],
          [1, WARE.shade],
        ],
      ),
    ) +
    each(
      PETALS,
      (i) =>
        flat(PETAL, hue(i)) +
        flat("M0 -20L-9.4 -44Q-11 -58 0 -61Z", "#ffffff", 0.42) +
        flat("M0 -20L5 -30L0 -34L-5 -30Z", mixHex(hue(i), INK, 0.35)) +
        goldLine(PETAL, 1.7),
    ) +
    each(
      PETALS,
      (i) => dot(0, -54, 4, 4, "#b0741c") + dot(0, -54, 2.8, 2.8, hue(i + 3)),
      15,
    ) +
    goldLine("M-62 0A62 62 0 1 1 62 0A62 62 0 1 1 -62 0Z", 3.4) +
    dot(0, 0, 19, 19, "#8f5516") +
    dot(0, 0, 17.4, 17.4, "#eab03a") +
    dot(
      0,
      0,
      14,
      14,
      k.radial(
        "roseheart",
        [-3, -4, 17],
        [
          [0, "#ffffff"],
          [0.5, WARE.light],
          [1, WARE.glaze],
        ],
      ),
    )
  );
};
