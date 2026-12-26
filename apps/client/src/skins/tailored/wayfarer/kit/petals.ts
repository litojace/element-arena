import type { Pt } from "../../../../champion-redesign/kit";
import type { Drape } from "../../drape";

/** Steps along each petal of a cut edge. */
const STEPS = 6;
/** How far round the cloth lies what is seen a share of the way across. */
const round = (across: number) => (Math.asin(across) * 2) / Math.PI;
/**
 * A lower edge cut in petals: `count` of them round the cloth, each hanging
 * `deep` below the notches between them. `sharp` draws them out to a point.
 */
export const petals =
  (count: number, deep: number, sharp = false) =>
  (on: Drape, hem: number, share = 1): readonly Pt[] =>
    Array.from({ length: count * STEPS + 1 }, (_, i): Pt => {
      const t = (i % STEPS) / STEPS,
        hang = sharp ? 1 - Math.abs(2 * t - 1) : Math.sin(Math.PI * t) ** 0.7,
        { x, y } = on.spot(round((2 * i) / (count * STEPS) - 1), hem);
      return [x, y + deep * share * (hang - 0.5)];
    });
