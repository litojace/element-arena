import { dot, flat, line } from "../../../../champion-redesign/kit";

/** What the weather and the lava leave on the stone of Jeju: pores and moss. */
type Box = readonly [left: number, top: number, right: number, bottom: number];
/** Places spread evenly over a box, the same ones every time. */
const scattered = ([x0, y0, x1, y1]: Box, count: number) =>
  Array.from({ length: count }, (_, i) => ({
    x: x0 + (x1 - x0) * ((0.13 + i * 0.7548776662) % 1),
    y: y0 + (y1 - y0) * ((0.37 + i * 0.569840291) % 1),
    size: 0.6 + ((i * 7) % 5) * 0.16,
  }));
/** Its bubbles: each a small hole, lit on its lower edge. */
export const pores = (
  box: Box,
  count: number,
  { hole, lit, size = 1.7 }: { hole: string; lit: string; size?: number },
) =>
  scattered(box, count)
    .map(({ x, y, size: s }) => {
      const r = s * size;
      return (
        dot(
          +x.toFixed(1),
          +(y + 0.7).toFixed(1),
          +(r * 1.1).toFixed(2),
          +(r * 0.9).toFixed(2),
          lit,
          0.6,
        ) +
        dot(
          +x.toFixed(1),
          +y.toFixed(1),
          +r.toFixed(2),
          +(r * 0.78).toFixed(2),
          hole,
          0.75,
        )
      );
    })
    .join("");

const MOSS = { lit: "#c8e67a", base: "#7fb53c", deep: "#3f6d23" };
/** A cushion of moss: soft bumps along the points, each `[x, y, r]`. */
export const moss = (
  bumps: readonly (readonly [x: number, y: number, r: number])[],
  ink: string,
) => {
  const all = (grow: number, color: string, by = 0) =>
    bumps
      .map(([x, y, r]) =>
        dot(x + by * 0.6, y + by, r + grow, (r + grow) * 0.84, color),
      )
      .join("");
  return (
    all(1.7, ink) +
    all(0, MOSS.deep) +
    all(-0.7, MOSS.base, -0.7) +
    bumps
      .map(([x, y, r]) =>
        dot(x - r * 0.3, y - r * 0.4, r * 0.4, r * 0.3, MOSS.lit),
      )
      .join("")
  );
};
/** A tangerine on its twig, two glossy leaves by it. */
export const tangerine = (x: number, y: number, r: number, ink: string) =>
  line(
    `M${x} ${y - r}Q${x + 1} ${y - r - 4} ${x + 4} ${y - r - 6}`,
    "#5a3f24",
    1.8,
  ) +
  [
    `M${x + 1} ${y - r - 2}Q${x - 4} ${y - r - 11} ${x - 13} ${y - r - 8}Q${x - 9} ${y - r} ${x + 1} ${y - r - 2}Z`,
    `M${x + 2} ${y - r - 3}Q${x + 8} ${y - r - 12} ${x + 16} ${y - r - 6}Q${x + 11} ${y - r + 2} ${x + 2} ${y - r - 3}Z`,
  ]
    .map(
      (d, i) =>
        `<path d="${d}" fill="${i ? "#3f9a4c" : "#5cb85a"}" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"/>`,
    )
    .join("") +
  line(
    `M${x} ${y - r - 3}Q${x - 5} ${y - r - 7} ${x - 10} ${y - r - 7}M${x + 3} ${y - r - 4}Q${x + 8} ${y - r - 7} ${x + 13} ${y - r - 5.6}`,
    "#c9efb0",
    0.9,
    0.9,
  ) +
  dot(x, y, r + 1.7, r * 0.92 + 1.7, ink) +
  dot(x, y, r, r * 0.92, "#f07a14") +
  dot(x - r * 0.12, y - r * 0.14, r * 0.8, r * 0.72, "#ff9d2c") +
  dot(x - r * 0.36, y - r * 0.4, r * 0.3, r * 0.22, "#ffe0a0") +
  flat(
    `M${x - 1.8} ${y - r * 0.8}L${x} ${y - r * 0.5}L${x + 1.8} ${y - r * 0.8}Z`,
    "#3f7a2c",
  );
