import { flat, group, line } from "../../../../champion-redesign/kit";
import { plate, type Steel } from "../../armor/steel";
import { fabric } from "../../fabric";
import type { Kit } from "../../types";

/** The Thorn Warden's blackthorn, as hard as iron, and the sap in it. */
export const THORN: Steel = {
  deep: "#0b140d",
  base: "#2d4130",
  light: "#86a582",
  edge: "#e2f2cf",
  rune: "#7dff3a",
  hot: "#f0ffd8",
};
export const INK = "#070d07";
/** The gardener's coat under it. */
export const COAT = fabric("cotton", "#4a3f2c", {
  light: "#94825c",
  deep: "#1c170e",
});
const n = (v: number) => +v.toFixed(1);
interface Brush {
  /** Half as wide at its root, and at its ends. */
  root: number;
  half: number;
  tall: number;
  /** How many bristles across. */
  count: number;
}
/**
 * The brush of a thistle, growing up from (0, 0): fine straight bristles packed
 * close, like a shaving brush, dark at the root and glowing at their ends.
 */
export const brush = (
  k: Kit,
  name: string,
  { root, half, tall, count }: Brush,
) => {
  const tip = (i: number, share = 1): readonly [number, number] => {
    const u = (2 * i) / (count - 1) - 1;
    return [
      n(u * half * share),
      n(-tall * (1 - 0.34 * u * u) * share * (i % 2 ? 0.92 : 1)),
    ];
  };
  const ends = Array.from({ length: count }, (_, i) => {
    const [x, y] = tip(i),
      [nx, ny] = tip(Math.min(i + 0.5, count - 1));
    return i === count - 1 ? `${x} ${y}` : `${x} ${y}L${n(nx)} ${n(ny * 0.84)}`;
  }).join("L");
  const bristles = Array.from({ length: count - 1 }, (_, i) => {
    const u = (2 * (i + 0.5)) / (count - 1) - 1,
      [x, y] = tip(i + 0.5, 0.8);
    return `M${n(u * root * 0.9)} ${n(-tall * 0.1)}Q${n(u * root * 1.2)} ${n(-tall * 0.45)} ${x} ${y}`;
  }).join("");
  return k.form(
    `M${-root} 2Q${n(-root * 1.15)} ${n(-tall * 0.36)} ${ends}Q${n(root * 1.15)} ${n(-tall * 0.36)} ${root} 2Z`,
    k.linear(
      name,
      [0, 0, 0, -tall],
      [
        [0, "#1c3a14"],
        [0.3, "#3f9a22"],
        [0.72, THORN.rune],
        [1, THORN.hot],
      ],
    ),
    line(bristles, "#1b4a10", 1.3, 0.75),
  );
};
/** A thistle on its neck at (0, 0): the scaly bulb and the brush. */
export const thistle = (k: Kit, name: string) =>
  group(
    brush(k, `${name}t`, { root: 8.4, half: 16, tall: 24, count: 8 }),
    "translate(0 -17)",
  ) +
  plate(
    k,
    `${name}b`,
    "M-7 1Q-15 -8 -11 -18Q-6 -23 0 -21Q6 -23 11 -18Q15 -8 7 1Q0 5 -7 1Z",
    THORN,
    {
      span: [-11, -16, 11, -4],
      rim: 1.2,
      inner: line(
        "M-14 -6L4 -24M-9 2L12 -19M14 -6L-4 -24M9 2L-12 -19",
        THORN.deep,
        1.6,
      ),
    },
  );
/** A leaf of blackthorn: from its foot at (0, 0) up, toothed, its vein lit. */
const LEAF =
  "M-3 2L-8 -5L-14 -5L-12 -13L-17 -17L-11 -23L-13 -30L-6 -33L0 -46L6 -33L13 -30L11 -23L17 -17L12 -13L14 -5L8 -5L3 2Z";
export const leafPlate = (k: Kit, name: string, lit = true) =>
  plate(k, name, LEAF, THORN, {
    span: [-13, -28, 13, -10],
    rim: 1.3,
    inner:
      line(
        "M0 -8L-9 -14M0 -8L9 -14M0 -18L-8 -25M0 -18L8 -25",
        THORN.deep,
        1.8,
      ) +
      line("M0 1V-37", THORN.deep, 4) +
      line("M0 0V-35", lit ? THORN.rune : THORN.light, lit ? 1.9 : 1.3),
  });
/** One scale of the burr, its thorn up: `lit` at the tip. */
export const bract = (k: Kit, name: string) =>
  plate(
    k,
    name,
    "M-8.4 4Q-10.6 -7 -3.6 -12Q-1 -16 0 -22Q1 -16 3.6 -12Q10.6 -7 8.4 4Q0 8 -8.4 4Z",
    THORN,
    {
      span: [-8, -10, 8, 3],
      rim: 1.2,
      inner: flat("M-6 -13H6V-24H-6Z", THORN.rune, 0.85),
    },
  );
