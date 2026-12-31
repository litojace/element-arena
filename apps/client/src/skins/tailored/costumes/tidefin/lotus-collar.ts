import {
  dot,
  flat,
  line,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { Kit, TailorView } from "../../types";
import { GOLD, GOLD_DEEP, GOLD_LIT } from "./ao-dai";

/**
 * A court shoulder cape (vân kiên) cut as a lotus: two rings of satin petals,
 * edged in gold cord, lie round the neck and over the tops of the sleeves.
 */
interface Ring {
  petals: number;
  long: number;
  wide: number;
  tones: readonly [root: string, tip: string, shade: string];
}
const OUTER: Ring = {
  petals: 7,
  long: 21,
  wide: 8.6,
  tones: ["#ffd3dc", "#ff6f9f", "#a72458"],
};
const INNER: Ring = {
  petals: 6,
  long: 13.6,
  wide: 6.6,
  tones: ["#fffaf0", "#ffc4d2", "#c4527c"],
};
/** The neck's edge, just clear of the chin: a place on it, and the way out from there. */
const neck = (side: boolean, t: number) => {
  const half = side ? 23 : 27,
    middle = side ? 99 : 100,
    a = t * 1.32;
  return {
    x: middle + Math.sin(a) * half,
    y: 115 + Math.cos(a) * 6.4,
    lean: t * -66,
  };
};
const petal = (
  k: Kit,
  name: string,
  { x, y, lean }: ReturnType<typeof neck>,
  { long, wide, tones: [root, tip, shade] }: Ring,
) => {
  // Open at its root, which the neck band covers.
  const edge = `M${-wide * 0.55} 0C${-wide * 1.2} ${long * 0.34} ${-wide * 0.72} ${long * 0.74} 0 ${long}C${wide * 0.72} ${long * 0.74} ${wide * 1.2} ${long * 0.34} ${wide * 0.55} 0`;
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${lean.toFixed(1)})">${k.form(
    `${edge}Z`,
    k.linear(
      name,
      [0, 0, 0, long],
      [
        [0, shade],
        [0.24, root],
        [0.62, root],
        [1, tip],
      ],
    ),
    flat(
      `M0 0Q${wide * 1.4} ${long * 0.4} 0 ${long}H${wide * 2}V0Z`,
      shade,
      0.26,
    ) +
      line(
        `M0 2V${long * 0.72}M${-wide * 0.36} 3Q${-wide * 0.6} ${long * 0.36} ${-wide * 0.3} ${long * 0.62}M${wide * 0.36} 3Q${wide * 0.6} ${long * 0.36} ${wide * 0.3} ${long * 0.62}`,
        shade,
        0.8,
        0.4,
      ) +
      line(edge, GOLD_DEEP, 4.4, 0.7) +
      line(edge, GOLD, 3.2) +
      line(edge, GOLD_LIT, 0.8, 0.8),
    { outline: edge },
  )}</g>`;
};
export const lotusCollar = (k: Kit, dir: TailorView["dir"]) => {
  const side = dir === "left";
  const ringOf = (ring: Ring, name: string) =>
    Array.from({ length: ring.petals }, (_, i) => {
      // From both ends in, so that the middle one lies on top.
      const j = i % 2 ? ring.petals - 1 - (i - 1) / 2 : i / 2;
      return petal(
        k,
        `${name}${j}`,
        neck(side, (2 * j) / (ring.petals - 1) - 1),
        ring,
      );
    }).join("");
  const band = Array.from({ length: 9 }, (_, i): Pt => {
    const { x, y } = neck(side, i / 4 - 1);
    return [x, y - 0.6];
  });
  return (
    ringOf(OUTER, "o") +
    ringOf(INNER, "i") +
    line(smooth(band, false), GOLD_DEEP, 6) +
    line(smooth(band, false), GOLD, 3.8) +
    line(
      smooth(
        band.map(([x, y]): Pt => [x, y - 1]),
        false,
      ),
      GOLD_LIT,
      1,
      0.9,
    ) +
    band
      .slice(1, -1)
      .map(([x, y]) => dot(x, y, 1.3, 1.3, "#fffaf0"))
      .join("") +
    // A knot of gold on each shoulder: from the side, only the near one.
    (side ? [band[4]] : [band[0], band[8]])
      .map(
        ([x, y]) =>
          dot(x, y, 4.2, 4.2, GOLD_DEEP) +
          dot(x, y, 3.3, 3.3, GOLD) +
          dot(x - 0.9, y - 1.1, 1.2, 1, GOLD_LIT),
      )
      .join("")
  );
};
