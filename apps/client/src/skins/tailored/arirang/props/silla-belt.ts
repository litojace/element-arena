import { dot, flat, line } from "../../../../champion-redesign/kit";
import { sewn, type Drape } from "../../drape";

/**
 * A belt of gold plates with little gold leaves hanging from it, after the
 * girdles of the Silla kings' tombs.
 */
const GOLD = { lit: "#fff6b8", base: "#f3bf3a", deep: "#98611a" };
const PLATE = "M-4.2 -4.4H4.2V4.4H-4.2Z",
  /** The palmette pierced in each plate. */
  PIERCED =
    "M0 -2.6Q2.6 -1.6 2.2 1Q1 0.6 0 2.4Q-1 0.6 -2.2 1Q-2.6 -1.6 0 -2.6Z",
  LEAF = "M0 5.4Q3.4 8 2.6 11Q1.6 13.4 0 14.6Q-1.6 13.4 -2.6 11Q-3.4 8 0 5.4Z";
const plate = (ink: string, hangs: boolean) =>
  (hangs
    ? line("M0 3V7", GOLD.deep, 1.6) +
      line(LEAF, ink, 2.6) +
      flat(LEAF, GOLD.base) +
      line("M-0.9 8.4Q-1.5 10.4 -0.6 12", GOLD.lit, 1)
    : "") +
  line(PLATE, ink, 2.4) +
  flat(PLATE, GOLD.base) +
  line("M-3.4 3.4V-3.6H3.4", GOLD.lit, 1.1) +
  flat(PIERCED, GOLD.deep) +
  dot(0, -0.6, 0.6, 0.6, GOLD.lit);
/** Round a garment at height `v`; every plate or every other one has its leaf. */
export const sillaBelt = (
  on: Drape,
  v: number,
  {
    ink,
    leather,
    plates = 9,
  }: { ink: string; leather: string; plates?: number },
) =>
  line(on.level(v), ink, 9.4) +
  line(on.level(v), leather, 7) +
  Array.from({ length: plates }, (_, i) => -0.86 + (i * 1.72) / (plates - 1))
    .map((u, i) => sewn(plate(ink, i % 2 === 0), on.spot(u, v)))
    .join("");
