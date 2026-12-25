import type { MythicScene } from "../scene";

/** A scene that stands past its wearer's own name and bar: `plate` is how
 *  much of them shows while it plays (nobody else's ever goes). */
export interface TallScene<Tone> extends MythicScene<Tone> {
  plate: (t: number) => number;
}
