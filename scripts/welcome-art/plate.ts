/**
 * A picture is a stack of plates, far to near: each is drawn alone, so
 * paint.py can light it as a form of its own and let it shade what is behind.
 */
export interface Plate {
  name: string;
  /** What is drawn, in the picture's own pixels. */
  art: string;
  /** Rounds under the light ("form"), or is lit as drawn ("flat": a glow, a
   *  bubble, a flame, a mark). */
  light: "form" | "flat";
  /** Drops a soft shade on the plates behind it. */
  casts?: boolean;
  /** Gets the bold outer line of a sticker. */
  edged?: boolean;
}
export interface Scene {
  width: number;
  height: number;
  plates: Plate[];
}
