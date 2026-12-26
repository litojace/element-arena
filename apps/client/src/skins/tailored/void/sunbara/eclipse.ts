import { flat, group, line } from "../../../../champion-redesign/kit";
import { plate, type Steel } from "../../armor/steel";
import { fabric } from "../../fabric";
import type { Kit } from "../../types";

/** The Eclipse Templar's steel, brown as a burnt sky, and the light round it. */
export const UMBRA: Steel = {
  deep: "#150e08",
  base: "#4a3a2a",
  light: "#b59c7c",
  edge: "#f6e3bf",
  rune: "#ffb02e",
  hot: "#fff0c4",
};
export const INK = "#0e0a06";
export const QUILT = fabric("cotton", "#5c4426", {
    light: "#b08c58",
    deep: "#21160a",
  }),
  DARK = fabric("silk", "#3a2348", { light: "#8a5f96", deep: "#150a1e" });

const n = (v: number) => +v.toFixed(1);
/** A star of `count` flames round (0, 0), long and short in turn. */
const corona = (count: number, from: number, long: number, short: number) => {
  const step = (Math.PI * 2) / count,
    at = (r: number, a: number) =>
      `${n(Math.sin(a) * r)} ${n(-Math.cos(a) * r)}`;
  return `${Array.from({ length: count }, (_, i) => {
    const a = i * step,
      tip = i % 2 ? short : long;
    // Each flame leans a little one way, as a corona does.
    return `${i ? "L" : "M"}${at(from, a - step / 2)}Q${at(from + (tip - from) * 0.3, a - step * 0.1)} ${at(tip, a + step * 0.16)}Q${at(from + (tip - from) * 0.4, a + step * 0.22)} ${at(from, a + step / 2)}`;
  }).join("")}Z`;
};
const disc = (r: number) =>
  `M${-r} 0A${r} ${r} 0 1 1 ${r} 0A${r} ${r} 0 1 1 ${-r} 0Z`;
/**
 * The sun with the moon before it, on (0, 0): a black disc of radius `r`, its
 * light standing out all round, and one bead of day at its edge.
 */
export const eclipsedSun = (
  k: Kit,
  name: string,
  r: number,
  { flames = 12, long = r * 1.7, short = r * 1.4 } = {},
) => {
  const rays = corona(flames, r, long, short);
  return (
    line(rays, INK, 4.2) +
    flat(
      rays,
      k.radial(
        `${name}rays`,
        [0, 0, long],
        [
          [0, "#ffffff"],
          [r / long, UMBRA.hot],
          [(1 + r / long) / 2, UMBRA.rune],
          [1, "#d9620e"],
        ],
      ),
    ) +
    flat(
      disc(r),
      k.radial(
        `${name}moon`,
        [-r * 0.4, -r * 0.5, r * 1.6],
        [
          [0, "#5a4252"],
          [0.4, "#22151e"],
          [1, "#0a0608"],
        ],
      ),
    ) +
    line(disc(r), UMBRA.hot, Math.max(1.4, r * 0.13)) +
    group(
      flat(disc(r * 0.24), UMBRA.rune, 0.7) + flat(disc(r * 0.15), "#ffffff"),
      `translate(${n(r * 0.7)} ${n(-r * 0.7)})`,
    )
  );
};
/** A flame of the corona in steel, up from (0, 0). */
export const flameBlade = (
  k: Kit,
  name: string,
  {
    at: [x, y],
    turn,
    long,
    half = 6,
  }: {
    at: readonly [number, number];
    turn: number;
    long: number;
    half?: number;
  },
) => {
  const d = `M${-half} 4Q${n(-half * 1.3)} ${n(-long * 0.4)} ${n(half * 0.5)} ${n(-long * 0.66)}Q${n(half * 0.9)} ${n(-long * 0.84)} ${n(half * 0.3)} ${n(-long)}Q${n(half * 2.2)} ${n(-long * 0.72)} ${n(half * 1.5)} ${n(-long * 0.42)}Q${n(half * 0.8)} ${n(-long * 0.2)} ${half} 4Z`;
  return group(
    plate(k, name, d, UMBRA, {
      span: [-half, -long * 0.5, half, -long * 0.2],
      rim: 1.2,
      inner: line(
        `M0 2Q${n(-half * 0.3)} ${n(-long * 0.36)} ${n(half * 0.8)} ${n(-long * 0.6)}`,
        UMBRA.rune,
        2,
      ),
    }),
    `translate(${x} ${y}) rotate(${turn})`,
  );
};
