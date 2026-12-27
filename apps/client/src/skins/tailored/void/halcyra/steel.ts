import { mixHex } from "../../../../champion-markings";
import { flat, group, line, type Pt } from "../../../../champion-redesign/kit";
import { blackSteel, plate, rune } from "../../armor/steel";
import { fabric } from "../../fabric";
import type { Kit } from "../../types";

/** Nightfeather's steel, blued like the sky after sunset, and its violet light. */
export const DUSK = {
  ...blackSteel("#8a7cff", "#e8e4ff"),
  base: "#39406b",
  light: "#a3a9dc",
};
export const INK = "#0b0a1c";
export const QUILT = fabric("cotton", "#2c2b55", {
    light: "#7672b4",
    deep: "#0f0e24",
  }),
  NIGHT = fabric("silk", "#2a2963", { light: "#6e68c8", deep: "#0e0d2a" });

/** How a blade feather hangs: from where, how far turned, how long. */
export interface Blade {
  at: Pt;
  turn: number;
  long: number;
  half?: number;
}
/**
 * A feather that is a blade: one edge ground bright, a vane cut out of the
 * other, light along the quill.
 */
export const blade = (
  k: Kit,
  name: string,
  { at: [x, y], turn, long, half = 6 }: Blade,
  /** Light runs down its quill. */
  bright = false,
) => {
  const n = (v: number) => +v.toFixed(1),
    d = `M0 0Q${half} ${n(long * 0.16)} ${half} ${n(long * 0.56)}Q${half} ${n(long * 0.8)} 0 ${n(long)}Q${n(-half * 0.9)} ${n(long * 0.86)} ${-half} ${n(long * 0.68)}L${n(-half * 0.55)} ${n(long * 0.6)}L${-half} ${n(long * 0.52)}Q${-half} ${n(long * 0.14)} 0 0Z`;
  return group(
    plate(k, name, d, DUSK, {
      span: [-half, 0, half, n(long * 0.5)],
      rim: 1.1,
      inner: flat(
        `M0 0Q${half} ${n(long * 0.16)} ${half} ${n(long * 0.56)}Q${half} ${n(long * 0.8)} 0 ${n(long)}Z`,
        mixHex(DUSK.deep, DUSK.base, 0.3),
        0.32,
      ),
    }) +
      (bright
        ? rune(DUSK, `M0 ${n(long * 0.16)}V${n(long * 0.74)}`, 1)
        : line(`M0 ${n(long * 0.14)}V${n(long * 0.8)}`, DUSK.edge, 1, 0.7)),
    `translate(${x} ${y}) rotate(${turn})`,
  );
};
/** A star as it looks through a glass: five points, soft. */
export const star = (x: number, y: number, r: number) => {
  const d = Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5,
      far = i % 2 ? r * 0.45 : r;
    return `${i ? "L" : "M"}${(x + Math.sin(a) * far).toFixed(1)} ${(y - Math.cos(a) * far).toFixed(1)}`;
  }).join("");
  return line(`${d}Z`, INK, 2.6) + flat(`${d}Z`, DUSK.hot);
};
