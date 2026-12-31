/** What a raincoat that the film draws itself is made of (props/soft-coat.ts).
 *  Whose has what: cast/film-looks.ts. */
import type { Cloth } from "../../../props/sleeve";

export interface CoatCloth {
  cloth: Cloth;
  ink: string;
  /** From neck to hem, against Pyranda's (cast/coat-shapes.ts). */
  long: number;
  /** Its turned hem, if that is another cloth. */
  hem?: Cloth;
  /** A hood on its shoulders, lined with this, or a round collar of it. */
  neck: { cut: "hood" | "collar"; cloth: Cloth };
  /** What closes it: how far in from its front edge, seen from the side, against
   *  its width there, and how far down from the neck: 1 is the hem. */
  closed: {
    by: "toggle" | "horn" | "button";
    cloth: Cloth;
    cord?: string;
    inFrom: number;
    at: {
      side: readonly number[];
      front: readonly number[];
      /** From the side when it sits: its front lies in folds there, and has no
       *  room for all. One that is past the hem has gone behind the fold. */
      seated?: readonly number[];
    };
  };
  /** The buttons of the half belt across its back, if it has one. */
  belt?: Cloth;
}
