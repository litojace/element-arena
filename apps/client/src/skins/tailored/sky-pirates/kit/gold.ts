import { dot, line, path } from "../../../../champion-redesign/kit";
import { sewn, type Drape } from "../../drape";

/**
 * The crew's one metal: brass off the ship's own fittings, for braid, buttons
 * and buckles.
 */
export const GOLD = { lit: "#fff0b4", mid: "#eeb23f", deep: "#8f5a1a" };

/** Braid sewn along a line. */
export const braid = (d: string, wide = 2.6) =>
  line(d, GOLD.deep, wide + 1.6) +
  line(d, GOLD.mid, wide) +
  line(d, GOLD.lit, wide * 0.32, 0.85);

/** A domed button at (0, 0). */
export const button = (ink: string, r = 2.2) =>
  dot(0, 0, r + 0.9, r + 0.9, ink) +
  dot(0, 0, r, r, GOLD.mid) +
  dot(-r * 0.26, -r * 0.34, r * 0.42, r * 0.38, GOLD.lit);

/** The same sewn on a cloth; none where the cloth turns out of sight. */
export const buttonOn = (
  on: Drape,
  ink: string,
  u: number,
  v: number,
  r?: number,
) => (Math.abs(u) > 0.95 ? "" : sewn(button(ink, r), on.spot(u, v)));

/** A cast buckle plate about (0, 0): a raised rim, a stud in the middle. */
export const buckle = (wide = 7.4, tall = 5.8) =>
  path(
    `M${-wide + 2} ${-tall}H${wide - 2}Q${wide} ${-tall} ${wide} ${-tall + 2}V${tall - 2}Q${wide} ${tall} ${wide - 2} ${tall}H${-wide + 2}Q${-wide} ${tall} ${-wide} ${tall - 2}V${-tall + 2}Q${-wide} ${-tall} ${-wide + 2} ${-tall}Z`,
    GOLD.mid,
    ' stroke-width="1.9"',
  ) +
  line(`M${-wide + 2.6} ${-tall + 1.8}H${wide - 2.6}`, GOLD.lit, 1.3) +
  line(`M${-wide + 2.6} ${tall - 1.8}H${wide - 2.6}`, GOLD.deep, 1.2, 0.7) +
  dot(0, 0, 3, 2.6, GOLD.deep) +
  dot(-0.3, -0.4, 2, 1.7, GOLD.lit);
