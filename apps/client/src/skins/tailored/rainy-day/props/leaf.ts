import {
  flat,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { Fabric } from "../../fabric";
import type { Kit } from "../../types";

/**
 * A big round leaf on its own stem, held up like an umbrella: it bows over at
 * its edge, one notch where the stem comes in, its veins raying from there.
 * Drawn upright from (0, 0), the cut end of the stem.
 */
export interface BigLeaf {
  green: Fabric;
  ink: string;
  radius: number;
  /**
   * Where it runs out into a point, as an angle from straight up, for a leaf
   * that has one; a lily pad is round.
   */
  tip?: number;
}
const n = (v: number) => +v.toFixed(1);
/** Where the veins end, as angles from straight up. */
const VEINS = [-104, -62, -22, 22, 62, 104];

export const bigLeaf = (
  k: Kit,
  long: number,
  { green, ink, radius: r, tip }: BigLeaf,
) => {
  const flatness = 0.72,
    cy = -long;
  const at = (angle: number, share: number): Pt => {
    const a = (angle * Math.PI) / 180;
    return [
      n(Math.sin(a) * r * share),
      n(cy - Math.cos(a) * r * share * flatness),
    ];
  };
  /** How much longer it is toward its tip. */
  const drawnOut = (angle: number) =>
    tip === undefined ? 0 : 0.5 * Math.exp(-(((angle - tip) / 26) ** 2));
  // Its edge waves in and out, and it is drawn in at the notch.
  const rim: Pt[] = Array.from({ length: 21 }, (_, i) => {
    const angle = -165 + i * 16.5;
    return at(angle, 1 + drawnOut(angle) + (i % 2 ? -0.035 : 0.035));
  });
  const heart: Pt = [0, n(cy + r * 0.16)];
  const shape = `${smooth(rim, false)}Q${n(r * 0.08)} ${n(cy + r * 0.5)} ${heart.join(" ")}Q${n(-r * 0.08)} ${n(cy + r * 0.5)} ${rim[0].join(" ")}Z`;
  const veins = VEINS.map((angle) => {
    const [x, y] = at(angle, 0.86 + drawnOut(angle)),
      [mx, my] = at(angle * 0.92, 0.45);
    return `M${heart.join(" ")}Q${mx} ${my} ${x} ${y}`;
  }).join("");
  const stem = `M0 0Q3 ${n(cy * 0.45)} ${heart.join(" ")}`;
  return (
    line(stem, ink, 6.4) +
    line(stem, green.base, 3.8) +
    line(
      `M-.4 -3Q2.2 ${n(cy * 0.45)} -.6 ${n(heart[1] + 3)}`,
      green.light,
      1.1,
      0.8,
    ) +
    // Its underside, where the near edge turns down.
    path(
      `M${at(-112, 1).join(" ")}Q0 ${n(cy + r * 1.12)} ${at(112, 1).join(" ")}Z`,
      green.deep,
    ) +
    k.form(
      shape,
      k.linear(
        "leaf",
        [-r * 0.7, cy - r * 0.7, r * 0.7, cy + r * 0.6],
        [
          [0, green.light],
          [0.4, green.base],
          [1, green.deep],
        ],
      ),
      line(veins, green.deep, 2.6, 0.6) +
        line(veins, green.light, 1.2, 0.8) +
        flat(
          `M${at(-80, 0.8).join(" ")}Q${at(-52, 0.96).join(" ")} ${at(-28, 0.84).join(" ")}Q${at(-50, 0.76).join(" ")} ${at(-80, 0.8).join(" ")}Z`,
          "#ffffff",
          0.4,
        ),
    )
  );
};
