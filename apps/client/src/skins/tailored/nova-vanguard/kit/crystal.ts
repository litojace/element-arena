import { flat, line, path } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";

export interface Glassy {
  lit: string;
  mid: string;
  deep: string;
}
/** A cut crystal standing on (0, 0): four faces, the lit ones on the viewer's left. */
export const shard = (
  _: Kit,
  wide: number,
  tall: number,
  { lit, mid, deep }: Glassy,
  edge = 1.7,
) => {
  const shoulder = -tall * 0.66;
  return (
    path(
      `M${-wide * 0.62} 0L${-wide} ${shoulder}L0 ${-tall}L${wide} ${shoulder}L${wide * 0.62} 0Z`,
      mid,
      ` stroke-width="${edge}"`,
    ) +
    flat(
      `M${-wide * 0.62} 0L${-wide} ${shoulder}L0 ${-tall}L${-wide * 0.16} ${shoulder * 0.9}L0 0Z`,
      lit,
      0.92,
    ) +
    flat(
      `M${wide * 0.3} 0L${wide * 0.4} ${shoulder * 0.92}L0 ${-tall}L${wide} ${shoulder}L${wide * 0.62} 0Z`,
      deep,
      0.6,
    ) +
    line(
      `M${-wide * 0.6} ${shoulder * 0.9}L${-wide * 0.3} ${shoulder * 1.16}`,
      "#ffffff",
      1.2,
    )
  );
};
/** Six corners, one up, `r` from the middle; `wide` narrows it in profile. */
export const hexagon = (r: number, wide = 1) =>
  `${Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI * (i * 2 - 3)) / 6;
    return `${i ? "L" : "M"}${(Math.cos(a) * r * wide).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
  }).join("")}Z`;
