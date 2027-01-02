import { edgeOn, type EdgeOn, type EdgePlace } from "./edge-on";

/** One lens of a pair: where it stands, and how much of its width is left. */
export interface LensAside extends EdgePlace {
  /** Below zero for the mirrored lens of a pair that is not the same both ways round. */
  wide: number;
}
/**
 * A flat pair of glasses pushed up on the brow, from the side: the far lens
 * ahead, past the brow, the near one over it, each with its rim's thickness.
 */
export const lensesAside = (
  { far, near }: Record<"far" | "near", LensAside>,
  lens: Omit<EdgeOn, "wide">,
) =>
  [far, near]
    .map(({ wide, ...place }) => edgeOn(place, { ...lens, wide }))
    .join("");
