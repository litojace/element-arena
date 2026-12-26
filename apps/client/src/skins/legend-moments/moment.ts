import type { Frame } from "../legend-shapes";
import type { FxContext } from "../skin-fx";

/**
 * What a Legendary collection plays as its wearer lands or wins: what it
 * throws the moment it begins, and what it draws over the frames after it.
 */
export interface Moment {
  /** How long it is drawn (ms). */
  ms: number;
  /** The moment Reduce motion holds (s), if not halfway (still-skin-piece.ts). */
  still?: number;
  /** Thrown at its first frame. `sig`: the champion's own colours. */
  burst?: (
    ctx: FxContext,
    ground: number,
    sig: { c: number; h: number },
  ) => void;
  /** Its drawing, `k` (0 to 1) of the way through. */
  draw?: (f: Frame, k: number) => void;
}
export interface LegendMoments {
  /** Its mark on the ground at the feet: where its big entrance is out, or
   *  its collection has none. */
  land: Moment;
  /** Its entrance, a scene of its own (legend-entrances/). */
  arrive?: Moment;
  win: Moment;
  /** The champion's own motif comes out with both (epic-signature-fx.ts). */
  summonsMotif?: true;
}
