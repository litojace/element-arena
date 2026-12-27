import { flat, line, path } from "../../../../champion-redesign/kit";
import { sewn, type Drape } from "../../drape";
import type { Fabric } from "../../fabric";
import type { Kit } from "../../types";

/**
 * Petals cut from cloth, laid side by side round a garment: a calyx for a
 * collar, a lily's petals for a skirt, a shell's lobes for a hem.
 */
type Cut = "pointed" | "round" | "notched" | "shell";
export interface PetalRing {
  name: string;
  cut: Cut;
  cloth: Fabric;
  ink: string;
  /** The height they hang from, how many are seen, how long and how wide. */
  at: number;
  count: number;
  long: number;
  wide: number;
  /** Starts half a petal round, so that a row fills the gaps of the last. */
  between?: boolean;
  /** Left bare from the front, this far round from the middle `at`. */
  open?: { at: number; half: number };
}
const SHAPE: Record<Cut, (w: number, l: number) => string> = {
  pointed: (w, l) =>
    `M${-w} -4L${-w} 0Q${-w * 0.9} ${l * 0.6} 0 ${l}Q${w * 0.9} ${l * 0.6} ${w} 0L${w} -4Z`,
  round: (w, l) =>
    `M${-w * 0.8} -4Q${-w * 1.3} ${l * 0.62} ${-w * 0.5} ${l * 0.92}Q0 ${l * 1.08} ${w * 0.5} ${l * 0.92}Q${w * 1.3} ${l * 0.62} ${w * 0.8} -4Z`,
  notched: (w, l) =>
    `M${-w * 0.8} -4Q${-w * 1.35} ${l * 0.6} ${-w * 0.42} ${l}L0 ${l * 0.84}L${w * 0.42} ${l}Q${w * 1.35} ${l * 0.6} ${w * 0.8} -4Z`,
  shell: (w, l) =>
    `M${-w} -4V${l * 0.4}Q${-w} ${l} 0 ${l}Q${w} ${l} ${w} ${l * 0.4}V-4Z`,
};
/** Down its middle: a leaf's or a petal's vein, or a shell's three ribs. */
const veins = (cut: Cut, w: number, l: number) =>
  cut === "shell"
    ? `M0 -2V${l * 0.78}M${-w * 0.3} -2L${-w * 0.5} ${l * 0.66}M${w * 0.3} -2L${w * 0.5} ${l * 0.66}`
    : `M0 -1V${l * 0.66}`;

const petal = (k: Kit, { name, cut, cloth, ink, long, wide }: PetalRing) => {
  const { deep, base, light } = cloth,
    shape = SHAPE[cut](wide, long);
  return (
    path(
      shape,
      k.linear(
        `petal${name}`,
        [0, 0, 0, long],
        [
          [0, deep],
          [0.4, base],
          [1, light],
        ],
      ),
      ` stroke="${ink}" stroke-width="1.7" stroke-linejoin="round"`,
    ) +
    flat(
      `M${wide * 0.45} 0Q${wide * 0.7} ${long * 0.5} ${wide * 0.2} ${long * 0.84}Q${wide * 1.1} ${long * 0.6} ${wide * 0.92} 0Z`,
      deep,
      0.35,
    ) +
    line(veins(cut, wide, long), deep, 1.1, 0.75)
  );
};
/** Short of the outline, where one would be seen edge-on. */
const REACH = 0.86;
/** The outer ones first, so that each lies on the one behind it. */
export const petalRing = (k: Kit, on: Drape, ring: PetalRing) => {
  const { count, between, at, open } = ring,
    art = petal(k, ring);
  return Array.from({ length: count + (between ? 1 : 0) }, (_, i) =>
    between ? (2 * i) / count - 1 : (2 * i + 1) / count - 1,
  )
    .filter((u) => !open || Math.abs(u - open.at) > open.half)
    .sort((a, b) => Math.abs(b) - Math.abs(a))
    .map((u) => sewn(art, on.spot(u * REACH, at)))
    .join("");
};
