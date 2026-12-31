import {
  flat,
  group,
  line,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";

/**
 * A gat, the hat of a grown man in Joseon: a tall crown and a wide flat brim
 * woven of horsehair and split bamboo, so fine that the head shows through.
 * What shows is painted on it: a hat that was truly see-through would show the
 * outlines of ears and feathers that sway behind it.
 */
export interface GatFit {
  /** The middle of the brim, half its width, how much of its roundness shows. */
  at: Pt;
  across: number;
  tilt: number;
  /** The crown: half its width at the brim, and its height. */
  crown: number;
  tall: number;
  lean?: number;
}
export interface GatCloth {
  /** The horsehair: lit, its body, and in the shade. */
  lit: string;
  base: string;
  deep: string;
  /** The head's own color, for what shows through. */
  head: string;
}
export const HORSEHAIR: Omit<GatCloth, "head"> = {
  lit: "#8f8aa6",
  base: "#33303f",
  deep: "#14121b",
};
const n = (v: number) => v.toFixed(1);

export function gat(
  k: Kit,
  { at: [x, y], across, tilt, crown, tall, lean = 0 }: GatFit,
  { lit, base, deep, head }: GatCloth,
) {
  const spot = (turn: number, reach: number): Pt => [
    x + Math.cos(turn) * across * reach,
    y + Math.sin(turn) * tilt * reach,
  ];
  const rays = Array.from({ length: 44 }, (_, i) => {
    const turn = (i * Math.PI) / 22,
      [ax, ay] = spot(turn, 0.4),
      [bx, by] = spot(turn, 0.97);
    return `M${n(ax)} ${n(ay)}L${n(bx)} ${n(by)}`;
  }).join("");
  const ring = (reach: number) =>
    `M${n(x - across * reach)} ${y}A${n(across * reach)} ${n(tilt * reach)} 0 0 0 ${n(x + across * reach)} ${y}A${n(across * reach)} ${n(tilt * reach)} 0 0 0 ${n(x - across * reach)} ${y}Z`;
  const brim = k.form(
    ring(1),
    k.linear(
      "brim",
      [x - across, y - tilt, x + across, y + tilt],
      [
        [0, base],
        [0.24, lit],
        [0.5, base],
        [1, deep],
      ],
    ),
    // The head under it, seen through the weave: softer toward its edge.
    [0.7, 0.62, 0.54]
      .map((reach) =>
        flat(
          `M${n(x - across * reach)} ${n(y + tilt * 1.2)}A${n(across * reach)} ${n(tilt * (1 + reach))} 0 0 1 ${n(x + across * reach)} ${n(y + tilt * 1.2)}Z`,
          head,
          0.15,
        ),
      )
      .join("") +
      line(rays, deep, 0.8, 0.5) +
      line(ring(0.6) + ring(0.8), deep, 0.7, 0.45) +
      line(ring(0.955), deep, 2.6, 0.85) +
      line(
        `M${n(x - across * 0.94)} ${n(y + 1)}A${n(across * 0.94)} ${n(tilt * 0.9)} 0 0 0 ${n(x + across * 0.94)} ${n(y + 1)}`,
        lit,
        1,
        0.8,
      ),
  );
  const top = crown * 0.84,
    foot = tilt * 0.42,
    lid = tilt * 0.34;
  const slats = Array.from({ length: 9 }, (_, i) => {
    const u = Math.sin(((-0.8 + i * 0.2) * Math.PI) / 2);
    return `M${n(x + u * crown)} ${n(y + foot * Math.sqrt(1 - u * u))}L${n(x + u * top)} ${n(y - tall + lid)}`;
  }).join("");
  const hat =
    brim +
    k.form(
      `M${n(x - crown)} ${y}L${n(x - top)} ${n(y - tall)}Q${x} ${n(y - tall - lid * 2)} ${n(x + top)} ${n(y - tall)}L${n(x + crown)} ${y}Q${x} ${n(y + foot * 2)} ${n(x - crown)} ${y}Z`,
      k.linear(
        "crown",
        [x - crown, 0, x + crown, 0],
        [
          [0, base],
          [0.24, lit],
          [0.46, base],
          [1, deep],
        ],
      ),
      line(slats, deep, 0.8, 0.5) +
        flat(
          `M${n(x - top)} ${n(y - tall)}Q${x} ${n(y - tall - lid * 2)} ${n(x + top)} ${n(y - tall)}Q${x} ${n(y - tall + lid * 2)} ${n(x - top)} ${n(y - tall)}Z`,
          lit,
          0.42,
        ) +
        // The band of silk at its foot.
        line(
          `M${n(x - crown)} ${n(y - 2.6)}Q${x} ${n(y + foot * 2 - 2.6)} ${n(x + crown)} ${n(y - 2.6)}`,
          deep,
          5,
        ) +
        line(
          `M${n(x - crown)} ${n(y - 4.6)}Q${x} ${n(y + foot * 2 - 4.6)} ${n(x + crown)} ${n(y - 4.6)}`,
          lit,
          0.9,
          0.75,
        ),
    );
  return lean ? group(hat, `rotate(${lean} ${x} ${y})`) : hat;
}

/** Its string of beads (gatkkeun): long tubes with round ones between. */
export interface BeadString {
  run: readonly Pt[];
  tube: string;
  bead: string;
  ink: string;
}
export const beadString = ({ run, tube, bead, ink }: BeadString) => {
  const d = smooth(run, false);
  /** Round-capped dashes of no length are beads. */
  const strung = (color: string, wide: number, dashes: string, off = 0) =>
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${wide}" stroke-linecap="${dashes.startsWith("0") ? "round" : "butt"}" stroke-dasharray="${dashes}" stroke-dashoffset="${off}"/>`;
  return (
    line(d, ink, 4.6) +
    strung(tube, 2.6, "5 3.6") +
    strung(bead, 3.2, "0.01 8.59", -6.8) +
    strung("#ffffff", 0.9, "1.4 7.2", -1.2)
  );
};
/** The shade it throws on the brow. */
export const gatShade = (
  { at: [x, y], across, tilt }: GatFit,
  ink: string,
  reach = 0.7,
) =>
  flat(
    `M${n(x - across * reach)} ${y}Q${x} ${n(y + tilt * 1.4)} ${n(x + across * reach)} ${y}Q${x} ${n(y + tilt * 3)} ${n(x - across * reach)} ${y}Z`,
    ink,
    0.3,
  );
